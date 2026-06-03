# Spec: Nestable Memory-Only React Router Fork

## 1. Summary

We are forking `react-router` into an embeddable, **memory-routing-only** package for our
embedded component product. The fork must:

1. Allow **nested routers** (a router rendered inside another router), which upstream
   react-router forbids.
2. Keep the **public API identical** to react-router so adoption is a drag-and-replace
   (change the import specifier, no code changes).
3. **Delete browser/hash routing** — only in-memory routing is kept.

Our navbar and embedded components host their own navigation via `MemoryRouter` /
`createMemoryRouter` so they never touch the browser URL or history. The blocker is that
react-router enforces a single router per app.

## 2. Locked decisions (from product owner)

| Decision | Value | Consequence |
| --- | --- | --- |
| **Instance model** | **Bundled isolated copy.** Our widget bundles its own memory-only fork; the host app keeps its own react-router. | Cross-package contexts are distinct objects, so nesting our widget inside a host's `<BrowserRouter>` is already context-safe. We can delete browser routing because the host never uses *our* routers. |
| **Router API** | **Both** declarative (`MemoryRouter`) and data (`createMemoryRouter` + `RouterProvider`). | Both nesting paths must work and be tested. |
| **Keep surface** | `Link` / `NavLink`, `useSearchParams` / `useNavigate` / navigation hooks. | These are navigator-agnostic and stay. |

## 3. Goals / Non-goals

**Goals**
- A `<MemoryRouter>` (and a `createMemoryRouter` + `<RouterProvider>`) can be rendered
  inside another router — both inside our own fork (memory-in-memory) and inside a host
  app's react-router (cross-package) — with no thrown error.
- Inner-router navigation is fully isolated: navigating inside the embedded router does
  **not** change the outer router's location, the browser URL, or `window.history`.
- Hooks (`useLocation`, `useNavigate`, `useParams`, `useSearchParams`, `Link`, `NavLink`,
  …) resolve to the **nearest** enclosing router via React context shadowing.
- Public API names and signatures for the kept surface are byte-for-byte compatible with
  react-router.
- All browser/hash history backends and the routers that hardcode them are removed.

**Non-goals**
- SSR / `StaticRouter` / static handler support — **removed** (§6.4).
- RSC support — **removed** (§6.4).
- Changing routing semantics, matching, or relative-path resolution.
- **URL-persistent / shareable deeplinks.** Deeplinking is **in-session only**: an embedded
  page may navigate to a specific nested view during the session, but that view is **not**
  reflected in the browser URL and does **not** survive a reload (MemoryRouter never touches
  the URL — that is the whole point). Host-seeded initial views are fine via `initialEntries`.
- Supporting a *shared single instance* with the host (explicitly out of scope per the
  isolated-copy decision; documented as a known limitation in §10).

## 4. Core technical analysis

### 4.1 Why nesting is blocked — a single invariant

The only thing preventing a nested declarative router is one invariant in the `Router`
component:

```
packages/react-router/lib/components.tsx:1376
  invariant(
    !useInRouterContext(),
    `You cannot render a <Router> inside another <Router>.` +
      ` You should never have more than one in your app.`,
  );
```

`useInRouterContext()` (`lib/hooks.tsx:125`) is simply:

```
return React.useContext(LocationContext) != null;
```

So the guard fires whenever a `LocationContext` is already present above the new `Router`.

### 4.2 Why the guard exists — and why memory routing makes it unnecessary

Upstream forbids two routers because in the browser they would both try to drive the one
shared `window.history` / URL — a genuine conflict. `MemoryRouter` has **no shared global
state**: each `createMemoryHistory()` (`lib/router/history.ts:249`) keeps its own in-memory
`entries` array and attaches **no** `popstate`/`hashchange` listener. Two memory routers
are fully independent. Therefore, once only memory routing remains, the invariant guards
against a problem that can no longer occur, and removing it is safe.

### 4.3 Two senses of "nesting" — both must work

