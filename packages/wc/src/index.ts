import {
  isBrowser,
  loadWidget,
  WIDGET_VERSIONS,
  type ZoozaWidgetHandle,
  type ZoozaWidgetType,
  type ZoozaWidgetVersion,
} from '@zooza/widgets-core';

export {
  initZooza,
  getZoozaConfig,
  regionApiUrl,
  type ZoozaConfig,
  type ZoozaRegion,
  type ZoozaWidgetType,
  type ZoozaWidgetVersion,
} from '@zooza/widgets-core';

export const DEFAULT_TAG_NAME = 'zooza-widget';

// SSR-safe base class: HTMLElement does not exist in Node.
const Base: typeof HTMLElement =
  typeof HTMLElement !== 'undefined' ? HTMLElement : (class {} as never);

/**
 * `<zooza-widget type="calendar"></zooza-widget>`
 *
 * Attributes:
 * - `type` (required): registration | profile | calendar | video | checkout | map
 * - `api-key`: company API key — required here or via `initZooza({ apiKey })`
 * - `version`: v1 | v2 — defaults to the official version for the type
 * - `region`: API region (`uk`, `asia`, … — any future region subdomain)
 * - `api-url`: Zooza API base URL (full override, beats `region`)
 * - `widget-id`: value for `data-widget-id` (default "zooza")
 * - `ref`: referrer URL reported to the widget API (default `location.href`)
 * - `no-placeholder`: disable the Zooza loading placeholder
 *
 * Events: `zooza:load`, `zooza:error` (bubbling CustomEvents).
 */
export class ZoozaWidgetElement extends Base {
  static observedAttributes = ['type', 'api-key', 'version', 'region', 'api-url', 'widget-id', 'ref'];

  #handle: ZoozaWidgetHandle | null = null;

  connectedCallback(): void {
    this.#mount();
  }

  disconnectedCallback(): void {
    this.#unmount();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    // Fires for initial attributes before connectedCallback — only re-mount live elements.
    if (oldValue === newValue || !this.#handle) return;
    this.#unmount();
    this.#mount();
  }

  #mount(): void {
    if (this.#handle) return;
    const type = this.getAttribute('type') as ZoozaWidgetType | null;
    if (!type || !(type in WIDGET_VERSIONS)) {
      console.warn(
        `[zooza-widgets] <${DEFAULT_TAG_NAME}> needs a valid "type" attribute, got "${type ?? ''}"`,
      );
      return;
    }
    try {
      this.#handle = loadWidget({
        type,
        container: this,
        apiKey: this.getAttribute('api-key') ?? undefined,
        version: (this.getAttribute('version') as ZoozaWidgetVersion | null) ?? undefined,
        region: this.getAttribute('region') ?? undefined,
        apiUrl: this.getAttribute('api-url') ?? undefined,
        widgetId: this.getAttribute('widget-id') ?? undefined,
        ref: this.getAttribute('ref') ?? undefined,
        placeholder: !this.hasAttribute('no-placeholder'),
        onLoad: () => this.dispatchEvent(new CustomEvent('zooza:load', { bubbles: true })),
        onError: (error) =>
          this.dispatchEvent(new CustomEvent('zooza:error', { bubbles: true, detail: error })),
      });
    } catch (error) {
      // Don't blow up connectedCallback — surface as console error + event (HTML authors have no try/catch).
      console.error(error);
      this.dispatchEvent(new CustomEvent('zooza:error', { bubbles: true, detail: error }));
    }
  }

  #unmount(): void {
    this.#handle?.destroy();
    this.#handle = null;
    // Clear anything the remote widget script rendered into this element.
    this.replaceChildren();
  }
}

/** Register the custom element. No-ops on the server and when already defined. */
export function defineZoozaWidget(tagName: string = DEFAULT_TAG_NAME): void {
  if (!isBrowser() || typeof customElements === 'undefined') return;
  if (!customElements.get(tagName)) {
    customElements.define(tagName, ZoozaWidgetElement);
  }
}
