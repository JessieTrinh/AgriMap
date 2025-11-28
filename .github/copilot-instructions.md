<!-- Copilot instructions for AI coding agents working on this repo -->
# Copilot Instructions — agrimap-disease-watch

This file gives focused, actionable guidance to an AI coding assistant so it can be immediately productive in this repository.

**Big picture**
- This repository currently contains a single front-end app in `frontend/` (Vite + React + TypeScript). There is an empty `backend/` folder.
- The UI is built with shadcn-style components under `src/components/ui/` and Tailwind CSS. Mapping and visualization are done with `mapbox-gl` in `src/components/DiseaseMap.tsx`.

**How to run / build**
- Install dependencies and run the dev server from the `frontend` directory:

```bash
cd frontend
npm install
npm run dev     # Vite dev server (host 0.0.0.0:8080 configured in vite.config.ts)
```

- Production build and preview:

```bash
cd frontend
npm run build
npm run preview
```

**Key files and what they reveal**
- `frontend/package.json` — scripts: `dev`, `build`, `build:dev`, `lint`, `preview`.
- `frontend/vite.config.ts` — Vite server runs on `0.0.0.0:8080`, alias `@` -> `./src`, and uses `lovable-tagger` plugin in development.
- `frontend/src/components/DiseaseMap.tsx` — Mapbox integration. The app will ask for a Mapbox token at runtime if none is provided; pass `apiKey` prop to the component to skip the prompt.
- `frontend/src/components/ui/*` — shadcn UI primitives and project UI patterns (use these components rather than ad-hoc HTML when possible).
- `frontend/src/hooks/` — small app hooks (e.g., `use-mobile.tsx`, `use-toast.ts`) show app state patterns.
- `frontend/src/lib/utils.ts` — central utilities used across the app.
- `frontend/src/pages/Index.tsx` — main page; shows `DiseaseMap`, `DiseaseControls`, and `DiseaseLegend` usage patterns.

**Project-specific conventions & patterns**
- Path alias: import internal modules using `@/` (e.g., `import X from '@/components/X'`). Follow existing imports.
- UI primitives: re-use components under `src/components/ui/` (they are shadcn-based). New UI should match Tailwind utility classes and class variance patterns already present.
- Mapbox usage: `DiseaseMap` expects either an `apiKey` prop or a Mapbox public token entered at runtime. Avoid hardcoding tokens; prefer environment variables or passing props from pages that render `DiseaseMap`.
- Dev-only tooling: `lovable-tagger` runs only in dev mode (see `vite.config.ts`). Be careful when editing plugin-related code — it can be toggled by `mode === 'development'`.

**Debugging & common issues**
- If Vite exits unexpectedly (e.g., code 137), it can indicate the process was killed (OOM or system kill). Try increasing available memory, closing other heavy apps, or run `vite` with fewer heavy plugins.
- When working on map features, expect to need a Mapbox token. If a blank map appears, open the console — `DiseaseMap` logs token and initialization progress.

**Testing & linting**
- There are no unit tests in the repo. Use `npm run lint` from `frontend/` to run ESLint.

**Integration points / external dependencies**
- Mapbox (`mapbox-gl`) — located in `DiseaseMap.tsx`. Map styles and heatmap layers are configured there.
- `lovable-tagger` — dev-only plugin used in `vite.config.ts`.
- No backend API is present in this repository; if you add an API client, document endpoints and where secrets are expected.

**How to change things safely**
- Keep changes localized to `frontend/` unless adding a real backend. Follow TypeScript types and existing UI primitives.
- When modifying `src/components/ui/*`, maintain exporting patterns so existing imports continue to work.
- When adding new environment variables, document them in this file and prefer `import.meta.env.VITE_...` for Vite compatibility.

If anything in this draft is unclear, or you want me to include examples for running in CI, codespaces, or how to pass a Mapbox token from environment variables, tell me which area to expand.
