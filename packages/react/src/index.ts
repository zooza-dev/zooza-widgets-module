'use client';

import { createElement, useEffect, useRef, type HTMLAttributes } from 'react';
import {
  loadWidget,
  type ZoozaRegion,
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

export interface ZoozaWidgetProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onLoad' | 'onError'> {
  /** Which widget to embed. */
  type: ZoozaWidgetType;
  /** Company API key. Falls back to `initZooza({ apiKey })` — set that once at app root instead of repeating this prop. */
  apiKey?: string;
  /** Widget API version. Defaults to the official version for the type. */
  version?: ZoozaWidgetVersion;
  /** API region (`'uk'`, `'asia'`, …). Falls back to `initZooza` config. Ignored when `apiUrl` is set. */
  region?: ZoozaRegion;
  /** Zooza API base URL. Full override — takes precedence over `region`. */
  apiUrl?: string;
  /** Value of the `data-widget-id` attribute. */
  widgetId?: string;
  /** Referrer URL reported to the widget API ("ref" in the embed snippet — renamed to avoid React's reserved `ref` prop). */
  refUrl?: string;
  /** Show the Zooza loading placeholder. Default `true`. */
  placeholder?: boolean;
  /** Called when the widget script has loaded. */
  onLoad?: () => void;
  /** Called when the widget script fails to load. */
  onError?: (error: ErrorEvent | Event) => void;
}

/**
 * Embed a Zooza widget.
 *
 * SSR-safe (loads only after mount) and marked `"use client"`, so it can be
 * dropped straight into a Next.js App Router page.
 *
 * ```tsx
 * import { ZoozaWidget } from '@zooza/widgets-react';
 *
 * <ZoozaWidget type="registration" />
 * ```
 */
export function ZoozaWidget(props: ZoozaWidgetProps) {
  const {
    type,
    apiKey,
    version,
    region,
    apiUrl,
    widgetId,
    refUrl,
    placeholder,
    onLoad,
    onError,
    ...divProps
  } = props;

  const containerRef = useRef<HTMLDivElement>(null);

  // Latest callbacks without re-mounting the widget when they change identity.
  const onLoadRef = useRef(onLoad);
  onLoadRef.current = onLoad;
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const handle = loadWidget({
      type,
      container,
      apiKey,
      version,
      region,
      apiUrl,
      widgetId,
      ref: refUrl,
      placeholder,
      onLoad: () => onLoadRef.current?.(),
      onError: (error) => onErrorRef.current?.(error),
    });
    return () => {
      handle.destroy();
      // Clear anything the remote widget script rendered into the container.
      container.replaceChildren();
    };
  }, [type, apiKey, version, region, apiUrl, widgetId, refUrl, placeholder]);

  return createElement('div', { ref: containerRef, 'data-zooza-widget': type, ...divProps });
}
