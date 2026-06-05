# @zooza/widgets-wc

`<zooza-widget>` custom element for embeddable [Zooza](https://zooza.app) widgets. Works in plain HTML, WordPress, Angular, and every framework that supports custom elements (all of them).

## Install

### CDN (no build step)

```html
<script src="https://unpkg.com/@zooza/widgets-wc"></script>
<script>
  // apiKey = the `id` from your Zooza embed snippet (public identifier)
  ZoozaWidgets.initZooza({ apiKey: 'test123' });
</script>

<zooza-widget type="registration"></zooza-widget>
```

Or per widget, no init: `<zooza-widget type="registration" api-key="test123">`.

### npm

```bash
npm install @zooza/widgets-wc
```

```js
import { initZooza } from '@zooza/widgets-wc';
import '@zooza/widgets-wc/register';   // registers <zooza-widget>

initZooza({ apiKey: import.meta.env.VITE_ZOOZA_API_KEY });
```

Custom tag name:

```js
import { defineZoozaWidget } from '@zooza/widgets-wc';
defineZoozaWidget('my-zooza-widget');
```

## Attributes

| Attribute | Default | Description |
|-----------|---------|-------------|
| `type` | — (required) | registration \| profile \| calendar \| video \| checkout \| map |
| `api-key` | from `initZooza` | Company API key (public) — required here or via init |
| `version` | official per-type version | `v1` or `v2` override |
| `region` | from `initZooza`, else default | `uk`, `asia`, … → `https://{region}.api.zooza.app` |
| `api-url` | region-derived | Full API base URL override (beats `region`) |
| `widget-id` | `zooza` | `data-widget-id` value (constant) |
| `ref` | `location.href` | Referrer URL reported to the widget API |
| `no-placeholder` | — | Disable the Zooza loading placeholder |

## Events

```js
document.addEventListener('zooza:load', (e) => console.log('loaded', e.target));
document.addEventListener('zooza:error', (e) => console.error(e.detail));
```

## Angular

Custom elements work natively — add `CUSTOM_ELEMENTS_SCHEMA` and import the register module once (e.g. in `main.ts`):

```ts
import { initZooza } from '@zooza/widgets-wc';
import '@zooza/widgets-wc/register';

initZooza({ apiKey: environment.zoozaApiKey });

@Component({
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<zooza-widget type="calendar"></zooza-widget>`,
})
export class BookingComponent {}
```
