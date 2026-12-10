import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HyroxProvider } from './context/HyroxContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <HyroxProvider>
        <App />
      </HyroxProvider>
    </ErrorBoundary>
  </StrictMode>
);
