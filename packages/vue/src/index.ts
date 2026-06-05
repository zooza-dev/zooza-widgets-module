import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type PropType,
} from 'vue';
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

/**
 * Embed a Zooza widget.
 *
 * ```vue
 * <script setup>
 * import { ZoozaWidget } from '@zooza/widgets-vue';
 * </script>
 *
 * <template>
 *   <ZoozaWidget type="calendar" @load="..." @error="..." />
 * </template>
 * ```
 */
export const ZoozaWidget = defineComponent({
  name: 'ZoozaWidget',
  props: {
    /** Which widget to embed. */
    type: { type: String as PropType<ZoozaWidgetType>, required: true },
    /** Company API key. Falls back to `initZooza({ apiKey })` — set that once at app root instead of repeating this prop. */
    apiKey: { type: String, default: undefined },
    /** API region ('uk', 'asia', …). Falls back to `initZooza` config. Ignored when `api-url` is set. */
    region: { type: String as PropType<ZoozaRegion>, default: undefined },
    /** Widget API version. Defaults to the official version for the type. */
    version: { type: String as PropType<ZoozaWidgetVersion>, default: undefined },
    /** Zooza API base URL. */
    apiUrl: { type: String, default: undefined },
    /** Value of the `data-widget-id` attribute. */
    widgetId: { type: String, default: undefined },
    /** Referrer URL reported to the widget API ("ref" in the embed snippet — renamed to avoid Vue's reserved `ref`). */
    refUrl: { type: String, default: undefined },
    /** Show the Zooza loading placeholder. */
    placeholder: { type: Boolean, default: true },
  },
  emits: {
    load: () => true,
    error: (_error: ErrorEvent | Event) => true,
  },
  setup(props, { emit }) {
    const container = ref<HTMLElement | null>(null);
    let handle: ZoozaWidgetHandle | null = null;

    const unmountWidget = (): void => {
      handle?.destroy();
      handle = null;
      // Clear anything the remote widget script rendered into the container.
      container.value?.replaceChildren();
    };

    const mountWidget = (): void => {
      if (!container.value) return;
      handle = loadWidget({
        type: props.type,
        container: container.value,
        apiKey: props.apiKey,
        version: props.version,
        region: props.region,
        apiUrl: props.apiUrl,
        widgetId: props.widgetId,
        ref: props.refUrl,
        placeholder: props.placeholder,
        onLoad: () => emit('load'),
        onError: (error) => emit('error', error),
      });
    };

    onMounted(mountWidget);
    watch(
      () => [props.type, props.apiKey, props.version, props.region, props.apiUrl, props.widgetId, props.refUrl],
      () => {
        unmountWidget();
        mountWidget();
      },
    );
    onBeforeUnmount(unmountWidget);

    return () => h('div', { ref: container, 'data-zooza-widget': props.type });
  },
});
