import { mount } from 'svelte';
import { initZooza } from '@zooza/widgets-svelte';
import App from './App.svelte';

// Once at app startup — every zoozaWidget action uses this key.
initZooza({ apiKey: import.meta.env.VITE_ZOOZA_API_KEY ?? 'test123' });

mount(App, { target: document.getElementById('app')! });
