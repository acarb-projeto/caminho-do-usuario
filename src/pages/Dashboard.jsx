// src/pages/Dashboard.jsx
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import LogoutButton from '../components/LogoutButton';

export default function Dashboard() {
  const { currentUser } = useAuth();
  return (
    <div style={{ padding: 20 }}>
      <h1>Dashboard</h1>
      <p>Bem-vindo, {currentUser?.displayName || currentUser?.profile?.nome || currentUser?.email}!</p>
      <p>Email: {currentUser?.email}</p>
      <p>Telefone: {currentUser?.profile?.telefone || '—'}</p>
      <LogoutButton />
    </div>
  );
}
