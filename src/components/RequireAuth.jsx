// src/components/RequireAuth.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; 

// O componente recebe 'children' (que é o <PerfilMecanico />, <ResumoServico />, etc.)
export default function RequireAuth({ children }) {
  const { currentUser, loading } = useAuth(); // Certifique-se que seu AuthContext exporta 'loading'

  // Opcional: Se o estado de autenticação ainda está sendo carregado, você pode retornar um spinner/loader.
  if (loading) {
    return <div>Carregando...</div>; 
  }

  // 1. Usuário está logado? Sim, renderiza o componente filho.
  if (currentUser) {
    return children;
  }

  // 2. Usuário não está logado? Redireciona para a página de login.
  // Usamos 'useLocation' para salvar o caminho que o usuário tentou acessar,
  // permitindo redirecioná-lo para lá após um login bem-sucedido.
  const location = useLocation();

  // Redireciona para a rota '/login' (que é o seu <AuthPage />)
  return <Navigate to="/login" state={{ from: location }} replace />;
}