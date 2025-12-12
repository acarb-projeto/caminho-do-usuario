import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaArrowLeft } from "react-icons/fa";
import "./AuthPage.css";
import carroLogo from "../../assets/carro_da_logo.png";
import { useAuth } from "../../contexts/AuthContext";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [telefone, setTelefone] = useState("");
  const [nome, setNome] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { signup, login, resetPassword } = useAuth();
  const navigate = useNavigate();
  const togglePasswordVisibility = () => setShowPassword(!showPassword);

  // Formata o valor do telefone para (00) 00000-0000 enquanto o usuário digita
  const formatPhone = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const friendlyError = (e) => {
    if (!e) return "Ocorreu um erro";
    // Alguns provedores (ex: Firebase) usam `code` com mensagens técnicas.
    if (e.code) {
      // Mapeie erros conhecidos para textos amigáveis
      switch (e.code) {
        case 'auth/wrong-password':
          return 'Senha incorreta. Verifique e tente novamente.';
        case 'auth/user-not-found':
          return 'Usuário não encontrado. Verifique o email.';
        case 'auth/email-already-in-use':
          return 'Este email já está em uso. Faça login ou recupere a senha.';
        case 'auth/invalid-email':
          return 'Email inválido. Verifique o formato.';
        case 'auth/weak-password':
          return 'Senha fraca. Use ao menos 6 caracteres.';
        default:
          return e.message || String(e);
      }
    }
    return e.message || String(e);
  };

  async function handleLogin() {
    setError("");
    setSuccess("");
    try {
      await login(email, senha);
      navigate("/perfil");
    } catch (e) {
      setError(friendlyError(e));
    }
  }

  // src/components/AuthPage/AuthPage.jsx

  async function handleCadastro() {
    if (email !== confirmEmail) {
      setError("Os emails não conferem.");
      setSuccess("");
      return;
    }

    // 🚨 ADICIONE ISTO PARA DEPURAR! 🚨
    console.log("Dados de Cadastro para Envio:");
    console.log("Nome:", nome);
    console.log("Telefone:", telefone);
    console.log("Email:", email);
    // 🚨 FIM DO LOG 🚨

    setError("");
    setSuccess("");
    try {
      // Normalizar telefone para armazenar apenas dígitos (opcional)
      const telefoneLimpo = telefone.replace(/\D/g, '');
      await signup(email, senha, { telefone: telefoneLimpo, nome });
      navigate("/perfil"); // Redirecionar para /perfil (ou /dashboard)
    } catch (e) {
      setError(friendlyError(e));
    }
  }

  async function handleReset() {
    if (!email) {
      setError("Informe seu email para recuperar a senha.");
      setSuccess("");
      return;
    }
    try {
      setError("");
      await resetPassword(email);
      setSuccess("Email de recuperação enviado (verifique sua caixa).");
    } catch (e) {
      setError(friendlyError(e));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (isLogin) handleLogin();
    else handleCadastro();
  }
  const handleToggleTab = (isLoginForm) => {
    setIsLogin(isLoginForm);
    // Limpar campos que podem causar confusão entre Login e Cadastro
    setEmail("");
    setConfirmEmail("");
    setSenha("");
    setNome("");
    setTelefone("");
    setError("");
    setSuccess("");
  };

  return (
    <div className="auth-container">
      <button className="back-button" onClick={() => navigate("/")}>
        <FaArrowLeft /> Voltar
      </button>

      <div className="auth-left">
        <div className="auth-card">
          <div className="car-logo-container">
            <div className="car-logo-placeholder">
              <img src={carroLogo} alt="Carro da Logo" />
            </div>
          </div>

          {error && (
            <div className="auth-message auth-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="auth-message auth-success" role="status">
              {success}
            </div>
          )}

          <div className="auth-tabs">
            {/* Use a nova função de toggle */}
            <button
              className={`tab-btn ${isLogin ? "active" : ""}`}
              onClick={() => handleToggleTab(true)}
            >
              Já tenho conta
            </button>
            <button
              className={`tab-btn ${!isLogin ? "active" : ""}`}
              onClick={() => handleToggleTab(false)}
            >
              Criar conta
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {!isLogin && (
              <div className="input-group">
                <label>NOME</label>
                <input
                  type="text"
                  placeholder="Seu nome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="input-group">
              <label>E-MAIL</label>
              <input
                type="email"
                placeholder="Digite aqui o seu email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {!isLogin && (
              <div className="input-group">
                <label>CONFIRME SEU E-MAIL</label>
                <input
                  type="email"
                  placeholder="Confirme seu email"
                  value={confirmEmail}
                  onChange={(e) => setConfirmEmail(e.target.value)}
                  required
                />
              </div>
            )}

            {!isLogin && (
              <div className="input-group">
                <label>TELEFONE</label>
                <div className="phone-input">
                  <div className="country-code">🇧🇷 +55</div>
                    <input
                      type="tel"
                      placeholder="(00) 00000-0000"
                      value={telefone}
                      onChange={(e) => setTelefone(formatPhone(e.target.value))}
                      required
                      maxLength={15}
                      inputMode="numeric"
                      pattern="\(\d{2}\) \d{4,5}-\d{4}"
                    />
                </div>
              </div>
            )}

            <div className="input-group">
              <label>SENHA</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder={isLogin ? "Digite sua senha" : "Crie uma senha"}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  required
                />
                <span className="eye-icon" onClick={togglePasswordVisibility}>
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
            </div>

            {isLogin && (
              <div className="forgot-password">
                <button
                  type="button"
                  onClick={handleReset}
                  className="link-like"
                >
                  Esqueceu sua senha?
                </button>
              </div>
            )}

            <button type="submit" className="submit-btn">
              {isLogin ? "ENTRAR" : "CRIAR CONTA"}
            </button>
          </form>
        </div>
      </div>

      <div className="auth-right">
        <div className="image-overlay"></div>
      </div>
    </div>
  );
};

export default AuthPage;
