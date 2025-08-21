import React, { useState, useEffect } from 'react';
import { useSearchParams, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import MyReservations from '../components/Reservations/MyReservations';
import AdminReservations from '../components/Reservations/AdminReservations';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import Input from '../components/UI/Input';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { authAPI } from '../services/api';   // 👈 cambio aquí
import { formatCurrency } from '../utils/formatters';

const Dashboard = () => {
  const { user, isAuthenticated, updateUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [userStats, setUserStats] = useState(null);
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');

  // Redirigir si no está autenticado
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  useEffect(() => {
    // Obtener tab de la URL
    const tab = searchParams.get('tab') || 'overview';
    setActiveTab(tab);
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || ''
      });
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'overview') {
      loadUserStats();
    }
  }, [activeTab]);

  const loadUserStats = async () => {
    try {
      setLoading(true);
      const { data } = await authAPI.getStats(user.id);   // 👈 cambio aquí
      setUserStats(data);
    } catch (error) {
      console.error('Error loading user stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMessage('');

    try {
      const { data: updatedUser } = await authAPI.updateProfile(user.id, profileData);  // 👈 cambio aquí
      updateUser(updatedUser);
      setProfileMessage('Perfil actualizado correctamente');
    } catch (error) {
      setProfileMessage('Error al actualizar el perfil');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const renderOverview = () => (
    <div className="dashboard-overview">
      <div className="overview-header">
        <h2>¡Bienvenido de nuevo, {user.name}!</h2>
        <p>Aquí tienes un resumen de tu actividad</p>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : userStats ? (
        <>
          {/* Estadísticas principales */}
          <div className="stats-grid">
            <Card className="stat-card">
              <div className="stat-icon">🏨</div>
              <div className="stat-content">
                <h3>{userStats.totalReservations}</h3>
                <p>Reservas totales</p>
              </div>
            </Card>

            <Card className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <h3>{userStats.completedReservations}</h3>
                <p>Estadías completadas</p>
              </div>
            </Card>

            <Card className="stat-card">
              <div className="stat-icon">📅</div>
              <div className="stat-content">
                <h3>{userStats.upcomingReservations}</h3>
                <p>Próximas reservas</p>
              </div>
            </Card>

            <Card className="stat-card">
              <div className="stat-icon">💰</div>
              <div className="stat-content">
                <h3>{formatCurrency(userStats.totalSpent)}</h3>
                <p>Total gastado</p>
              </div>
            </Card>
          </div>

          {/* Próximas reservas */}
          {userStats.nextReservations && userStats.nextReservations.length > 0 && (
            <Card className="upcoming-reservations">
              <h3>Próximas reservas</h3>
              <div className="reservations-preview">
                {userStats.nextReservations.map(reservation => (
                  <div key={reservation.id} className="reservation-item">
                    <div className="reservation-info">
                      <h4>{reservation.room?.name}</h4>
                      <p>
                        {new Date(reservation.checkIn).toLocaleDateString()} - {' '}
                        {new Date(reservation.checkOut).toLocaleDateString()}
                      </p>
                      <span className={`status ${reservation.status}`}>
                        {reservation.status === 'confirmed' ? 'Confirmada' : 'Pendiente'}
                      </span>
                    </div>
                    <div className="reservation-actions">
                      <Button 
                        size="small" 
                        onClick={() => handleTabChange('reservations')}
                      >
                        Ver detalles
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Acciones rápidas */}
          <Card className="quick-actions">
            <h3>Acciones rápidas</h3>
            <div className="actions-grid">
              <Button onClick={() => window.location.href = '/rooms'}>
                Nueva reserva
              </Button>
              <Button 
                variant="secondary" 
                onClick={() => handleTabChange('reservations')}
              >
                Ver todas mis reservas
              </Button>
              <Button 
                variant="secondary" 
                onClick={() => handleTabChange('profile')}
              >
                Editar perfil
              </Button>
              {user.role === 'admin' && (
                <Button 
                  variant="primary" 
                  onClick={() => handleTabChange('admin')}
                >
                  Panel de administración
                </Button>
              )}
            </div>
          </Card>
        </>
      ) : (
        <Card>
          <p>No se pudieron cargar las estadísticas</p>
          <Button onClick={loadUserStats}>Intentar de nuevo</Button>
        </Card>
      )}
    </div>
  );

  const renderProfile = () => (
    <div className="dashboard-profile">
      <Card>
        <h2>Mi Perfil</h2>
        <p>Actualiza tu información personal</p>

        <form onSubmit={handleProfileSubmit} className="profile-form">
          <div className="form-row">
            <div className="form-group">
              <label>Nombre completo</label>
              <Input
                name="name"
                value={profileData.name}
                onChange={handleProfileChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <Input
                type="email"
                name="email"
                value={profileData.email}
                onChange={handleProfileChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Teléfono</label>
              <Input
                type="tel"
                name="phone"
                value={profileData.phone}
                onChange={handleProfileChange}
              />
            </div>

            <div className="form-group">
              <label>Dirección</label>
              <Input
                name="address"
                value={profileData.address}
                onChange={handleProfileChange}
              />
            </div>
          </div>

          {profileMessage && (
            <div className={`profile-message ${profileMessage.includes('Error') ? 'error' : 'success'}`}>
              {profileMessage}
            </div>
          )}

          <div className="form-actions">
            <Button type="submit" loading={profileLoading}>
              {profileLoading ? 'Guardando...' : 'Guardar cambios'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Información de la cuenta */}
      <Card className="account-info">
        <h3>Información de la cuenta</h3>
        <div className="account-details">
          <div className="detail-item">
            <span className="label">Usuario desde:</span>
            <span className="value">
              {new Date(user.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div className="detail-item">
            <span className="label">Tipo de cuenta:</span>
            <span className="value">
              {user.role === 'admin' ? 'Administrador' : 'Usuario'}
            </span>
          </div>
          <div className="detail-item">
            <span className="label">Estado:</span>
            <span className="value status-active">Activa</span>
          </div>
        </div>
      </Card>
    </div>
  );

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-layout">
          {/* Sidebar de navegación */}
          <aside className="dashboard-sidebar">
            <nav className="dashboard-nav">
              <button
                className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => handleTabChange('overview')}
              >
                <span className="nav-icon">📊</span>
                Resumen
              </button>

              <button
                className={`nav-item ${activeTab === 'reservations' ? 'active' : ''}`}
                onClick={() => handleTabChange('reservations')}
              >
                <span className="nav-icon">🏨</span>
                Mis Reservas
              </button>

              <button
                className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => handleTabChange('profile')}
              >
                <span className="nav-icon">👤</span>
                Mi Perfil
              </button>

              {user.role === 'admin' && (
                <button
                  className={`nav-item ${activeTab === 'admin' ? 'active' : ''}`}
                  onClick={() => handleTabChange('admin')}
                >
                  <span className="nav-icon">⚙️</span>
                  Administración
                </button>
              )}
            </nav>
          </aside>

          {/* Contenido principal */}
          <main className="dashboard-main">
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'reservations' && <MyReservations />}
            {activeTab === 'profile' && renderProfile()}
            {activeTab === 'admin' && user.role === 'admin' && <AdminReservations />}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
