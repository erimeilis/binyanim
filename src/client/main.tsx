import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { found } from '@/src/shared/found';
import App from './App';
import { startLanguage } from './router';
import './styles.css';

startLanguage();

createRoot(found(document.getElementById('root'), '#root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
