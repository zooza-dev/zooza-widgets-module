import { ZOOZA_LOGO_SVG } from './logo';

export { ZOOZA_LOGO_SVG } from './logo';

/** Widget types served by api.zooza.app. */
export type ZoozaWidgetType =
  | 'registration'
  | 'profile'
  | 'calendar'
  | 'video'
  | 'checkout'
  | 'map';

/** Widget API generations. */
export type ZoozaWidgetVersion = 'v1' | 'v2';

/** Default API version per widget type, mirroring the official embed snippets. */
export const WIDGET_VERSIONS: Record<ZoozaWidgetType, ZoozaWidgetVersion> = {
  registration: 'v1',
  profile: 'v1',
  calendar: 'v2',
  video: 'v2',
  checkout: 'v2',
  map: 'v2',
};

export const DEFAULT_API_URL = 'https://api.zooza.app';
export const DEFAULT_WIDGET_ID = 'zooza';

/**
 * Zooza API regions. Open-ended on purpose — any future region subdomain
 * (e.g. `'us'`) works without a package update: `{region}.api.zooza.app`.
 */
export type ZoozaRegion = 'default' | 'uk' | 'asia' | (string & {});

/** Resolve a region to its API base URL. `'default'`/empty → {@link DEFAULT_API_URL}. */
export function regionApiUrl(region?: ZoozaRegion): string {
  if (!region || region === 'default') return DEFAULT_API_URL;
  return `https://${region}.api.zooza.app`;
}

/**
 * Page-level Zooza configuration, set once via {@link initZooza}.
 *
 * The API key is a PUBLIC identifier — it ships in the page HTML to every
 * visitor (it is the embedder element's DOM id in the official snippet).
 * It is not a secret; keeping it in `NEXT_PUBLIC_*` / `VITE_*` env vars is
 * configuration hygiene, not security.
 */
export interface ZoozaConfig {
  /**
   * Company API key. Becomes the embedder element's `id` — the remote widget
   * script identifies the company by reading it from the DOM.
   */
  apiKey?: string;
  /** API region: `'default'` | `'uk'` | `'asia'` | any future region subdomain. Resolves to `https://{region}.api.zooza.app`. */
  region?: ZoozaRegion;
  /** Zooza API base URL. Full override — takes precedence over `region`. Page-global (`data-zooza-api-url` lives on `<body>`). */
  apiUrl?: string;
  /** Value of the `data-widget-id` attribute. Constant `"zooza"` unless Zooza says otherwise. */
  widgetId?: string;
}

let globalConfig: ZoozaConfig = {};

/**
 * Configure Zooza widgets once at app startup.
 *
 * ```ts
 * initZooza({ apiKey: import.meta.env.VITE_ZOOZA_API_KEY });
 * ```
 *
 * Per-widget options passed to {@link loadWidget} (or component props /
 * element attributes) override this config. Safe to call during SSR.
 */
export function initZooza(config: ZoozaConfig): void {
  globalConfig = { ...globalConfig, ...config };
}

/** Current global config (read-only snapshot). */
export function getZoozaConfig(): Readonly<ZoozaConfig> {
  return { ...globalConfig };
}

/** Clear global config — mainly for tests and HMR. */
export function resetZooza(): void {
  globalConfig = {};
}

export interface ZoozaWidgetOptions {
  /** Which widget to embed. */
  type: ZoozaWidgetType;
  /** Element the widget is mounted into. */
  container: HTMLElement;
  /** Company API key. Falls back to {@link initZooza} config. Required (the widget cannot identify the company without it). */
  apiKey?: string;
  /** Widget API version. Defaults to the official version for the given type (see {@link WIDGET_VERSIONS}). */
  version?: ZoozaWidgetVersion;
  /** API region (`'uk'`, `'asia'`, …). Falls back to {@link initZooza} config. Ignored when `apiUrl` is set. */
  region?: ZoozaRegion;
  /** Zooza API base URL. Full override — takes precedence over `region`. Falls back to {@link initZooza} config, then region, then {@link DEFAULT_API_URL}. */
  apiUrl?: string;
  /** Value of the `data-widget-id` attribute. Falls back to {@link initZooza} config, then {@link DEFAULT_WIDGET_ID}. */
  widgetId?: string;
  /** Referrer URL passed to the widget API. Defaults to `window.location.href`. */
  ref?: string;
  /** Show the Zooza-branded loading placeholder while the widget script loads. Default `true`. */
  placeholder?: boolean;
  /** Called when the widget script has loaded. */
  onLoad?: () => void;
  /** Called when the widget script fails to load. */
  onError?: (error: ErrorEvent | Event) => void;
}

export interface ZoozaWidgetHandle {
  /** DOM id of the embedder element — equals the company API key. */
  readonly id: string;
  readonly type: ZoozaWidgetType;
  readonly version: ZoozaWidgetVersion;
  /**
   * Remove every DOM node injected by {@link loadWidget}.
   *
   * Note: globals registered by the remote widget script itself cannot be
   * un-registered — destroy() makes re-mounting safe, it is not a full sandbox.
   */
  destroy(): void;
}

