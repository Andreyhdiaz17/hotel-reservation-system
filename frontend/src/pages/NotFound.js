import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/UI/Button';
import Card from '../components/UI/Card';

const NotFound = () => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleGoToRooms = () => {
    navigate('/rooms');
  };

  return (
    <div className="not-found-page">
      <div className="container">
        <div className="not-found-content">
          <Card className="not-found-card">
            <div className="not-found-illustration">
              <div className="error-code">404</div>
              <div className="error-icon">🏨</div>
            </div>

            <div className="not-found-text">
              <h1>¡Oops! Página no encontrada</h1>
              <p>
                La página que estás buscando no existe o ha sido movida. 
                Es posible que el enlace esté roto o que hayas escrito mal la dirección.
              </p>
            </div>

            <div className="not-found-actions">
              <Button 
                onClick={handleGoHome}
                size="large"
              >
                Ir al inicio
              </Button>
              
              <Button 
                onClick={handleGoToRooms}
                variant="secondary"
                size="large"
              >
                Ver habitaciones
              </Button>
              
              <Button 
                onClick={handleGoBack}
                variant="text"
                size="large"
              >
                Volver atrás
              </Button>
            </div>

            {/* Enlaces útiles */}
            <div className="helpful-links">
              <h3>Enlaces útiles</h3>
              <div className="links-grid">
                <button 
                  onClick={() => navigate('/')}
                  className="link-item"
                >
                  <span className="link-icon">🏠</span>
                  <div className="link-content">
                    <h4>Inicio</h4>
                    <p>Volver a la página principal</p>
                  </div>
                </button>

                <button 
                  onClick={() => navigate('/rooms')}
                  className="link-item"
                >
                  <span className="link-icon">🏨</span>
                  <div className="link-content">
                    <h4>Habitaciones</h4>
                    <p>Explorar todas las habitaciones</p>
                  </div>
                </button>

                <button 
                  onClick={() => navigate('/login')}
                  className="link-item"
                >
                  <span className="link-icon">👤</span>
                  <div className="link-content">
                    <h4>Iniciar sesión</h4>
                    <p>Acceder a tu cuenta</p>
                  </div>
                </button>

                <button 
                  onClick={() => navigate('/dashboard')}
                  className="link-item"
                >
                  <span className="link-icon">📊</span>
                  <div className="link-content">
                    <h4>Dashboard</h4>
                    <p>Ver tus reservas y perfil</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Información de contacto */}
            <div className="contact-info">
              <h3>¿Necesitas ayuda?</h3>
              <p>
                Si crees que esto es un error o necesitas asistencia, 
                no dudes en contactarnos:
              </p>
              <div className="contact-methods">
                <div className="contact-item">
                  <span className="contact-icon">📞</span>
                  <span>+1 (555) 123-4567</span>
                </div>
                <div className="contact-item">
                  <span className="contact-icon">✉️</span>
                  <span>soporte@hotel.com</span>
                </div>
                <div className="contact-item">
                  <span className="contact-icon">💬</span>
                  <span>Chat en vivo 24/7</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Estilo adicional para la página 404 */}
      <style jsx>{`
        .not-found-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 2rem 0;
        }

        .not-found-content {
          width: 100%;
          max-width: 600px;
        }

        .not-found-card {
          text-align: center;
          padding: 3rem 2rem;
        }

        .not-found-illustration {
          margin-bottom: 2rem;
        }

        .error-code {
          font-size: 6rem;
          font-weight: bold;
          color: #667eea;
          line-height: 1;
          margin-bottom: 1rem;
        }

        .error-icon {
          font-size: 4rem;
          opacity: 0.7;
        }

        .not-found-text {
          margin-bottom: 3rem;
        }

        .not-found-text h1 {
          font-size: 2rem;
          margin-bottom: 1rem;
          color: #333;
        }

        .not-found-text p {
          font-size: 1.1rem;
          color: #666;
          line-height: 1.6;
          max-width: 500px;
          margin: 0 auto;
        }

        .not-found-actions {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: 3rem;
        }

        .helpful-links,
        .contact-info {
          margin-top: 3rem;
          padding-top: 2rem;
          border-top: 1px solid #eee;
        }

        .helpful-links h3,
        .contact-info h3 {
          margin-bottom: 1.5rem;
          color: #333;
        }

        .links-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .link-item {
          display: flex;
          align-items: center;
          padding: 1rem;
          border: 1px solid #eee;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: left;
        }

        .link-item:hover {
          border-color: #667eea;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.1);
        }

        .link-icon {
          font-size: 1.5rem;
          margin-right: 1rem;
        }

        .link-content h4 {
          margin: 0 0 0.25rem 0;
          color: #333;
        }

        .link-content p {
          margin: 0;
          font-size: 0.9rem;
          color: #666;
        }

        .contact-methods {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          align-items: center;
        }

        .contact-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1rem;
        }

        .contact-icon {
          font-size: 1.2rem;
        }

        @media (max-width: 768px) {
          .not-found-card {
            padding: 2rem 1rem;
          }

          .error-code {
            font-size: 4rem;
          }

          .not-found-text h1 {
            font-size: 1.5rem;
          }

          .not-found-actions {
            flex-direction: column;
            align-items: center;
          }

          .links-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default NotFound;