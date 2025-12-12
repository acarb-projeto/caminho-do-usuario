// src/components/LogoutButton.jsx
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function LogoutButton() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  async function handleLogout() {
    try {
      await logout();
      navigate('/auth');
    } catch (e) { alert('Erro ao deslogar: ' + e.message); }
  }
  return <button onClick={handleLogout}>Logout</button>;
}
