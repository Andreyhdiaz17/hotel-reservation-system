import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
// import { getRoomById, checkRoomAvailability } from '../../services/api';
import { roomsAPI } from '../../services/api';
import BookingForm from '../Reservations/BookingForm';
import LoadingSpinner from '../UI/LoadingSpinner';
import Button from '../UI/Button';
import Card from '../UI/Card';
import { formatCurrency } from '../../utils/formatters';

const RoomDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [availability, setAvailability] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    loadRoom();
  }, [id]);

  const loadRoom = async () => {
    try {
      setLoading(true);
      //const roomData = await getRoomById(id);
      await roomsAPI.getById(id);
      setRoom();
      
      // Verificar disponibilidad para los próximos 30 días
      const today = new Date();
      const futureDate = new Date();
      futureDate.setDate(today.getDate() + 30);
      
      /* const availabilityData = await checkRoomAvailability(
        id, 
        today.toISOString().split('T')[0],
        futureDate.toISOString().split('T')[0]
      );*/
      
      const availabilityData = await roomsAPI.getAvailable(id, today, futureDate);
      setAvailability(availabilityData);
      
      setError('');
    } catch (err) {
      console.error('Error loading room:', err);
      setError('Error al cargar los detalles de la habitación');
    } finally {
      setLoading(false);
    }
  };

  const handleBookingSuccess = () => {
    setShowBookingForm(false);
    navigate('/dashboard?tab=reservations');
  };

  const handleBookNow = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setShowBookingForm(true);
  };

  if (loading) {
    return (
      <div className="room-details-loading">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !room) {
    return (
      <Card className="room-details-error">
        <div className="error-content">
          <h2>Habitación no encontrada</h2>
          <p>{error || 'La habitación que buscas no existe o ha sido eliminada.'}</p>
          <Button onClick={() => navigate('/rooms')}>
            Ver todas las habitaciones
          </Button>
        </div>
      </Card>
    );
  }

  // Preparar imágenes (incluyendo imagen principal y galería)
  const allImages = room.images && room.images.length > 0 
    ? room.images 
    : room.image 
    ? [room.image] 
    : ['/images/room-placeholder.jpg'];

  return (
    <div className="room-details">
      {/* Galería de imágenes */}
      <div className="room-gallery">
        <div className="main-image">
          <img 
            src={allImages[selectedImageIndex]} 
            alt={room.name}
            onError={(e) => {
              e.target.src = '/images/room-placeholder.jpg';
            }}
          />
          {allImages.length > 1 && (
            <div className="image-navigation">
              <button 
                className="nav-button prev"
                onClick={() => setSelectedImageIndex(
                  selectedImageIndex > 0 ? selectedImageIndex - 1 : allImages.length - 1
                )}
              >
                ❮
              </button>
              <button 
                className="nav-button next"
                onClick={() => setSelectedImageIndex(
                  selectedImageIndex < allImages.length - 1 ? selectedImageIndex + 1 : 0
                )}
              >
                ❯
              </button>
            </div>
          )}
        </div>

        {allImages.length > 1 && (
          <div className="image-thumbnails">
            {allImages.map((image, index) => (
              <img
                key={index}
                src={image}
                alt={`${room.name} - ${index + 1}`}
                className={`thumbnail ${index === selectedImageIndex ? 'active' : ''}`}
                onClick={() => setSelectedImageIndex(index)}
                onError={(e) => {
                  e.target.src = '/images/room-placeholder.jpg';
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="room-content">
        {/* Información principal */}
        <div className="room-header">
          <div className="room-title">
            <h1>{room.name}</h1>
            <div className="room-type">{room.type}</div>
          </div>
          
          <div className="room-price">
            <span className="price">{formatCurrency(room.price)}</span>
            <span className="period">por noche</span>
          </div>
        </div>

        {/* Información básica */}
        <div className="room-basic-info">
          <div className="info-item">
            <span className="icon">👥</span>
            <span>Hasta {room.capacity} huéspedes</span>
          </div>
          
          {room.size && (
            <div className="info-item">
              <span className="icon">📐</span>
              <span>{room.size} m²</span>
            </div>
          )}
          
          {room.bedType && (
            <div className="info-item">
              <span className="icon">🛏️</span>
              <span>{room.bedType}</span>
            </div>
          )}

          <div className="info-item">
            <span className="icon">
              {room.available ? '✅' : '❌'}
            </span>
            <span>{room.available ? 'Disponible' : 'No disponible'}</span>
          </div>
        </div>

        {/* Descripción */}
        {room.description && (
          <div className="room-description">
            <h3>Descripción</h3>
            <p>{room.description}</p>
          </div>
        )}

        {/* Servicios y comodidades */}
        {room.amenities && room.amenities.length > 0 && (
          <div className="room-amenities">
            <h3>Servicios incluidos</h3>
            <div className="amenities-grid">
              {room.amenities.map((amenity, index) => (
                <div key={index} className="amenity-item">
                  <span className="amenity-icon">✓</span>
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Disponibilidad */}
        {availability && (
          <div className="room-availability">
            <h3>Disponibilidad</h3>
            <div className="availability-info">
              {availability.available ? (
                <div className="available">
                  <span className="status-icon">✅</span>
                  <span>Disponible para las fechas seleccionadas</span>
                </div>
              ) : (
                <div className="not-available">
                  <span className="status-icon">❌</span>
                  <span>No disponible para algunas fechas</span>
                  {availability.blockedDates && (
                    <div className="blocked-dates">
                      <p>Fechas no disponibles:</p>
                      <ul>
                        {availability.blockedDates.slice(0, 5).map((date, index) => (
                          <li key={index}>{new Date(date).toLocaleDateString()}</li>
                        ))}
                        {availability.blockedDates.length > 5 && (
                          <li>... y {availability.blockedDates.length - 5} más</li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Políticas */}
        <div className="room-policies">
          <h3>Políticas de la habitación</h3>
          <div className="policies-grid">
            <div className="policy-item">
              <strong>Check-in:</strong> A partir de las 15:00
            </div>
            <div className="policy-item">
              <strong>Check-out:</strong> Hasta las 11:00
            </div>
            <div className="policy-item">
              <strong>Cancelación:</strong> Gratuita hasta 24h antes
            </div>
            <div className="policy-item">
              <strong>Mascotas:</strong> No permitidas
            </div>
            <div className="policy-item">
              <strong>Fumar:</strong> Habitación para no fumadores
            </div>
          </div>
        </div>

        {/* Botones de acción */}
        <div className="room-actions">
          <Button 
            variant="secondary" 
            onClick={() => navigate('/rooms')}
          >
            Volver a habitaciones
          </Button>
          
          {room.available && (
            <Button 
              onClick={handleBookNow}
              size="large"
              disabled={showBookingForm}
            >
              {isAuthenticated ? 'Reservar ahora' : 'Iniciar sesión para reservar'}
            </Button>
          )}
        </div>
      </div>

      {/* Formulario de reserva */}
      {showBookingForm && (
        <div className="booking-modal">
          <div className="modal-overlay" onClick={() => setShowBookingForm(false)} />
          <div className="modal-content">
            <BookingForm
              room={room}
              onBookingSuccess={handleBookingSuccess}
              onCancel={() => setShowBookingForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomDetails;