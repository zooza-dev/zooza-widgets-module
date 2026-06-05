import {
  loadWidget,
  type ZoozaRegion,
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

export interface ZoozaWidgetParams {
  /** Which widget to embed. */
  type: ZoozaWidgetType;
  /** Company API key. Falls back to `initZooza({ apiKey })` — set that once at app startup instead of repeating it. */
  apiKey?: string;
  /** Widget API version. Defaults to the official version for the type. */
  version?: ZoozaWidgetVersion;
  /** API region (`'uk'`, `'asia'`, …). Falls back to `initZooza` config. Ignored when `apiUrl` is set. */
  region?: ZoozaRegion;
  /** Zooza API base URL. Full override — takes precedence over `region`. */
  apiUrl?: string;
  /** Value of the `data-widget-id` attribute. */
  widgetId?: string;
  /** Referrer URL reported to the widget API. */
  ref?: string;
  /** Show the Zooza loading placeholder. Default `true`. */
  placeholder?: boolean;
  /** Called when the widget script has loaded. */
  onLoad?: () => void;
  /** Called when the widget script fails to load. */
  onError?: (error: ErrorEvent | Event) => void;
}

export interface ZoozaWidgetActionReturn {
  update(params: ZoozaWidgetParams): void;
  destroy(): void;
}

/**
 * Svelte action — embed a Zooza widget. Plain TypeScript, works with
 * Svelte 3, 4 and 5 (no compiler coupling).
 *
 * ```svelte
 * <script>
 *   import { zoozaWidget } from '@zooza/widgets-svelte';
 * </script>
 *
 * <div use:zoozaWidget={{ type: 'registration' }}></div>
 * ```
 */
export function zoozaWidget(
  node: HTMLElement,
  params: ZoozaWidgetParams,
): ZoozaWidgetActionReturn {
  let handle: ZoozaWidgetHandle = loadWidget({ ...params, container: node });

  const teardown = (): void => {
    handle.destroy();
    // Clear anything the remote widget script rendered into the node.
    node.replaceChildren();
  };

  return {
    update(next: ZoozaWidgetParams) {
      teardown();
      handle = loadWidget({ ...next, container: node });
    },
    destroy: teardown,
  };
}
