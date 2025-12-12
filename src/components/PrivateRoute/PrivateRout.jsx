// src/components/PrivateRoute/PrivateRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom'; // 'Outlet' é usado para renderizar rotas filhas
import { useAuth } from '../../contexts/AuthContext'; // Importe seu hook de autenticação

/**
 * Componente que protege rotas.
 * Se o usuário estiver logado, renderiza o conteúdo da rota.
 * Caso contrário, redireciona para a página de login.
 * * @param {object} props - As props do componente (não usamos nenhuma específica aqui, mas a estrutura é a mesma do React Router v6).
 */
export default function PrivateRoute() {
  const { currentUser } = useAuth(); // Obtém o usuário logado e o estado de carregamento do contexto

  // Se houver um usuário logado (currentUser não é null), renderiza a rota filha
  if (currentUser) {
    return <Outlet />; 
  }

  // Se não houver usuário logado, redireciona para a página de autenticação/login
  // O 'replace: true' garante que a página de login substitua a entrada no histórico de navegação
  return <Navigate to="/auth" replace />;
}