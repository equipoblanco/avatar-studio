import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
// Tokens y clases táctiles de gamesUDONE (variables CSS + .tactile-*)
import './styles/platform.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
