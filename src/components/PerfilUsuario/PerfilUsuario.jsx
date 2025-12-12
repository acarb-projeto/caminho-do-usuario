import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
// ⚠️ ATUALIZAÇÃO AQUI: Importando funções de query para buscar veículos
import { db } from '../../firebase';
import { doc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore'; 
import { FaUser, FaEnvelope, FaPhone, FaCar, FaSave, FaSignOutAlt, FaCamera } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

// Importando Header e Footer para compor a página completa
import Header from '../Header/Header';
import Footer from '../Footer/Footer';
import './PerfilUsuario.css';

const PerfilUsuario = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('dados'); // Abas: 'dados' ou 'veiculos'
  
  // 🔑 NOVO ESTADO: Para armazenar os veículos do usuário
  const [userVehicles, setUserVehicles] = useState([]); 

  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    createdAt: null
  });

  // 1. Buscar dados do Firestore e os VEÍCULOS
  useEffect(() => {
    async function fetchUserDataAndVehicles() {
      if (currentUser) {
        try {
          // --- 1. Busca Dados do Usuário ---
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);

          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            setFormData({
              ...data,
              email: currentUser.email,
              createdAt: data.createdAt ? new Date(data.createdAt.seconds * 1000) : new Date()
            });
          } else {
            // Fallback se não tiver documento
            setFormData({
              nome: '',
              telefone: '',
              email: currentUser.email,
              createdAt: new Date()
            });
          }

          // --- 2. Busca Veículos do Usuário (NOVO CÓDIGO CRUCIAL) ---
          // Query: Coleção 'vehicles', onde o campo 'userId' é igual ao UID do usuário logado
          const vehiclesCollectionRef = collection(db, 'vehicles');
          const q = query(vehiclesCollectionRef, where("userId", "==", currentUser.uid));
            
          const querySnapshot = await getDocs(q);
            
          // Mapeia os documentos para um array de objetos de veículo
          const vehiclesList = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
            
          setUserVehicles(vehiclesList); // Define o estado dos veículos

        } catch (error) {
          console.error("Erro ao buscar perfil e/ou veículos:", error);
        } finally {
          setLoading(false);
        }
      }
    }
    fetchUserDataAndVehicles();
  }, [currentUser]); // Dependência em currentUser

  // 2. Manipulação dos inputs
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // 3. Salvar alterações
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const docRef = doc(db, 'users', currentUser.uid);
      await updateDoc(docRef, {
        nome: formData.nome,
        telefone: formData.telefone,
      });
      alert('Perfil atualizado com sucesso!');
    } catch (error) {
      alert('Erro ao atualizar: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // 4. Logout
  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error(error);
    }
  };

  // Helper para pegar iniciais do nome para o Avatar
  const getInitials = (name) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  // Formata a data de entrada
  const formatDate = (date) => {
    if (!date) return '';
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }).format(date);
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <Header />
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Carregando suas informações...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <Header />
      
      <main className="perfil-main">
        {/* Banner de Fundo */}
        <div className="perfil-banner"></div>

        <div className="perfil-content-wrapper">
          
          {/* Cartão Lateral Esquerdo (Resumo) */}
          <aside className="perfil-sidebar">
            <div className="profile-avatar-container">
              <div className="profile-avatar">
                {getInitials(formData.nome)}
              </div>
              <button className="edit-avatar-btn" title="Alterar foto (em breve)">
                <FaCamera />
              </button>
            </div>
            
            <h2 className="profile-name">{formData.nome || 'Usuário Acarb'}</h2>
            <p className="profile-member-since">Membro desde {formatDate(formData.createdAt)}</p>

            <nav className="profile-nav">
              <button 
                className={`nav-btn ${activeTab === 'dados' ? 'active' : ''}`}
                onClick={() => setActiveTab('dados')}
              >
                <FaUser /> Meus Dados
              </button>
              <button 
                className={`nav-btn ${activeTab === 'veiculos' ? 'active' : ''}`}
                onClick={() => setActiveTab('veiculos')}
              >
                <FaCar /> Meus Veículos
              </button>
              <button className="nav-btn logout-btn" onClick={handleLogout}>
                <FaSignOutAlt /> Sair da Conta
              </button>
            </nav>
          </aside>

          {/* Área Principal (Formulário/Veículos) */}
          <section className="perfil-details">
            {activeTab === 'dados' ? (
              <div className="details-card fade-in">
                <div className="card-header">
                  <h3>Informações Pessoais</h3>
                  <p>Gerencie seus dados de contato e informações de login.</p>
                </div>

                <form onSubmit={handleSave} className="perfil-form">
                  <div className="form-grid">
                    
                    <div className="input-group full-width">
                      <label><FaUser /> Nome Completo</label>
                      <input 
                        type="text" 
                        name="nome"
                        value={formData.nome} 
                        onChange={handleChange} 
                        placeholder="Como você gostaria de ser chamado?"
                      />
                    </div>

                    <div className="input-group">
                      <label><FaEnvelope /> E-mail (Login)</label>
                      <input 
                        type="email" 
                        value={formData.email} 
                        disabled 
                        className="disabled-input"
                        title="Para alterar seu e-mail, entre em contato com o suporte."
                      />
                      <span className="input-hint">O e-mail não pode ser alterado.</span>
                    </div>

                    <div className="input-group">
                      <label><FaPhone /> Telefone / WhatsApp</label>
                      <input 
                        type="tel" 
                        name="telefone"
                        value={formData.telefone} 
                        onChange={handleChange} 
                        placeholder="(DDD) 99999-9999"
                      />
                    </div>

                  </div>

                  <div className="form-actions">
                    <button type="submit" className="save-btn" disabled={saving}>
                      <FaSave /> {saving ? 'Salvando...' : 'Salvar Alterações'}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="details-card fade-in">
                <div className="card-header">
                  <h3>Meus Veículos</h3>
                  <p>Gerencie os carros cadastrados para manutenção.</p>
                </div>
                
                {/* 🔑 RENDERIZAÇÃO CONDICIONAL: Mostra a lista ou o estado vazio */}
                {userVehicles.length > 0 ? (
                  <div className="vehicle-list">
                    {userVehicles.map(vehicle => (
                      <div key={vehicle.id} className="vehicle-item">
                        <div className="vehicle-info">
                          <FaCar className="vehicle-icon" />
                          <div>
                            <h4>{vehicle.brand} {vehicle.model} - {vehicle.year}</h4>
                            <p>Placa: **{vehicle.plate || 'Não Informada'}** | Combustível: **{vehicle.fuelType || 'N/A'}**</p>
                          </div>
                        </div>
                        <button className="edit-vehicle-btn" title="Editar Veículo">...</button>
                    </div>
                  ))}
                  
                  <button className="outline-btn add-vehicle-btn" onClick={() => navigate('/cadastro-veiculo')}>
                    + Cadastrar Novo Veículo
                  </button>
                </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon"><FaCar /></div>
                    <h4>Nenhum veículo cadastrado</h4>
                    <p>Adicione seu primeiro veículo para solicitar orçamentos mais rápido.</p>
                    <button className="outline-btn" onClick={() => navigate('/cadastro-veiculo')}>
                      + Cadastrar Veículo
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PerfilUsuario;