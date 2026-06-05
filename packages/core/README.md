# @zooza/widgets-core

Framework-agnostic loader for embeddable [Zooza](https://zooza.app) widgets. Used by every `@zooza/widgets-*` framework package — use it directly when no wrapper fits your stack.

## Install

```bash
npm install @zooza/widgets-core
```

## Usage

```js
import { initZooza, loadWidget } from '@zooza/widgets-core';

// once at startup — apiKey is the `id` from your Zooza embed snippet (public identifier)
initZooza({ apiKey: 'test123', region: 'uk' /* optional */ });

const handle = loadWidget({
  type: 'registration',            // registration | profile | calendar | video | checkout | map
  container: document.querySelector('#booking'),
});

// remove everything the loader injected
handle.destroy();
```

## Options

`loadWidget` options; `apiKey` / `region` / `apiUrl` / `widgetId` fall back to `initZooza` config.

| Option | Default | Description |
|--------|---------|-------------|
| `type` | — (required) | Widget type |
| `container` | — (required) | Element the widget mounts into |
| `apiKey` | from `initZooza` | Company API key — becomes the embedder element's `id` (this is how the remote script identifies your company). Required. |
| `version` | official per-type version | `v1` or `v2` override |
| `region` | from `initZooza`, else default | `uk`, `asia`, … → `https://{region}.api.zooza.app`; open-ended for future regions |
| `apiUrl` | region-derived | Full API base URL override (beats `region`) |
| `widgetId` | `zooza` | `data-widget-id` value (constant per Zooza contract) |
| `ref` | `location.href` | Referrer URL reported to the widget API |
| `placeholder` | `true` | Show Zooza loading placeholder |
| `onLoad` | — | Widget script loaded |
| `onError` | — | Widget script failed to load |

SSR-safe: calling `loadWidget` outside the browser is a no-op returning an inert handle.

Also exported: `initZooza()`, `getZoozaConfig()`, `resetZooza()`, `regionApiUrl()`, `WIDGET_VERSIONS` (type → default version map), `widgetScriptUrl()`, `DEFAULT_API_URL`, `DEFAULT_WIDGET_ID`, `isBrowser()`, `ZOOZA_LOGO_SVG`.
