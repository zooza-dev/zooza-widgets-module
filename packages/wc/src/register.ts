/**
 * Side-effect entry: importing this module registers `<zooza-widget>`.
 *
 * import '@zooza/widgets-wc/register';
 */
import { defineZoozaWidget } from './index';

defineZoozaWidget();

export * from './index';
