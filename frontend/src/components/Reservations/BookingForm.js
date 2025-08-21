
import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
// import { bookRoom } from '../../services/api';
import { reservationsAPI } from '../../services/api';
import Button from '../UI/Button';
import Input from '../UI/Input';
import Card from '../UI/Card';
import { formatCurrency } from '../../utils/formatters';

const BookingForm = ({ room, onBookingSuccess, onCancel }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1,
    specialRequests: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Calcular número de noches
  const calculateNights = () => {
    if (formData.checkIn && formData.checkOut) {
      const checkIn = new Date(formData.checkIn);
      const checkOut = new Date(formData.checkOut);
      const timeDiff = checkOut - checkIn;
      return Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    }
    return 0;
  };

  // Calcular precio total
  const calculateTotalPrice = () => {
    const nights = calculateNights();
    return nights > 0 ? room.price * nights : 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validaciones
    if (new Date(formData.checkIn) >= new Date(formData.checkOut)) {
      setError('La fecha de salida debe ser posterior a la fecha de entrada');
      setLoading(false);
      return;
    }

    if (new Date(formData.checkIn) < new Date()) {
      setError('La fecha de entrada no puede ser anterior a hoy');
      setLoading(false);
      return;
    }

    if (formData.guests > room.capacity) {
      setError(`Esta habitación tiene capacidad máxima para ${room.capacity} huéspedes`);
      setLoading(false);
      return;
    }

    try {
      const bookingData = {
        roomId: room.id,
        userId: user.id,
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,
        guests: parseInt(formData.guests),
        specialRequests: formData.specialRequests,
        totalPrice: calculateTotalPrice(),
        status: 'pending'
      };

      // await bookRoom(bookingData);
      await reservationsAPI.create(bookingData);
      onBookingSuccess && onBookingSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al realizar la reserva');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Obtener fecha mínima (hoy)
  const today = new Date().toISOString().split('T')[0];

  return (
    <Card className="booking-form">
      <h3>Reservar Habitación</h3>
      
      <div className="room-summary">
        <h4>{room.name}</h4>
        <p>{formatCurrency(room.price)} por noche</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>Fecha de entrada</label>
            <Input
              type="date"
              name="checkIn"
              value={formData.checkIn}
              onChange={handleInputChange}
              min={today}
              required
            />
          </div>

          <div className="form-group">
            <label>Fecha de salida</label>
            <Input
              type="date"
              name="checkOut"
              value={formData.checkOut}
              onChange={handleInputChange}
              min={formData.checkIn || today}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Número de huéspedes</label>
          <Input
            type="number"
            name="guests"
            value={formData.guests}
            onChange={handleInputChange}
            min="1"
            max={room.capacity}
            required
          />
          <small>Máximo {room.capacity} huéspedes</small>
        </div>

        <div className="form-group">
          <label>Solicitudes especiales (opcional)</label>
          <textarea
            name="specialRequests"
            value={formData.specialRequests}
            onChange={handleInputChange}
            rows="3"
            placeholder="Ej: Cama extra, vista al mar, etc."
            className="form-textarea"
          />
        </div>

        {formData.checkIn && formData.checkOut && (
          <div className="booking-summary">
            <div className="summary-row">
              <span>{calculateNights()} noches</span>
              <span>{formatCurrency(room.price)} × {calculateNights()}</span>
            </div>
            <div className="summary-total">
              <strong>Total: {formatCurrency(calculateTotalPrice())}</strong>
            </div>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}

        <div className="form-actions">
          <Button 
            type="button" 
            variant="secondary" 
            onClick={onCancel}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button 
            type="submit" 
            loading={loading}
            disabled={!formData.checkIn || !formData.checkOut || loading}
          >
            {loading ? 'Procesando...' : 'Confirmar Reserva'}
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default BookingForm;