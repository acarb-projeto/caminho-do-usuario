// src/contexts/AuthContext.jsx
import React, { useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,     
  signOut,                        
  sendPasswordResetEmail,         
  onAuthStateChanged              
} from 'firebase/auth';
import { auth, db } from '../firebase'; 
import { doc, setDoc } from 'firebase/firestore'; 

const AuthContext = React.createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null); 
  const [loading, setLoading] = useState(true); // Estado 'loading' está correto aqui

  // 1. Função de Cadastro (LIMPA e CORRIGIDA)
  async function signup(email, password, userData) {
    // Cria o usuário no Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Salva dados adicionais do usuário no Firestore
    await setDoc(doc(db, 'users', user.uid), {
      email: user.email,
      ...userData, 
      createdAt: new Date(),
    });

    return user;
  }

  // 2. Função de Login
  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // 3. Função de Logout
  function logout() {
    return signOut(auth);
  }

  // 4. Função de Recuperação de Senha
  function resetPassword(email) {
    return sendPasswordResetEmail(auth, email);
  }

  // Efeito para monitorar o estado de autenticação (CORRETO)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    loading, // ⚠️ Exponha o estado 'loading'
    signup,
    login,
    logout,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {/* Removemos o `!loading && children` aqui e deixamos o `RequireAuth` lidar com o loading, 
      pois você precisa do `loading` disponível no `RequireAuth` para evitar redirecionamento instantâneo. */}
      {children} 
    </AuthContext.Provider>
  );
}