- **Cross-package** (our widget inside the host's react-router): because we ship an
  **isolated copy** with a **distinct package identity**, our `LocationContext` is a
  different object than the host's. `useInRouterContext()` inside our fork returns `false`
  under the host's router, so the invariant would not even fire. This already works *if*
  the bundler does not dedupe the two into one module instance — see §7.5.
- **Memory-in-memory** (our own router nested inside another of our routers): same
  `LocationContext` object → the invariant **does** fire. This is the case that requires
  removing the guard. **Primary product scenario:** the navbar's outer `MemoryRouter`
  routes between embedded pages, and one embedded page renders its *own* inner
  `MemoryRouter` for breadcrumbs / in-session deeplinking. Today these two routers conflict
  (the inner trips the invariant); removing the guard lets them coexist, and React context
  shadowing isolates them — the inner page's `useNavigate`/`Link`/`useLocation` resolve to
  the inner router, the navbar's to the outer. See §9 for the one wrinkle (cross-boundary
  navigation).

### 4.4 Data mode has no invariant

`RouterProvider` (data mode) has **no** nesting guard. `createMemoryRouter`
(`lib/components.tsx:309`) calls `createRouter` (`lib/router/router.ts`), whose state lives
in a per-call closure — there are **no module-level singletons** (`globalThis`/top-level
mutable state confirmed absent). So independent `createMemoryRouter` instances are already
isolated; data-mode nesting needs verification (§8) but no code change to a guard.

## 5. Approach

1. **Validate first** with a small spike (§8) before broad deletion.
2. **Remove the nesting invariant** (`components.tsx:1376`) and update the test that
   asserts it.
3. **Confirm data-mode nesting** works with two `createMemoryRouter` + `RouterProvider`
   trees.
4. **Delete browser/hash history backends and the routers that hardcode them.**
5. **Keep** the navigator-agnostic surface (`Link`, `NavLink`, hooks).
6. **Give the package a distinct identity** so a host bundler can never dedupe it with the
   host's `react-router` (structural guarantee of context isolation).
7. **Prune exports** to the memory-only surface while keeping kept-symbol signatures
   identical.

## 6. File inventory

> Line numbers are anchors from exploration; re-grep by symbol name before editing — the
> file shifts as deletions land.

### 6.1 Modify

| File | Change |
| --- | --- |
| `lib/components.tsx:1376` | Remove the nesting `invariant` in `Router`. (Optionally replace with nothing; do **not** keep a throwing guard.) |
| `__tests__/Router-test.tsx:24` | Remove/replace the test asserting `/cannot render a <Router> inside another <Router>/`; add positive nesting tests instead (§8). |
| `index.ts` | Remove exports of deleted browser symbols (§6.3); keep everything else. |
| `dom-export.ts` | Keep — it binds `RouterProvider` to `ReactDOM.flushSync` (React-DOM, **not** browser history). Verify it no longer re-exports deleted symbols. |
| `package.json` | Rename package identity (§7.5); prune `exports`/entry points for removed surfaces. |

### 6.2 Keep (memory + navigator-agnostic)

- `MemoryRouter` (`lib/components.tsx:871`), `createMemoryRouter` (`:309`).
- `createMemoryHistory` (`lib/router/history.ts:249`) and the `History`/`Navigator`
  interfaces + shared helpers (`parsePath`, `createPath`, etc.).
- Core: `Router`, `Routes`, `Route`, `Outlet`, `Navigate`, `Await`, `RouterProvider`.
- All hooks in `lib/hooks.tsx`.
- `lib/dom/lib.tsx`: `Link`, `NavLink`, `useSearchParams`, `useSubmit`, `useFormAction`,
  `useLinkClickHandler`, `useViewTransitionState`. **These are navigator-agnostic** — they
  drive navigation through context, not `window.history`. An embedded navbar needs
  `Link`/`NavLink`.
- `lib/dom/dom.ts`: `shouldProcessLinkClick`, `createSearchParams` (used by the above).
- `lib/context.ts`, `lib/router/router.ts`, `lib/router/utils.ts` (matching/state).

### 6.3 Delete (browser/hash routing only)

