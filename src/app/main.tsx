import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import '../styles/globals.css';

const root_element = document.getElementById('root');

if (!root_element) {
  throw new Error('The root element was not found.');
}

createRoot(root_element).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
