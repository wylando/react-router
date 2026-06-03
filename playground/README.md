# @tight/memory-router playground

A standalone Vite + React app for manual testing of the memory-only router fork.

The fork's source is **vendored** into [`./router`](./router) (exactly the set you
copy into a real project: `index.ts`, `dom-export.ts`, `lib/`, `vendor/`) and
imported via the package name `@tight/memory-router`, aliased to `./router` in
[`vite.config.ts`](./vite.config.ts).

## Run

```sh
cd playground
npm install
npm run dev
```

Then open the printed URL. (Uses `npm` so it stays independent of the parent
pnpm workspace.)

## What to look at

- **Demo 1 — declarative nested routers:** navigate the embedded widget's tabs;
  the inner location changes while the outer location and the browser URL
  (top banner) do **not**.
- **Demo 2 — data-mode nesting:** two independent `createMemoryRouter` trees.
- The green top banner shows `window.location.href` / `window.history.length`
  live — they never change, which is the whole point of memory routing.

To re-sync the vendored copy after editing the package source, re-copy
`index.ts`, `dom-export.ts`, `lib/`, and `vendor/` from
`../packages/react-router/` into `./router/`.