| Symbol | Location | Reason |
| --- | --- | --- |
| `createBrowserHistory` | `lib/router/history.ts` (~382) | Uses `window.history` + `popstate`. |
| `createHashHistory` | `lib/router/history.ts` (~447) | Uses `window.location.hash` + `hashchange`. |
| `BrowserRouter` | `lib/dom/lib.tsx` (~822) | Hardcodes `createBrowserHistory`. |
| `HashRouter` | `lib/dom/lib.tsx` (~913) | Hardcodes `createHashHistory`. |
| `HistoryRouter` (`unstable_HistoryRouter`) | `lib/dom/lib.tsx` (~1006) | Accepts an external browser history; not memory-only. |
| `createBrowserRouter` | `lib/dom/lib.tsx` (~646) | Data router over browser history. |
| `createHashRouter` | `lib/dom/lib.tsx` (~685) | Data router over hash history. |
| `ScrollRestoration` | `lib/dom/lib.tsx` (~1142) | Reads `window.history.scrollRestoration`, `window.scrollY`. Window-coupled. |
| `useBeforeUnload` | `lib/dom/lib.tsx` | Binds `window` `beforeunload`. Window-coupled. |

> **`Form` / `useFetcher` / `useFetchers`: drop if not needed.** Decision: remove them
> unless a kept symbol imports them. Attempt deletion; if the typechecker shows a kept
> path depends on them, keep the minimal slice and note it. Do not keep them "just in
> case" — the navbar surface does not use them.

### 6.4 Remove — SSR + RSC (in scope this pass)

Decision: **drop**. These are not memory routing and add no value to an embedded client
widget.

- `lib/dom/server.tsx` (`StaticRouter`, `StaticRouterProvider`, `createStaticHandler`,
  `createStaticRouter`) — SSR.
- `lib/dom/ssr/` — Framework-mode SSR (`ServerRouter`, `Meta`, `Links`, `Scripts`, …).
- `lib/rsc/`, `lib/server-runtime/`, `index-react-server*.ts`,
  `index-react-server-client.ts`, `tsup.config.rsc.ts` — RSC.
- The `popstate` listener block in `history.ts` (~746) becomes dead once browser/hash
  history is deleted — remove it.

Do this **after** §7.1–§7.4 land and tests are green, as its own task, so a compile break
here is easy to isolate. Chase dangling imports/exports in `index.ts`, `dom-export.ts`,
and `package.json` `exports` with the typechecker.

**Implementation findings (revises §6.4):**
- **The public export surface — not the file tree — is the contract.** All SSR/RSC
  *exports* are removed from `index.ts`/`dom-export.ts`, the `./internal/react-server-client`
  and `react-server` `package.json` entries are gone, and the RSC build (`tsup.config.rsc.ts`,
  `index-react-server*.ts`) is removed. Deleted runtime: `lib/dom/server.tsx`
  (`StaticRouter`/`createStaticHandler`/etc.), `lib/rsc/`, `lib/dom-export/hydrated-router.tsx`
  (`HydratedRouter`), `lib/dom/ssr/server.tsx` (`ServerRouter`), and the server-runtime
  `sessions`/`cookies`/`crypto`/`routes-test-stub`/`hydration`/`errors` runtime.
- **Kept code threads SSR/server-runtime *types*.** `lib/types/route-data.ts`
  (`SerializeFrom` machinery for `useLoaderData` — kept data-mode surface),
  `lib/types/route-module-annotations.ts`, `lib/dom/global.ts`, and
  `lib/router/instrumentation.ts` (`ClientInstrumentation`, used by `lib.tsx`) import
  types from `lib/dom/ssr/*` and `lib/server-runtime/*`. Those type-only modules are
  **intentionally retained** as internal data-router typing dependencies — physically
  excising them would require type-system surgery and adds no user-facing value (no SSR/RSC
  is exported or reachable as runtime from a memory router). `warnOnce` (the lone runtime
  value dependency, 8 lines) was inlined into `components.tsx`.
- **`Link`/`NavLink`/`Form` prefetch + `discover` severed (per product-owner decision).**
  Prefetch (`<link rel="prefetch">`) and fog-of-war `data-discover` are framework features
  that require a build manifest absent in a memory-only widget; the `prefetch`/`discover`
  props are removed (this relaxes byte-for-byte API compat for these framework-only props).
  This was the single change required to sever `lib/dom/lib.tsx` from `lib/dom/ssr/`.

## 7. Detailed workstreams

### 7.1 Remove the nesting invariant
Delete the `invariant(!useInRouterContext(), …)` block at `components.tsx:1376`.

