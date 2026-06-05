import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initZooza } from '@zooza/widgets-react';
import { App } from './App';

// Once at app root — every <ZoozaWidget> on the page uses this key.
// Key is public (ships in the bundle), env var is config hygiene not security.
initZooza({
  apiKey: import.meta.env.VITE_ZOOZA_API_KEY ?? 'test123',
  // region: 'uk',
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
