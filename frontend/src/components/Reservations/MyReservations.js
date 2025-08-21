import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
// import { getUserReservations } from '../../services/api';
import { reservationsAPI } from '../../services/api';
import ReservationCard from './ReservationCard';
import LoadingSpinner from '../UI/LoadingSpinner';
import Card from '../UI/Card';

const MyReservations = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, upcoming, past, cancelled

  useEffect(() => {
    loadReservations();
  }, [user.id]);

  const loadReservations = async () => {
    try {
      setLoading(true);
      // const data = await getUserReservations(user.id);
      const res = await reservationsAPI.getMyReservations(user);
      const data = res.data;
      setReservations(data);
      setError('');
    } catch (err) {
      console.error('Error loading reservations:', err);
      setError('Error al cargar las reservas');
    } finally {
      setLoading(false);
    }
  };

  const handleReservationUpdate = () => {
    loadReservations();
  };

  const filterReservations = () => {
    const now = new Date();
    
    return reservations.filter(reservation => {
      switch (filter) {
        case 'upcoming':
          return new Date(reservation.checkIn) >= now && 
                 (reservation.status === 'confirmed' || reservation.status === 'pending');
        
        case 'past':
          return new Date(reservation.checkOut) < now || 
                 reservation.status === 'completed';
        
        case 'cancelled':
          return reservation.status === 'cancelled';
        
        default:
          return true;
      }
    });
  };

  const getReservationStats = () => {
    const now = new Date();
    
    return {
      total: reservations.length,
      upcoming: reservations.filter(r => 
        new Date(r.checkIn) >= now && 
        (r.status === 'confirmed' || r.status === 'pending')
      ).length,
      past: reservations.filter(r => 
        new Date(r.checkOut) < now || r.status === 'completed'
      ).length,
      cancelled: reservations.filter(r => r.status === 'cancelled').length
    };
  };

  if (loading) {
    return (
      <div className="my-reservations-loading">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="my-reservations-error">
        <div className="error-message">
          <h3>Error</h3>
          <p>{error}</p>
          <button onClick={loadReservations} className="retry-button">
            Intentar de nuevo
          </button>
        </div>
      </Card>
    );
  }

  const filteredReservations = filterReservations();
  const stats = getReservationStats();

  return (
    <div className="my-reservations">
      <div className="my-reservations-header">
        <h2>Mis Reservas</h2>
        <p>Administra todas tus reservas de habitaciones</p>
      </div>

      {/* Estadísticas */}
      <div className="reservation-stats">
        <div className="stat-item">
          <span className="stat-number">{stats.total}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{stats.upcoming}</span>
          <span className="stat-label">Próximas</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{stats.past}</span>
          <span className="stat-label">Pasadas</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{stats.cancelled}</span>
          <span className="stat-label">Canceladas</span>
        </div>
      </div>

      {/* Filtros */}
      <div className="reservation-filters">
        <button 
          className={`filter-button ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Todas ({stats.total})
        </button>
        <button 
          className={`filter-button ${filter === 'upcoming' ? 'active' : ''}`}
          onClick={() => setFilter('upcoming')}
        >
          Próximas ({stats.upcoming})
        </button>
        <button 
          className={`filter-button ${filter === 'past' ? 'active' : ''}`}
          onClick={() => setFilter('past')}
        >
          Pasadas ({stats.past})
        </button>
        <button 
          className={`filter-button ${filter === 'cancelled' ? 'active' : ''}`}
          onClick={() => setFilter('cancelled')}
        >
          Canceladas ({stats.cancelled})
        </button>
      </div>

      {/* Lista de reservas */}
      <div className="reservations-list">
        {filteredReservations.length === 0 ? (
          <Card className="no-reservations">
            <div className="no-reservations-content">
              <h3>
                {filter === 'all' ? 'No tienes reservas aún' : 
                 filter === 'upcoming' ? 'No tienes reservas próximas' :
                 filter === 'past' ? 'No tienes reservas pasadas' :
                 'No tienes reservas canceladas'}
              </h3>
              <p>
                {filter === 'all' ? 
                  'Cuando hagas una reserva, aparecerá aquí.' :
                  'Las reservas aparecerán aquí según el filtro seleccionado.'
                }
              </p>
              {filter === 'all' && (
                <button 
                  onClick={() => window.location.href = '/rooms'} 
                  className="browse-rooms-button"
                >
                  Explorar Habitaciones
                </button>
              )}
            </div>
          </Card>
        ) : (
          <div className="reservations-grid">
            {filteredReservations
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .map(reservation => (
                <ReservationCard
                  key={reservation.id}
                  reservation={reservation}
                  onUpdate={handleReservationUpdate}
                  isAdmin={false}
                />
              ))
            }
          </div>
        )}
      </div>

      {/* Información útil */}
      {filteredReservations.length > 0 && (
        <div className="reservations-info">
          <Card className="info-card">
            <h4>Información importante</h4>
            <ul>
              <li>Puedes cancelar reservas pendientes o confirmadas</li>
              <li>Las cancelaciones deben hacerse al menos 24 horas antes del check-in</li>
              <li>Recibirás confirmación por email de cualquier cambio en tu reserva</li>
              <li>Para modificar una reserva, contacta con atención al cliente</li>
            </ul>
          </Card>
        </div>
      )}
    </div>
  );
};

export default MyReservations;