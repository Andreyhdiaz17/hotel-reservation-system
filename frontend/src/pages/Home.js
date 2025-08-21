import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// 🔹 Importamos desde los objetos correctos
import { roomsAPI, reservationsAPI } from '../services/api';

import RoomCard from '../components/Rooms/RoomCard';
import RoomSearch from '../components/Rooms/RoomSearch';
import Button from '../components/UI/Button';
import Card from '../components/UI/Card';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { formatCurrency } from '../utils/formatters';

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [featuredRooms, setFeaturedRooms] = useState([]);
  const [recentReservations, setRecentReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      setLoading(true);

      // 🔹 Usamos roomsAPI en lugar de getFeaturedRooms
      const rooms = await roomsAPI.getFeatured(6); 
      setFeaturedRooms(rooms);

      // Si el usuario está autenticado, cargar sus reservas recientes
      if (isAuthenticated && user) {
        try {
          // 🔹 Usamos reservationsAPI en lugar de getRecentReservations
          const reservations = await reservationsAPI.getRecent(user.id, 3);
          setRecentReservations(reservations);
        } catch (err) {
          console.log('No recent reservations found');
        }
      }
    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (searchParams) => {
    const queryParams = new URLSearchParams();

    if (searchParams.checkIn) queryParams.append('checkIn', searchParams.checkIn);
    if (searchParams.checkOut) queryParams.append('checkOut', searchParams.checkOut);
    if (searchParams.guests) queryParams.append('guests', searchParams.guests);
    if (searchParams.roomType) queryParams.append('type', searchParams.roomType);

    navigate(`/rooms?${queryParams.toString()}`);
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h1>Encuentra tu habitación perfecta</h1>
            <p>
              Descubre comodidad y elegancia en cada estancia. 
              Reserva fácilmente y disfruta de una experiencia inolvidable.
            </p>
          </div>
          <div className="hero-search">
            <RoomSearch 
              onSearch={handleSearch}
              showAdvanced={false}
              placeholder="¿Cuándo quieres viajar?"
            />
          </div>
        </div>

        <div className="hero-image">
          <img 
            src="/images/hero-hotel.jpg" 
            alt="Hotel elegante"
            onError={(e) => { e.target.src = '/images/hotel-placeholder.jpg'; }}
          />
        </div>
      </section>

      {/* Habitaciones destacadas */}
      <section className="featured-rooms-section">
        <div className="container">
          <div className="section-header">
            <h2>Habitaciones destacadas</h2>
            <p>Nuestras habitaciones más populares y mejor valoradas</p>
          </div>

          {loading ? (
            <div className="loading-container">
              <LoadingSpinner />
            </div>
          ) : (
            <>
              <div className="rooms-grid">
                {featuredRooms.map(room => (
                  <RoomCard 
                    key={room.id} 
                    room={room}
                    showFeatured={true}
                  />
                ))}
              </div>

              <div className="section-footer">
                <Button 
                  onClick={() => navigate('/rooms')}
                  variant="secondary"
                  size="large"
                >
                  Ver todas las habitaciones
                </Button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Panel de usuario autenticado */}
      {isAuthenticated && user && (
        <section className="user-dashboard-preview">
          <div className="container">
            <div className="dashboard-header">
              <h2>Bienvenido de nuevo, {user.name}</h2>
              <Button onClick={() => navigate('/dashboard')}>
                Ver dashboard completo
              </Button>
            </div>

            {recentReservations.length > 0 && (
              <div className="recent-reservations">
                <h3>Tus reservas recientes</h3>
                <div className="reservations-preview">
                  {recentReservations.map(reservation => (
                    <Card key={reservation.id} className="reservation-preview">
                      <div className="reservation-info">
                        <h4>{reservation.room?.name}</h4>
                        <p>
                          {new Date(reservation.checkIn).toLocaleDateString()} - {' '}
                          {new Date(reservation.checkOut).toLocaleDateString()}
                        </p>
                        <span className={`status-badge status-${reservation.status}`}>
                          {reservation.status === 'confirmed' ? 'Confirmada' :
                           reservation.status === 'pending' ? 'Pendiente' :
                           reservation.status === 'completed' ? 'Completada' :
                           'Cancelada'}
                        </span>
                      </div>
                      <div className="reservation-price">
                        {formatCurrency(reservation.totalPrice)}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