export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

/** Build the widget script URL — exposed for advanced / manual integrations. */
export function widgetScriptUrl(
  type: ZoozaWidgetType,
  version: ZoozaWidgetVersion = WIDGET_VERSIONS[type],
  apiUrl: string = globalConfig.apiUrl ?? regionApiUrl(globalConfig.region),
  ref?: string,
): string {
  const base = apiUrl.replace(/\/+$/, '');
  const refValue = ref ?? (isBrowser() ? window.location.href : '');
  return `${base}/widgets/${version}/?type=${encodeURIComponent(type)}&ref=${encodeURIComponent(refValue)}`;
}

const PLACEHOLDER_STYLE_ID = 'zooza-widget-placeholder-style';

function ensurePlaceholderStyles(): void {
  if (document.getElementById(PLACEHOLDER_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = PLACEHOLDER_STYLE_ID;
  style.textContent =
    '@keyframes zooza-widget-pulse{0%,100%{opacity:1}50%{opacity:.35}}' +
    '.zooza-widget-placeholder{display:flex;align-items:center;justify-content:center;' +
    'padding:32px 16px;animation:zooza-widget-pulse 1.6s ease-in-out infinite}';
  document.head.appendChild(style);
}

function createPlaceholder(): HTMLElement {
  ensurePlaceholderStyles();
  const el = document.createElement('div');
  el.className = 'zooza-widget-placeholder';
  el.setAttribute('aria-busy', 'true');
  el.setAttribute('aria-label', 'Loading Zooza widget');
  el.innerHTML = ZOOZA_LOGO_SVG;
  return el;
}

/**
 * Embed a Zooza widget into `container`.
 *
 * Reproduces the official embed snippet exactly:
 * 1. sets `data-zooza-api-url` on `<body>`,
 * 2. creates an embedder `<script>` whose `id` IS the company API key, plus
 *    `data-version` and `data-widget-id` attributes,
 * 3. inserts the async widget script (`{apiUrl}/widgets/{version}/?type={type}&ref={ref}`)
 *    before the embedder.
 *
 * The remote widget script identifies the company by reading the embedder's
 * `id` from the DOM — the key never appears in the script URL. Multiple
 * widgets on one page therefore share the same embedder id (one per company),
 * exactly like the official snippets.
 *
 * Returns a handle whose `destroy()` removes everything it injected.
 * Safe to call during SSR — it no-ops.
 */
export function loadWidget(options: ZoozaWidgetOptions): ZoozaWidgetHandle {
  const type = options.type;
  const version = options.version ?? WIDGET_VERSIONS[type];
  const apiKey = options.apiKey ?? globalConfig.apiKey ?? '';

  if (!isBrowser()) {
    // SSR / non-DOM environment: no-op handle, real load happens on the client.
    return { id: apiKey, type, version, destroy() {} };
  }

  if (!apiKey) {
    throw new Error(
      '[zooza-widgets] missing API key — call initZooza({ apiKey: "..." }) once at startup, or pass apiKey per widget',
    );
  }
  if (!options.container) {
    throw new Error('[zooza-widgets] loadWidget() requires a container element');
  }
  if (!WIDGET_VERSIONS[type]) {
    throw new Error(`[zooza-widgets] unknown widget type "${type}"`);
  }

  const apiUrl = (
    options.apiUrl ??
    globalConfig.apiUrl ??
    regionApiUrl(options.region ?? globalConfig.region)
  ).replace(/\/+$/, '');
  const widgetId = options.widgetId ?? globalConfig.widgetId ?? DEFAULT_WIDGET_ID;

  document.body.setAttribute('data-zooza-api-url', apiUrl);

  let placeholder: HTMLElement | null = null;
  if (options.placeholder !== false) {
    placeholder = createPlaceholder();
    options.container.appendChild(placeholder);
  }

  const removePlaceholder = (): void => {
    placeholder?.remove();
    placeholder = null;
  };

  // Embedder script — its id is the company API key (this is the contract).
  const marker = document.createElement('script');
  marker.type = 'text/javascript';
  marker.id = apiKey;
  marker.setAttribute('data-version', version);
  marker.setAttribute('data-widget-id', widgetId);
  options.container.appendChild(marker);

  const script = document.createElement('script');
  script.type = 'text/javascript';
  script.async = true;
  script.src = widgetScriptUrl(type, version, apiUrl, options.ref);
  script.addEventListener('load', () => {
    removePlaceholder();
    options.onLoad?.();
  });
  script.addEventListener('error', (event) => {
    removePlaceholder();
    options.onError?.(event);
  });
  marker.parentNode?.insertBefore(script, marker);

  let destroyed = false;
  return {
    id: apiKey,
    type,
    version,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      removePlaceholder();
      script.remove();
      marker.remove();
    },
  };
}
