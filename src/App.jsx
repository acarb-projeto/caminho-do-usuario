// src/App.jsx
import React from "react";

import { Routes, Route } from "react-router-dom";
import ScrollToTop from "./ScrollToTop";

import RequireAuth from "./components/RequireAuth";

import Header from "./components/Header/Header";
import Hero from "./components/Hero/Hero";
import InfoSection from "./components/InfoSection/InfoSection";
import HowItWorksDriver from "./components/HowItWorksDriver/HowItWorksDriver";
import MainServices from "./components/MainServices/MainServices";
import ServiceAdvantages from "./components/ServiceAdvantages/ServiceAdvantages";
import CoverageMap from "./components/CoverageMap/CoverageMap";
import PartnerCTA from "./components/PartnerCTA/PartnerCTA";
import HowItWorksPartner from "./components/HowItWorksPartner/HowItWorksPartner";
import PricingTable from "./components/PricingTable/PricingTable";
import PartnerAdvantages from "./components/PartnerAdvantages/PartnerAdvantages";

import Footer from "./components/Footer/Footer";
import IA from "./components/IA/IA";
import AuthPage from "./components/AuthPage/AuthPage";
import PerfilMecanico from "./components/PerfilMecanico/PerfilMecanico";
import ResumoServico from "./components/ResumoServico/ResumoServico";
import Pagamento from "./components/Pagamento/Pagamento";
import ServicoAndamento from "./components/ServicoAndamento/ServicoAndamento";
import AvaliarMecanico from "./components/AvaliarMecanico/AvaliarMecanico";
import VehicleForm from "./components/VehicleForm/VehicleForm";
import ListaMecanicos from "./components/ListaMecanicos/ListaMecanicos";
import SucessoAvaliacao from "./components/pages/SucessoAvaliacao/SucessoAvaliacao";
import Sobre from "./components/pages/Sobre";
import Equipe from "./components/pages/Equipe";
import Contato from "./components/pages/Contato";
import PerfilUsuario from "./components/PerfilUsuario/PerfilUsuario";
import CadastroVeiculo from "./components/CadastroVeiculo/CadastroVeiculo";
import AdminMecanico from "./components/adminMecanico/DashboardApp";
import Mapa from "./components/pages/mapa";

const LandingPage = () => {
  return (
    <>
      <Header />
      <Hero />
      <InfoSection />
      <HowItWorksDriver />
      <MainServices />
      <ServiceAdvantages />
      <CoverageMap />
      <PartnerCTA />
      <HowItWorksPartner />
      <PricingTable />
      <PartnerAdvantages />
      <Footer />
    </>
  );
};

function App() {
  return (
    // 3. 👇 MUDANÇA AQUI: Removemos <Router> e <AuthProvider> que envolviam tudo.
    <div className="App">
      <ScrollToTop />
      <Routes>

        {/* Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth */}
        <Route path="/login" element={<AuthPage />} />

        {/* Páginas abertas (sem login obrigatório) */}
        <Route path="/mecanicos" element={<ListaMecanicos />} />
        <Route path="/mecanico/:id" element={<PerfilMecanico />} />
        <Route path="/orcamento-servico" element={<VehicleForm />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/equipe" element={<Equipe />} />
        <Route path="/contato" element={<Contato />} />
        <Route path="/avaliacao-sucesso" element={<SucessoAvaliacao />} />
        <Route path="/admin-mecanico" element={<AdminMecanico />} />
        <Route path="/mapa" element={<Mapa />} />

        {/* Rotas protegidas – exige login */}
        <Route
          path="/perfil"
          element={
            <RequireAuth>
              <PerfilUsuario />
            </RequireAuth>
          }
        />
        <Route
          path="/perfil-mecanico"
          element={
            <RequireAuth>
              <PerfilMecanico />
            </RequireAuth>
          }
        />

        <Route
          path="/resumo-servico/:id"
          element={
            <RequireAuth>
              <ResumoServico />
            </RequireAuth>
          }
        />

        <Route
          path="/pagamento/:id"
          element={
            <RequireAuth>
              <Pagamento />
            </RequireAuth>
          }
        />

        <Route
          path="/servico-andamento/:id"
          element={
            <RequireAuth>
              <ServicoAndamento />
            </RequireAuth>
          }
        />

        <Route
          path="/avaliar-mecanico/:id"
          element={
            <RequireAuth>
              <AvaliarMecanico />
            </RequireAuth>
          }
        />
        <Route
          path="/cadastro-veiculo"
          element={
            <RequireAuth>
              <CadastroVeiculo />
            </RequireAuth>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
