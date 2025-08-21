import React, { useState } from 'react';
import Card from '../UI/Card';
import Button from '../UI/Button';
import { formatCurrency, formatDate } from '../../utils/formatters';
// import { cancelReservation, updateReservationStatus } from '../../services/api';
import { reservationsAPI } from '../../services/api';

const ReservationCard = ({ reservation, onUpdate, isAdmin = false }) => {
  const [loading, setLoading] = useState(false);

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { class: 'status-pending', text: 'Pendiente' },
      confirmed: { class: 'status-confirmed', text: 'Confirmada' },
      cancelled: { class: 'status-cancelled', text: 'Cancelada' },
      completed: { class: 'status-completed', text: 'Completada' }
    };

    const config = statusConfig[status] || statusConfig.pending;
    return <span className={`status-badge ${config.class}`}>{config.text}</span>;
  };

  const handleCancelReservation = async () => {
    if (!window.confirm('¿Estás seguro de que deseas cancelar esta reserva?')) {
      return;
    }

    setLoading(true);
    try {
      // await cancelReservation(reservation.id);
      await reservationsAPI.cancel(reservation.id);
      onUpdate && onUpdate();
    } catch (error) {
      console.error('Error al cancelar reserva:', error);
      alert('Error al cancelar la reserva');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setLoading(true);
    try {
      //await updateReservationStatus(reservation.id, newStatus);
      await reservationsAPI.updateStatus(reservation.id, newStatus);
      onUpdate && onUpdate();
    } catch (error) {
      console.error('Error al actualizar estado:', error);
      alert('Error al actualizar el estado de la reserva');
    } finally {
      setLoading(false);
    }
  };

  const canCancel = () => {
    return reservation.status === 'pending' || reservation.status === 'confirmed';
  };

  const getDaysUntilCheckIn = () => {
    const today = new Date();
    const checkIn = new Date(reservation.checkIn);
    const timeDiff = checkIn - today;
    return Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
  };

  const calculateNights = () => {
    const checkIn = new Date(reservation.checkIn);
    const checkOut = new Date(reservation.checkOut);
    const timeDiff = checkOut - checkIn;
    return Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
  };

  return (
    <Card className="reservation-card">
      <div className="reservation-header">
        <div className="reservation-info">
          <h3>{reservation.room?.name || 'Habitación no disponible'}</h3>
          <div className="reservation-id">
            Reserva #{reservation.id.slice(-8).toUpperCase()}
          </div>
        </div>
        <div className="reservation-status">
          {getStatusBadge(reservation.status)}
        </div>
      </div>

      {reservation.room?.image && (
        <div className="reservation-image">
          <img 
            src={reservation.room.image} 
            alt={reservation.room.name}
            loading="lazy"
          />
        </div>
      )}

      <div className="reservation-details">
        <div className="detail-row">
          <span className="detail-label">Fechas:</span>
          <span className="detail-value">
            {formatDate(reservation.checkIn)} - {formatDate(reservation.checkOut)}
          </span>
        </div>

        <div className="detail-row">
          <span className="detail-label">Duración:</span>
          <span className="detail-value">{calculateNights()} noche(s)</span>
        </div>

        <div className="detail-row">
          <span className="detail-label">Huéspedes:</span>
          <span className="detail-value">{reservation.guests}</span>
        </div>

        {isAdmin && reservation.user && (
          <div className="detail-row">
            <span className="detail-label">Cliente:</span>
            <span className="detail-value">
              {reservation.user.name} ({reservation.user.email})
            </span>
          </div>
        )}

        <div className="detail-row">
          <span className="detail-label">Total:</span>
          <span className="detail-value total-price">
            {formatCurrency(reservation.totalPrice)}
          </span>
        </div>

        {reservation.specialRequests && (
          <div className="detail-row">
            <span className="detail-label">Solicitudes especiales:</span>
            <span className="detail-value special-requests">
              {reservation.specialRequests}
            </span>
          </div>
        )}

        <div className="detail-row">
          <span className="detail-label">Fecha de reserva:</span>
          <span className="detail-value">
            {formatDate(reservation.createdAt)}
          </span>
        </div>

        {reservation.status === 'confirmed' && getDaysUntilCheckIn() >= 0 && (
          <div className="check-in-info">
            {getDaysUntilCheckIn() === 0 ? (
              <span className="check-in-today">¡Check-in hoy!</span>
            ) : (
              <span className="check-in-days">
                Check-in en {getDaysUntilCheckIn()} día(s)
              </span>
            )}
          </div>
        )}
      </div>

      <div className="reservation-actions">
        {isAdmin ? (
          <div className="admin-actions">
            {reservation.status === 'pending' && (
              <>
                <Button
                  size="small"
                  onClick={() => handleStatusChange('confirmed')}
                  loading={loading}
                >
                  Confirmar
                </Button>
                <Button
                  size="small"
                  variant="secondary"
                  onClick={() => handleStatusChange('cancelled')}
                  loading={loading}
                >
                  Rechazar
                </Button>
              </>
            )}
            
            {reservation.status === 'confirmed' && (
              <Button
                size="small"
                onClick={() => handleStatusChange('completed')}
                loading={loading}
              >
                Marcar como Completada
              </Button>
            )}
          </div>
        ) : (
          <div className="user-actions">
            {canCancel() && (
              <Button
                variant="danger"
                size="small"
                onClick={handleCancelReservation}
                loading={loading}
              >
                Cancelar Reserva
              </Button>
            )}

            {reservation.status === 'confirmed' && getDaysUntilCheckIn() <= 1 && (
              <Button size="small" variant="secondary">
                Ver detalles del check-in
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

export default ReservationCard;