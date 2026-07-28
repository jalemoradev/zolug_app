import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import { App } from '@/App';
import { initTheme } from '@/core/theme/theme';
import '@/index.css';

// Aplica el tema (claro/oscuro/system) al DOM antes del primer render: sin parpadeo.
initTheme();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('No se encontro el elemento #root en index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
