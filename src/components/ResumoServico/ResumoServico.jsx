import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, CheckCircle, ArrowLeft, MapPin, Clock, DollarSign, Wrench, ShieldCheck } from 'lucide-react';
import './ResumoServico.css';
import Header from '../Header/Header';
import Footer from '../Footer/Footer';
import { mecanicosData } from '../../data/mecanicosData';

const ResumoServico = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [servico, setServico] = useState(null);

  useEffect(() => {
    const mecanicoEncontrado = mecanicosData.find(m => m.id === Number(id));

    if (mecanicoEncontrado) {
      setServico({
        mecanico: mecanicoEncontrado,
        detalhes: {
          servicoSolicitado: "Orçamento / Diagnóstico Geral",
          local: mecanicoEncontrado.endereco || "Endereço não informado",
          distancia: mecanicoEncontrado.distancia ? `${mecanicoEncontrado.distancia} km de distância` : "Calculando...",
          precoEstimado: mecanicoEncontrado.preco || "A combinar",
          tempoChegada: "Agendamento Disponível" 
        }
      });
    } else {
      navigate('/mecanicos');
    }
  }, [id, navigate]);

  const handleConfirmar = () => {
    if (servico && servico.mecanico) {
      navigate(`/pagamento/${servico.mecanico.id}`);
    }
  };

  const renderStars = (nota) => (
    <div className="estrelas-wrapper">
      <Star size={16} className="estrela-icon-fill" fill="#fbbf24" />
      <span className="nota-valor">{nota}</span>
      <span className="nota-total">(120 avaliações)</span>
    </div>
  );

  if (!servico) return <div className="loading-state"><div className="spinner"></div></div>;

  return (
    <div className="resumo-page-wrapper">
      <Header />
      
      <main className="resumo-content">
        <div className="resumo-background-shape"></div>
        
        <div className="container-limitado">
          <button onClick={() => navigate(-1)} className="btn-voltar-top">
             <ArrowLeft size={20} /> Voltar
          </button>

          <div className="cards-grid">
            {/* CARD 1: Perfil do Profissional */}
            <div className="card-mecanico">
              <div className="mecanico-header-bg"></div>
              <div className="mecanico-avatar-container">
                <img 
                  src={servico.mecanico.foto} 
                  alt={servico.mecanico.nome}
                  className="mecanico-img"
                />
                {servico.mecanico.verificado && (
                  <div className="selo-verificado" title="Profissional Verificado">
                    <CheckCircle size={14} />
                  </div>
                )}
              </div>
              
              <div className="mecanico-dados">
                <h2 className="mecanico-nome">{servico.mecanico.nome}</h2>
                <p className="mecanico-especialidade">{servico.mecanico.especialidade}</p>
                {renderStars(servico.mecanico.avaliacao)}
                
                <div className="tags-container">
                    <span className="tag-badge">Mecânica Geral</span>
                    <span className="tag-badge">Elétrica</span>
                </div>
              </div>
            </div>

            {/* CARD 2: Detalhes do Serviço */}
            <div className="card-detalhes">
              <div className="detalhes-header">
                <h3>Resumo do Pedido</h3>
                <span className="status-badge">Pendente</span>
              </div>

              <div className="lista-infos">
                <div className="info-row">
                  <div className="icon-box"><Wrench size={18} /></div>
                  <div className="info-text">
                    <span className="info-label">Serviço</span>
                    <span className="info-value">{servico.detalhes.servicoSolicitado}</span>
                  </div>
                </div>

                <div className="info-row">
                  <div className="icon-box"><MapPin size={18} /></div>
                  <div className="info-text">
                    <span className="info-label">Localização</span>
                    <span className="info-value">{servico.detalhes.local}</span>
                    <span className="info-sub">{servico.detalhes.distancia}</span>
                  </div>
                </div>

                <div className="info-row">
                  <div className="icon-box"><Clock size={18} /></div>
                  <div className="info-text">
                    <span className="info-label">Disponibilidade</span>
                    <span className="info-value">{servico.detalhes.tempoChegada}</span>
                  </div>
                </div>

                <div className="divider"></div>

                <div className="info-row destaque-preco">
                  <div className="icon-box green"><DollarSign size={18} /></div>
                  <div className="info-text">
                    <span className="info-label">Valor Estimado</span>
                    <span className="info-value big-price">{servico.detalhes.precoEstimado}</span>
                  </div>
                </div>
              </div>

              <div className="action-area">
                <button className="btn-primary-large" onClick={handleConfirmar}>
                  Confirmar e Agendar
                </button>
                <div className="garantia-msg">
                  <ShieldCheck size={14} /> Pagamento seguro e garantia de serviço
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ResumoServico;