`@tight/memory-router` is a **memory-only, nestable** fork of
[`react-router`](https://reactrouter.com) for embedded React components (e.g. a
navbar or widget that hosts its own in-session navigation without ever touching the
browser URL or `window.history`).

## What's different from `react-router`

- **Memory routing only.** Browser/hash history backends and their routers
  (`BrowserRouter`, `HashRouter`, `createBrowserRouter`, `createHashRouter`,
  `unstable_HistoryRouter`, `ScrollRestoration`, `useBeforeUnload`) are removed. Use
  `MemoryRouter` / `createMemoryRouter`.
- **Routers can be nested.** Upstream forbids rendering a `<Router>` inside another
  `<Router>`; this fork removes that invariant. Memory routers have no shared global
  state, so nested routers are fully isolated — inner navigation never changes the
  outer router's location, the browser URL, or `window.history`. Hooks, `Link`, and
  `NavLink` resolve to the nearest enclosing router via React context.
- **No SSR / RSC.** `StaticRouter`, `ServerRouter`, the static handler, the
  server runtime, and all RSC APIs are removed.
- **`Link`/`NavLink`/`Form`** drop the framework-only `prefetch` and `discover`
  props (they require a build manifest that does not exist in a memory-only client).

The rest of the kept surface — `MemoryRouter`, `createMemoryRouter`,
`RouterProvider`, `Routes`, `Route`, `Outlet`, `Navigate`, `Await`, `Link`,
`NavLink`, `useNavigate`, `useLocation`, `useParams`, `useSearchParams`, `Form`,
`useFetcher`, … — keeps the same names and signatures as `react-router`.

## Installation

```sh
npm i @tight/memory-router
```

## Drag-and-replace

Because the kept API is identical, adopting the fork is a change of import specifier:

```diff
- import { MemoryRouter, Routes, Route } from "react-router";
+ import { MemoryRouter, Routes, Route } from "@tight/memory-router";
```

or a bundler alias for the package importing the fork.

> **Integration note (isolation).** The package is published under a **distinct name**
> on purpose: a host app keeps its own `react-router`, and our widget bundles
> `@tight/memory-router`. Distinct package name ⇒ distinct module instance ⇒ distinct
> React contexts ⇒ guaranteed isolation when our widget renders inside the host's
> router. Do **not** alias the *host's* `react-router` to this fork — that would
> collapse both into one module instance and merge their contexts (and the host needs
> browser routing, which this fork removes). The supported model is the widget
> importing this fork by its own name.
