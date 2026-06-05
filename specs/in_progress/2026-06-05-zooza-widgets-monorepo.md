---
spec_id: ZWM-20260605-001
title: "@zooza widgets monorepo — embeddable widgets as npm packages for every major JS framework"
status: in_progress
created: 2026-06-05
updated: 2026-06-05
author: zooza-widgets-module
owner: filip
last_verified: 2026-06-05
project_type: node
depends_on: []
related_handoffs: []
tags: [npm, monorepo, widgets, react, vue, svelte, angular, qwik, web-components]
feature_branch: ""
changelog_version: ""
changelog_date: ""
docs_version: ""
docs_communicated: ""
---

## Goal

Zooza widgets today are embedded via copy-paste `<script>` snippets that inject a loader from `https://api.zooza.app/widgets/{v1|v2}/?type={type}&ref={url}`. This is hostile to modern framework apps (React/Next/Vue/Svelte/Angular/Qwik): no types, no lifecycle, no SSR safety, duplicate-ID collisions when embedding multiple widgets. This project wraps the embed mechanism into publishable npm packages (`@zooza/*`) so client developers can `npm install` a widget and drop in one component — with a Zooza-branded loading state.

## Scope

**IN:**
- pnpm workspace monorepo, TypeScript, publish-ready (`@zooza` scope)
- `@zooza/widgets-core` — vanilla TS loader replicating the embed contract exactly (body `data-zooza-api-url`, marker script tag with `data-version`/`data-widget-id`/`id`, widget script inserted before marker, `ref` = current URL)
- `@zooza/widgets-wc` — `<zooza-widget type="…">` custom element (universal: plain HTML, WordPress, Angular, anything)
- `@zooza/widgets-react` — `<ZoozaWidget />`, SSR-safe, `"use client"` for Next.js App Router
- `@zooza/widgets-vue` — Vue 3 component (render-function, no SFC compiler needed)
- `@zooza/widgets-svelte` — `use:zoozaWidget` action (plain TS, zero-compile, Svelte 4+5)
- `@zooza/widgets-angular` — standalone component via ng-packagr (phase 2 — heavier toolchain)
- `@zooza/widgets-qwik` — Qwik component via vite lib mode (phase 2 — needs Qwik optimizer)
- Zooza-logo loading placeholder shown until widget script loads (asset provided by owner; temp placeholder until then)
- READMEs per package + root, runnable examples (vanilla HTML, React/Vite, Next.js, Vue, Svelte)
- Changesets for versioning/publish; git init

**OUT:**
- Reimplementing widget UI — remote script from api.zooza.app stays the renderer
- Changes to the widgets API itself (would be a handoff to zooza-api)
- CI/CD pipelines (later spec)
- Publishing to npm (needs `zooza` npm org + auth — owner action)

## Approach

Core owns 100% of DOM logic; every framework package is a thin lifecycle adapter around core. Embed contract derived from the six production snippets:

| type | version |
|------|---------|
| registration | v1 |
| profile | v1 |
| calendar | v2 |
| video | v2 |
| checkout | v2 |
| map | v2 |

Core `loadWidget({ type, container, apiKey?, version?, region?, apiUrl?, widgetId?, ref? })`:
1. Guard non-browser (SSR no-op)
2. Set `data-zooza-api-url` on `<body>` (region-derived: `https://{region}.api.zooza.app`, default `https://api.zooza.app`; explicit `apiUrl` beats region)
3. Create embedder `<script>` whose `id` IS the company API key (contract — remote script identifies company by reading it from DOM), plus `data-version`, `data-widget-id` (constant `"zooza"`)
4. Insert async widget `<script src="{api}/widgets/{version}/?type={type}&ref={encodeURIComponent(ref ?? location.href)}">` before embedder — mirrors original snippet DOM exactly
5. Show logo placeholder in container; remove on script load
6. Return handle `{ destroy() }` removing injected nodes

Versions auto-resolved from type map, overridable. Global config via `initZooza({ apiKey, region?, apiUrl?, widgetId? })` — precedence: per-widget option → init config → default. API key required (throws without it); key is public, env vars (`NEXT_PUBLIC_*`/`VITE_*`) are hygiene not security.

## Acceptance Criteria

- [x] `pnpm install && pnpm build` succeeds from clean checkout, builds all packages
- [x] `examples/vanilla-html` renders a widget using only `@zooza/widgets-wc` dist file — verified 2026-06-05 in Playwright against live API (key b1d9db1598): `/v1/courses` 200, full registration form rendered, identical network flow to stock snippet
- [ ] React example mounts/unmounts widget without console errors; works in Next.js App Router page *(needs live browser test — owner)*
- [ ] Vue + Svelte examples render widget *(needs live browser test — owner)*
- [x] DOM produced by core matches original snippet structure (body attr, marker script attrs, widget script src incl. encoded ref) — verified statically; URL builder output confirmed (`.../widgets/v2/?type=checkout&ref=https%3A%2F%2F...`)
- [ ] Two widgets on one page (same company key → same embedder id, like stock snippets) both load *(live test — owner)*
- [ ] Loading placeholder with Zooza logo visible until widget script loads *(live test — owner; placeholder artwork is temp)*
- [x] Every package has README with install + usage snippet; root README has framework matrix
- [x] `pnpm publish -r --dry-run` passes — all 5 packages pack clean (chunk files included)
- [x] All packages ship ESM + CJS + `.d.ts`, correct `exports` maps (per-condition types, d.cts for require)

