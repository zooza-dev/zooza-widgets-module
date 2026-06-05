import { ZoozaWidget } from '@zooza/widgets-react';

// ZoozaWidget is marked "use client" — drops straight into a Server Component page.
// NEXT_PUBLIC_* is inlined at build time; the key is public anyway (it ends up
// in the page DOM). Alternative: call initZooza({ apiKey }) once in a client
// root component and drop the prop here.
export default function Home() {
  return (
    <main>
      <h1>Zooza widgets — Next.js App Router</h1>
      <ZoozaWidget type="registration" apiKey={process.env.NEXT_PUBLIC_ZOOZA_API_KEY ?? 'test123'} />
    </main>
  );
}
