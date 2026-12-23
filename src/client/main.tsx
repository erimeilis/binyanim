import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { startLanguage } from './router';
import './styles.css';

startLanguage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
