# Motari Wawe

A clickable prototype for a Kigali ride-hailing, shopping-errand, and package-delivery
marketplace, built in [Figma Make](https://figma.com/make). One app, three roles — toggle
between **Customer**, **Rider**, and **Admin** with the switcher in the top bar to see all
three surfaces: service booking and order tracking for customers, a request/earnings
dashboard for riders, and a full operations console (metrics, live map, orders) for admins.

## Tech stack

- React 19 + TypeScript, built with Vite 8
- Tailwind CSS v4 (via `@tailwindcss/vite`, no PostCSS config needed)
- Firebase (Cloud Functions, Firestore, Storage) for the optional grocery-image-search backend

## Prerequisites

- Node.js 22
- pnpm 10.34.3

Versions are pinned in `.mise.toml` — if you use [mise](https://mise.jdx.dev), run `mise install`
and both are set up for you. Otherwise install them yourself (e.g. via [nvm](https://github.com/nvm-sh/nvm)
and `npm install -g pnpm@10.34.3`).

## Setup

```bash
pnpm install
pnpm dev
```

The dev server runs on `http://localhost:8443` by default (override with the `PORT` env var).
Vite hot-reloads on save — no restart needed while editing.

## Other scripts

```bash
pnpm build     # production build to dist/
pnpm preview   # serve the production build locally
pnpm format    # format with oxfmt
```

## Project structure

- `src/App.tsx` — every screen for all three roles (customer/rider/admin)
- `src/index.css` — global styles, the color palette, and the spacing/radius design tokens
- `src/ImageSearch.tsx`, `src/imageSearchApi.ts` — grocery product image search (Shop for me flow)
- `src/firebase.ts` — Firebase client init, used only if `.env.local` is configured (see below)
- `functions/` — optional Cloud Functions backend for image search; see `functions/README.md`

See `AGENTS.md` for more detail on conventions (styling, aliases, toolchain).

## Optional: Firebase backend

The app runs fully standalone — the "Shop for me" flow's image search calls public APIs
directly from the browser. Wiring up `functions/` adds server-side caching and lets you add a
licensed image provider key without shipping it to the client. This needs your own Firebase
project and is **not required** to run or preview the app. Full steps are in
[`functions/README.md`](functions/README.md); once deployed, copy `.env.local.example` to
`.env.local` and fill in your Firebase config.
