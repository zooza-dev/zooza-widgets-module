# @zooza/widgets-svelte

Svelte action for embeddable [Zooza](https://zooza.app) widgets. Plain TypeScript — no compiler coupling, works with Svelte 3, 4 and 5 and SvelteKit.

## Install

```bash
npm install @zooza/widgets-svelte
```

## Usage

```ts
// once at app startup (main.ts / +layout)
import { initZooza } from '@zooza/widgets-svelte';
initZooza({ apiKey: import.meta.env.VITE_ZOOZA_API_KEY }); // public identifier, not a secret
```

```svelte
<script>
  import { zoozaWidget } from '@zooza/widgets-svelte';
</script>

<div use:zoozaWidget={{ type: 'registration' }}></div>
```

SvelteKit: actions only run in the browser, so this is SSR-safe out of the box.

## Parameters

| Param | Default | Description |
|-------|---------|-------------|
| `type` | — (required) | registration \| profile \| calendar \| video \| checkout \| map |
| `apiKey` | from `initZooza` | Company API key (public) — required here or via init |
| `version` | official per-type version | `v1` or `v2` override |
| `region` | from `initZooza`, else default | `uk`, `asia`, … → `https://{region}.api.zooza.app` |
| `apiUrl` | region-derived | Full API base URL override (beats `region`) |
| `widgetId` | `zooza` | `data-widget-id` value (constant) |
| `ref` | `location.href` | Referrer URL reported to the widget API |
| `placeholder` | `true` | Zooza loading placeholder |
| `onLoad` / `onError` | — | Widget script lifecycle callbacks |

Changing params re-mounts the widget.
