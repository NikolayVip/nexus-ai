import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { BUILD_HASH } from './data/version';
import './styles/tokens.css';
import './styles/global.css';

console.log(`Nexus AI — build ${BUILD_HASH}`);

if (import.meta.env.DEV) {
  void import('./data/devChecks');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