**Spike finding (revises §4.3): invariant removal alone is NOT sufficient for
declarative nesting.** `Router` shadows `LocationContext` and `NavigationContext`
but **not** `RouteContext`. An inner `<Router>` therefore inherits the *outer*
router's matches, so the inner `<Routes>` computes `parentPathnameBase` from the
outer match and slices the inner location's segments away — the inner routes match
nothing and render `null`. Fix: `Router` now also wraps its children in a
`RouteContext.Provider` reset to the default (`{ outlet: null, matches: [],
isDataRoute: false }`). This is a no-op at the root (RouteContext is already
default there) and only affects the newly-allowed nested case; the full unit suite
(including descendant-routes patterns) stays green. Data mode needs no change —
`createMemoryRouter` renders from its own `state.matches` and is already isolated.

### 7.2 Confirm/keep data-mode nesting
No guard to remove. Add a nesting test (§8). Verify no shared state surfaces in
`router.ts` once two routers are live (subscriptions, `getContext`, instrumentations are
all per-`createRouter`).

### 7.3 Delete browser/hash backends and routers
Remove the symbols in §6.3, then fix the resulting broken imports/exports. Expect compile
breaks in `index.ts`, `dom-export.ts`, and any internal re-export barrels — chase them with
the typechecker.

### 7.4 Keep navigator-agnostic surface
Verify `Link`/`NavLink` still resolve correctly under a nested `MemoryRouter` (relative
paths use the nearest `RouteContext` + `LocationContext`; `createHref` uses
`navigator.createHref`, which memory history implements).

### 7.5 Package identity → structural isolation (critical)
Rename the published package to **`@tight/memory-router`** so a host bundler **cannot**
dedupe it with the host's `react-router`. Distinct package name ⇒ distinct module
instance ⇒ distinct React contexts ⇒ guaranteed isolation even with the invariant gone.
- "Drag-and-replace" still holds: consumers change the **import specifier** (or a bundler
  alias `react-router` → `@tight/memory-router`) with no code changes, since the exported
  API is identical.
- Document that aliasing `react-router` → our fork in the **host** would re-collapse the
  instances; the supported integration is our widget importing the fork by its own name.

### 7.6 Prune exports
Trim `index.ts` (and `dom-export.ts`, package `exports` map) to the kept surface. Keep
`UNSAFE_*` internals that kept code relies on (`UNSAFE_NavigationContext`,
`UNSAFE_LocationContext`, `UNSAFE_RouteContext`, `UNSAFE_DataRouterContext`,
`UNSAFE_createMemoryHistory`, `UNSAFE_createRouter`). Remove `UNSAFE_createBrowserHistory`,
`UNSAFE_createHashHistory`.

## 8. Validation spike (do this first, ~10 min)

Before any deletion, prove the central claim:

1. In a Jest test, remove the invariant locally and render:
   ```tsx
   <MemoryRouter initialEntries={["/outer"]}>
     <Routes>
       <Route path="/outer" element={
         <MemoryRouter initialEntries={["/inner"]}>
           <Routes><Route path="/inner" element={<Inner/>} /></Routes>
         </MemoryRouter>
       }/>
     </Routes>
   </MemoryRouter>
   ```
2. Assert: inner navigation updates only the inner router; `useLocation()` inside `Inner`
   returns the inner location; the outer router's location is unchanged.
3. Repeat for data mode: two `createMemoryRouter` + `<RouterProvider>` trees nested.
4. Run the existing suite: `pnpm test packages/react-router/` — confirm only the intended
   `Router-test.tsx` nesting assertion breaks.

If any of these fail, stop and revise this spec before deleting code.

## 9. Edge cases & risks

- **Bundler dedup** (highest risk): if the host and our widget resolve to the *same*
  module instance, contexts merge and `useInRouterContext()` sees the host's router. The
  invariant removal handles the throw, but isolation of *navigation* still depends on each
  router being its own provider — which it is. The distinct package name (§7.5) is the
  belt-and-suspenders fix. Add an integration test that simulates host-react-router +
  widget-fork as two instances.
- **Relative links across the boundary**: a `Link to=".."` inside the inner router must
  resolve within the inner router only. Covered by §8 step assertions; add an explicit
  relative-link nesting test.
