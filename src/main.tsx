import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';

const root = ReactDOM.createRoot(document.getElementById('root')!);

// Dynamic import to catch any module-level errors in App and its dependencies
import('./App')
  .then(({ default: App }) => {
    // No StrictMode — it double-invokes effects which breaks PixiJS WebGL lifecycle
    root.render(<App />);
  })
  .catch((err) => {
    console.error('[main] Failed to load App module:', err);
    root.render(
      React.createElement('div', {
        style: {
          padding: 40,
          color: '#ff6b6b',
          backgroundColor: '#1a1a2e',
          height: '100vh',
          fontFamily: 'monospace',
        },
      },
        React.createElement('h1', { style: { fontSize: 24, marginBottom: 16 } }, 'Module Load Error'),
        React.createElement('pre', { style: { whiteSpace: 'pre-wrap', color: '#eaeaea' } }, String(err)),
        React.createElement('p', { style: { marginTop: 16, color: '#a0a0a0' } },
          'One or more imports failed to load. Check the developer console (Ctrl+Shift+I).'
        )
      )
    );
  });
