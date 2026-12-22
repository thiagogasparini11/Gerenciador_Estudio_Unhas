import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { DadosProvider } from './base/Dados.jsx';
import './base/estilo.css';

createRoot(document.getElementById('root')).render(
  <DadosProvider>
    <App />
  </DadosProvider>
);
