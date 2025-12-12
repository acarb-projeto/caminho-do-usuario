import React, { useState, useEffect } from "react"; // 👈 Adicionado 'useEffect'
import { Link, useNavigate } from "react-router-dom";
import styles from "./Header.module.css";
import logoAcarb from "../../assets/texto_ACARB_sem_fundo.png";
import { useAuth } from "../../contexts/AuthContext";
// 🔑 Importações necessárias do Firebase Firestore
import { db } from "../../firebase"; // Importe a instância 'db'
import { doc, getDoc } from "firebase/firestore";

const Header = () => {
  const [menuAberto, setMenuAberto] = useState(false);
  const [userName, setUserName] = useState("Usuário"); // 👈 NOVO ESTADO para o nome

  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  // Efeito para buscar o NOME do usuário no Firestore
  useEffect(() => {
    if (currentUser) {
      const fetchUserName = async () => {
        try {
          const docRef = doc(db, "users", currentUser.uid);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const { nome } = docSnap.data();

            // 1. Extrai o primeiro nome (se houver nome completo)
            const firstName = nome.split(" ")[0];
            setUserName(firstName);
          } else {
            // Se não encontrar o documento no Firestore
            setUserName(currentUser.email.split("@")[0]);
          }
        } catch (error) {
          console.error("Erro ao buscar nome do usuário:", error);
          setUserName("Usuário");
        }
      };
      fetchUserName();
    } else {
      // Limpa o nome quando o usuário faz logout
      setUserName("Usuário");
    }
  }, [currentUser]); // Executa sempre que o estado de autenticação mudar

  // ... (funções toggleMenu, fecharMenu, handleLogout permanecem as mesmas)

  const toggleMenu = () => {
    setMenuAberto(!menuAberto);
  };

  const fecharMenu = () => {
    setMenuAberto(false);
  };

  async function handleLogout() {
    try {
      await logout();
      fecharMenu();
      navigate("/");
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
      alert("Não foi possível sair: " + error.message);
    }
  }

  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
        {/* Logo apontando para a Home */}
        <Link to="/" className={styles.logoLink} onClick={fecharMenu}>
          <img src={logoAcarb} alt="ACARB Logo" className={styles.logoImage} />
        </Link>

        {/* Botão Hambúrguer */}
        <button
          className={`${styles.menuToggle} ${menuAberto ? styles.active : ""}`}
          onClick={toggleMenu}
          aria-label="Menu de navegação"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Lista de Links de Navegação */}
        <ul className={`${styles.navList} ${menuAberto ? styles.active : ""}`}>
          <li>
            <Link to="/" className={styles.navLink} onClick={fecharMenu}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/sobre" className={styles.navLink} onClick={fecharMenu}>
              Sobre
            </Link>
          </li>
          <li>
            <Link to="/mapa" className={styles.navLink} onClick={fecharMenu}>
              Mapa
            </Link>
          </li>
          <li>
            <Link to="/equipe" className={styles.navLink} onClick={fecharMenu}>
              Equipe
            </Link>
          </li>
          <li>
            <Link to="/contato" className={styles.navLink} onClick={fecharMenu}>
              Contato
            </Link>
          </li>

          {/* 🚦 Lógica de Exibição Condicional 🚦 */}
          {currentUser ? (
            <>
              {/* 1. SE LOGADO: Mostra Link para Perfil e Logout */}
              <li>
                <Link
                  to="/perfil"
                  className={styles.navLink}
                  onClick={fecharMenu}
                >
                  Olá, {userName}{" "}
                </Link>
              </li>
             
              <button
                onClick={handleLogout}
                className={`${styles.loginButton} ${styles.logoutButton}`}
              >
                Sair
              </button>
            </>
          ) : (
            // 2. SE DESLOGADO: Mostra Links para Login e Cadastro
            <>
 
              <Link
                to="/login"
                className={styles.loginButton}
                onClick={fecharMenu}
              >
                Entrar
              </Link>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
};

export default Header;
