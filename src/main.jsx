// src/main.jsx
import React from 'react'; // 👈 Adicionado: Necessário para usar <React.StrictMode>
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './contexts/AuthContext'; 
import { BrowserRouter as Router } from 'react-router-dom';

// 1. Obtém o container DOM
const container = document.getElementById('root');

// 2. Cria a raiz usando a função importada createRoot
const root = createRoot(container); // 👈 CORRIGIDO: Usa createRoot diretamente

// 3. Renderiza o aplicativo na raiz
root.render(
  <React.StrictMode>
    <Router>
      <AuthProvider>
        <App />
      </AuthProvider>
    </Router>
  </React.StrictMode>
);

// Alternativamente, você pode usar a importação StrictMode que já está lá:
/*
root.render(
  <StrictMode>
    <Router>
      <AuthProvider>
        <App />
      </AuthProvider>
    </Router>
  </StrictMode>
);
*/