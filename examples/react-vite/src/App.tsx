import { useState } from 'react';
import { ZoozaWidget, type ZoozaWidgetType } from '@zooza/widgets-react';

const TYPES: ZoozaWidgetType[] = ['registration', 'profile', 'calendar', 'video', 'checkout', 'map'];

export function App() {
  const [type, setType] = useState<ZoozaWidgetType>('registration');
  const [mounted, setMounted] = useState(true);

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 960, margin: '0 auto', padding: 24 }}>
      <h1>Zooza widgets — React</h1>

      <p>
        <label>
          Widget type:{' '}
          <select value={type} onChange={(e) => setType(e.target.value as ZoozaWidgetType)}>
            {TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>{' '}
        <button onClick={() => setMounted((m) => !m)}>{mounted ? 'Unmount' : 'Mount'}</button>
      </p>

      {mounted && (
        <ZoozaWidget
          type={type}
          onLoad={() => console.log('widget loaded:', type)}
          onError={(err) => console.error('widget failed:', err)}
        />
      )}
    </main>
  );
}