- **Cross-boundary navigation (known constraint)**: because the inner router *shadows* the
  outer, an inner element (e.g. a breadcrumb "back to home page") **cannot** drive the
  outer router via a normal hook — `useNavigate` inside the inner tree always targets the
  inner router. To navigate the outer router from inside the inner page, capture the outer
  router's navigator *above* the inner provider and pass it down explicitly (prop/callback,
  or a thin app-level context). This is expected React behavior, not a bug; document the
  pattern for embedded-page authors and add a test asserting inner `useNavigate` does not
  mutate the outer location.
- **`dom-export` RouterProvider**: keep `flushSync` binding; it is React-DOM, unrelated to
  browser history.
- **Dead code after history deletion**: `popstate` listener + `PopStateEventType` handling
  in `history.ts` become unreachable; remove to avoid confusion.
- **`Form`/fetchers decision**: leaving them in is harmless and lower-risk than an
  aggressive delete; default to keep unless they fail to compile without deleted code.

## 10. Known limitation (documented, not solved)

Shared-single-instance integration (host aliases its own `react-router` to our fork so
both share one context) is **not supported**: in that model the host's outer router needs
browser routing, which we delete, and the contexts merge. Supported model = isolated
bundled copy with a distinct package name.

**Mixed-mode nesting (declarative-inside-data) is not supported.** Spike finding:
`Router` resets `RouteContext` (so matching is isolated) but it does **not** reset
`DataRouterContext`/`DataRouterStateContext`, and it cannot — `Router` is rendered
internally by `RouterProvider`, so nulling those contexts in `Router` would break
data mode itself. Consequently, a declarative `<MemoryRouter>` nested inside a
`createMemoryRouter` + `RouterProvider` tree will have *location/matching* isolation,
but any data hook in the inner declarative subtree (`useLoaderData`,
`useActionData`, `useRouteError`, and the `dataRouterContext == null` branch in
`useNavigate`) resolves against the **outer** data router. Same-mode nesting
(declarative-in-declarative, data-in-data) and data-in-declarative are fully
isolated and tested. The locked primary scenario is memory-in-memory declarative,
which has no data context and is unaffected.

## 11. Testing plan

- **Unit (Jest)**: `pnpm test packages/react-router/`
  - New: nested `MemoryRouter` isolation (declarative).
  - New: nested `createMemoryRouter`/`RouterProvider` isolation (data).
  - New: relative `Link`/`NavLink` resolution under nesting.
  - New: breadcrumb scenario — inner `MemoryRouter` (breadcrumbs/deeplink) inside an outer
    navbar `MemoryRouter`; inner `useNavigate` updates only the inner location and leaves
    the outer untouched (cross-boundary constraint, §9).
  - New: cross-instance simulation (two module instances) renders without throwing.
  - Update: remove `Router-test.tsx:24` nesting-throws assertion.
- **Typecheck**: `pnpm run typecheck` (catches dangling imports from deletions).
- **API-compat check**: snapshot the kept public export names + signatures and diff against
  upstream to prove drag-and-replace compatibility.

## 12. Acceptance criteria

1. Two `<MemoryRouter>` trees and two `createMemoryRouter`+`<RouterProvider>` trees nest
   without throwing; inner navigation never mutates the outer router, the browser URL, or
   `window.history`.
2. Hooks and `Link`/`NavLink` resolve to the nearest router under nesting.
3. All browser/hash history backends and their routers (§6.3), plus SSR and RSC (§6.4),
   are removed; typecheck and tests pass.
4. Kept public API names/signatures are identical to react-router (drag-and-replace).
5. The package has a distinct identity guaranteeing context isolation from a host's
   `react-router`.

## 13. Resolved decisions & remaining questions

**Resolved:**
1. Package name = **`@tight/memory-router`** (§7.5).
2. **`Form`/`useFetcher`/`useFetchers`**: drop unless a kept symbol depends on them (§6.3).
3. **SSR/RSC**: drop, in scope this pass (§6.4).

**Remaining:**

- Do any embedded components rely on `ScrollRestoration` / `useBeforeUnload` today? If
  yes, we need a memory-compatible replacement instead of a straight delete. (Assumed no.)
