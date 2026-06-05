# @zooza/widgets-vue

Vue 3 component for embeddable [Zooza](https://zooza.app) widgets.

## Install

```bash
npm install @zooza/widgets-vue
```

## Usage

```ts
// once at app root (main.ts)
import { initZooza } from '@zooza/widgets-vue';
initZooza({ apiKey: import.meta.env.VITE_ZOOZA_API_KEY }); // public identifier, not a secret
```

```vue
<script setup>
import { ZoozaWidget } from '@zooza/widgets-vue';
</script>

<template>
  <ZoozaWidget type="calendar" @load="onLoad" @error="onError" />
</template>
```

Nuxt: wrap in `<ClientOnly>` or it just no-ops on the server and loads after hydration.

## Props

| Prop | Default | Description |
|------|---------|-------------|
| `type` | — (required) | registration \| profile \| calendar \| video \| checkout \| map |
| `api-key` | from `initZooza` | Company API key (public) — required here or via init |
| `version` | official per-type version | `v1` or `v2` override |
| `region` | from `initZooza`, else default | `uk`, `asia`, … → `https://{region}.api.zooza.app` |
| `api-url` | region-derived | Full API base URL override (beats `region`) |
| `widget-id` | `zooza` | `data-widget-id` value (constant) |
| `ref-url` | `location.href` | Referrer URL reported to the widget API (`ref` is reserved by Vue) |
| `placeholder` | `true` | Zooza loading placeholder |

## Events

| Event | Payload | When |
|-------|---------|------|
| `load` | — | Widget script loaded |
| `error` | `ErrorEvent \| Event` | Widget script failed to load |
