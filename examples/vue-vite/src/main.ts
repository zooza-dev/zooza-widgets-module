import { createApp } from 'vue';
import { initZooza } from '@zooza/widgets-vue';
import App from './App.vue';

// Once at app root — every <ZoozaWidget> uses this key.
initZooza({ apiKey: import.meta.env.VITE_ZOOZA_API_KEY ?? 'test123' });

createApp(App).mount('#app');
