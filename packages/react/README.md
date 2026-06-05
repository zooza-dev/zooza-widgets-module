# @zooza/widgets-react

React component for embeddable [Zooza](https://zooza.app) widgets. SSR-safe, `"use client"`-marked — works in CRA, Vite, Remix and Next.js (Pages + App Router) without configuration.

## Install

```bash
npm install @zooza/widgets-react
```

## Usage

```tsx
// once at app root (e.g. main.tsx, or a "use client" providers component in Next.js)
import { initZooza } from '@zooza/widgets-react';
initZooza({ apiKey: import.meta.env.VITE_ZOOZA_API_KEY }); // public identifier, not a secret

// anywhere in the app
import { ZoozaWidget } from '@zooza/widgets-react';

export default function BookingPage() {
  return (
    <ZoozaWidget
      type="registration"
      onLoad={() => console.log('loaded')}
      onError={(e) => console.error(e)}
    />
  );
}
```

Works directly inside a Next.js Server Component page — the component itself is the client boundary. In Next.js use `process.env.NEXT_PUBLIC_ZOOZA_API_KEY` (either via `initZooza` in a client root component, or as an `apiKey` prop).

## Props

| Prop | Default | Description |
|------|---------|-------------|
| `type` | — (required) | registration \| profile \| calendar \| video \| checkout \| map |
| `apiKey` | from `initZooza` | Company API key (public) — required here or via init |
| `version` | official per-type version | `v1` or `v2` override |
| `region` | from `initZooza`, else default | `uk`, `asia`, … → `https://{region}.api.zooza.app` |
| `apiUrl` | region-derived | Full API base URL override (beats `region`) |
| `widgetId` | `zooza` | `data-widget-id` value (constant) |
| `refUrl` | `location.href` | Referrer URL reported to the widget API (`ref` is reserved by React) |
| `placeholder` | `true` | Zooza loading placeholder |
| `onLoad` / `onError` | — | Widget script lifecycle |
| …divProps | — | Everything else is forwarded to the container `<div>` |

Note: in React 18 StrictMode (dev only) the widget mounts twice by design — harmless, the first instance is destroyed.
