import React from 'react';
import Header from "../Header/Header";
import Footer from "../Footer/Footer";

export default function Mapa() {
  return (
    <div className="page-container">
      <Header />

      <style>{`
        .page-container {
          min-height: 100vh;
          background-color: #f9fafb;
          font-family: 'Inter', sans-serif, Arial;
        }

        .user-map-page {
          min-height: 100vh;
          background-color: #0f1724;
          color: white;
          display: flex;
          flex-direction: column;
        }

        .hero-section {
          padding: 1.5rem;
          text-align: center;
        }

        .hero-title {
          font-size: 1.875rem;
          font-weight: 700;
        }

        .hero-subtitle {
          color: #9aa4b2;
          font-size: 0.875rem;
        }

        .map-wrapper {
          display: flex;
          justify-content: center;
          padding: 1rem;
        }

        .map-container {
          background-color: #0f141a;
          position: relative;
          width: 100%;
          height: 350px;
          max-width: 900px;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #1c2435;
        }

        /* MAPA IGUAL O DA IMAGEM — QUARTEIRÕES */
        .map-bg {
          position: absolute;
          inset: 0;
          background-image:
            repeating-linear-gradient(
              30deg,
              #0f141a 0 40px,
              #111820 40px 80px
            ),
            repeating-linear-gradient(
              -45deg,
              #1a232d 0 35px,
              #151d26 35px 70px
            );
          opacity: 0.85;
        }

        /* Rios / água */
        .water {
          position: absolute;
          background: #25333f;
          opacity: 0.9;
          filter: brightness(0.8);
          border-radius: 30px;
        }

        .water.w1 { top: 15%; left: -5%; width: 40%; height: 25%; transform: rotate(10deg); }
        .water.w2 { top: 60%; right: -10%; width: 50%; height: 30%; transform: rotate(-20deg); }

        /* ÍCONES */
        .pin {
          position: absolute;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          color: white;
          font-size: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }

        .food { background: #f8b302; }
        .hospital { background: #ef4444; }
        .user-pin { background: #4fa3ff; }

        /* POSICIONAMENTO */
        .p1 { top: 25%; left: 70%; }
        .p2 { top: 50%; left: 78%; }
        .p3 { top: 30%; left: 25%; }
        .p4 { top: 70%; left: 20%; }

        /* ROTA */
        .route-line {
          position: absolute;
          width: 4px;
          height: 4px;
          background: transparent;
          border-radius: 999px;
          box-shadow:
            0 0 8px #6f44ff,
            0 0 3px #6f44ff;
        }

        /* Usando pequenos pontos para simular a curva */
        .r1 { top: 55%; left: 25%; }
        .r2 { top: 52%; left: 32%; }
        .r3 { top: 48%; left: 40%; }
        .r4 { top: 47%; left: 48%; }
        .r5 { top: 50%; left: 58%; }
        .r6 { top: 53%; left: 67%; }
        .r7 { top: 50%; left: 76%; }

        /* CARRO */
        .car {
          position: absolute;
          width: 32px;
          height: 20px;
          background: white;
          border-radius: 4px;
          top: 48%;
          left: 42%;
          transform: rotate(-10deg);
        }

        .battery-box {
          position: absolute;
          top: 43%;
          left: 41%;
          transform: translate(-50%);
          background: #6f44ff;
          padding: 4px 8px;
          border-radius: 5px;
          font-size: 10px;
          font-weight: bold;
        }

        /* BALÕES info */
        .bubble {
          position: absolute;
          background: white;
          color: black;
          font-size: 12px;
          padding: 6px 12px;
          border-radius: 10px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .bubble-start { top: 20%; left: 18%; }
        .bubble-end { top: 58%; left: 70%; }

        .bubble-title {
          font-weight: bold;
          font-size: 11px;
        }

        .bubble-sub {
          color: #7a7a7a;
          font-size: 10px;
        }

      `}</style>

      <div className="user-map-page">
        <section className="hero-section">
          <h2 className="hero-title">Mapa de Oficinas Próximas</h2>
          <p className="hero-subtitle">
            Encontre facilmente oficinas e pontos de atendimento parceiros da ACARB perto da sua localização.
          </p>
        </section>

        <div className="map-wrapper">
          <div className="map-container">
            <div className="map-bg"></div>

            <div className="water w1"></div>
            <div className="water w2"></div>

            <div className="pin food p1">🍽️</div>
            <div className="pin hospital p2">H</div>
            <div className="pin food p3">🍽️</div>
            <div className="pin hospital p4">H</div>

            <div className="route-line r1"></div>
            <div className="route-line r2"></div>
            <div className="route-line r3"></div>
            <div className="route-line r4"></div>
            <div className="route-line r5"></div>
            <div className="route-line r6"></div>
            <div className="route-line r7"></div>

            <div className="car"></div>
            <div className="battery-box">48%</div>

            <div className="bubble bubble-start">
              <span className="bubble-title">Starting Point</span>
              <span className="bubble-sub">Stack Tower</span>
            </div>

            <div className="bubble bubble-end">
              <span className="bubble-title">Destination</span>
              <span className="bubble-sub">Wayne Manor</span>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
}