## Project Context

- Package manager: pnpm workspaces; build: tsup (core/wc/react/vue/svelte), ng-packagr (angular, phase 2), vite (qwik, phase 2)
- Peer deps: react/vue/svelte/etc. as peerDependencies, never bundled
- Project prefix `ZWM` (folder `zooza-widgets-module`; `ZOO` avoided — taken by zooza-api)

## Tasks

- [x] 1. git init + root scaffold: package.json, pnpm-workspace.yaml, tsconfig.base.json, .gitignore, changesets
- [x] 2. `@zooza/widgets-core`: types, version map, loadWidget/destroy, logo placeholder, SSR guards
- [x] 3. `@zooza/widgets-wc`: `<zooza-widget>` custom element wrapping core
- [x] 4. `@zooza/widgets-react`: ZoozaWidget component, "use client", SSR-safe
- [x] 5. `@zooza/widgets-vue`: Vue 3 component (h() render fn)
- [x] 6. `@zooza/widgets-svelte`: action + helper
- [x] 7. Examples: vanilla-html, react-vite, nextjs, vue-vite, svelte-vite
- [x] 8. READMEs (root + per package), logo placeholder asset (swap when owner provides)
- [x] 9. Build all, verify dist outputs + exports maps, dry-run publish
- [ ] 10. Phase 2: `@zooza/widgets-angular` (ng-packagr)
- [ ] 11. Phase 2: `@zooza/widgets-qwik` (vite lib mode)
- [x] 12. Project CLAUDE.md (prefix ZWM, build commands)
- [x] 13. `initZooza` global config (apiKey/region/apiUrl/widgetId), apiKey threading through all wrappers, region → `https://{region}.api.zooza.app` (open-ended), docs + examples updated
- [x] 14. GitHub Actions: CI (build + dry-run publish on PR/main) + Release (changesets action — version PR / npm publish). Needs owner: GitHub repo + push, `NPM_TOKEN` secret, npm `zooza` org, allow Actions to create PRs

## Notes

> superseded: "remote script's mount-point discovery unverified; unique generated ids fix the test123 collision" — 2026-06-05
> reason: owner clarified the contract — `id` on the embedder element IS the company API key.

- 2026-06-05 (owner clarification): embedder `id` = company API key (`test123` in sample snippets), per-company, public, required. Remote script identifies company by reading it from DOM (`document.getElementById(apiKey)`); key never in script URL. `data-widget-id='zooza'` is constant default. Unique-id "fix" was wrong and got reverted — multiple widgets per page share the company key as id, same as stock snippets.
- 2026-06-05: API regions — `api.zooza.app` (default), `uk.api.zooza.app`, `asia.api.zooza.app`, more coming. `region` option open-ended (`{region}.api.zooza.app`) so future regions need no package update. API base is page-global (body attribute) — one region per page.
- 2026-06-05: domain capture for widget-embed-contract skipped by owner choice — facts recorded here only.
- 2026-06-05: Live verification (Playwright, stock vs npm side-by-side, same key): both 200 on `/v1/courses`, full widget UI renders via npm package. Owner's 400 in Vite app traced to React StrictMode double-mount — zooza.js runs twice, localStorage token race ("User data removed from local_storage"), second `/courses` call 400s. Dev-only. Candidate fix in @zooza/widgets-react: defer `loadWidget` by one tick in useEffect, cancel in cleanup — StrictMode's mount/unmount/mount then injects only once. Implement after owner confirms hypothesis (retest without StrictMode).
- 2026-06-05: Logo done — official wordmark (#FA6900) inlined in core from assets/logo_zooza.svg; changeset for 0.1.1 pending push. Unused Z-mark PNG kept in assets/.

## Done

- 2026-06-05: **Published 0.1.0 to npm** — all 5 packages live under @zooza scope, with provenance. Via GH Actions (zooza-dev/zooza-widgets-module, changesets flow). Publish debugging trail: missing NPM_TOKEN → EOTP (token type needs 2FA bypass) → provenance requires public repo (owner made public) → provenance requires `repository` field in package.json (added). Registry propagation took ~5 min after successful publish.
- 2026-06-05: Tasks 1–9, 12 complete. 5 packages build (tsup, ESM+CJS+d.ts), `pnpm publish -r --dry-run` clean. esbuild postinstall allowlisted via `pnpm.onlyBuiltDependencies` (pnpm 10). React `"use client"` preserved by esbuild 0.27 — explicit banner removed (was duplicating). Examples installed via `pnpm install` (full, unfiltered) when needed — package-only installs use `--filter "@zooza/*"`.
- Remaining before `implemented`: owner live-tests examples against api.zooza.app, real logo asset swap (`packages/core/src/logo.ts`), npm `zooza` org + first publish, phase 2 (angular/qwik).
