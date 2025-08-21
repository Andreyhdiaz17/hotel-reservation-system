const { validationResult } = require('express-validator');
const Reservation = require('../models/Reservation');
const Room = require('../models/Room');

const createReservation = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { room_id, check_in_date, check_out_date, guests, special_requests } = req.body;
        const user_id = req.user.id;

        // Verificar que la habitación existe
        const room = await Room.getById(room_id);
        if (!room) {
            return res.status(404).json({ message: 'Habitación no encontrada' });
        }

        // Calcular total (días * precio por noche)
        const checkIn = new Date(check_in_date);
        const checkOut = new Date(check_out_date);
        const days = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        const total_amount = days * room.price_per_night;

        const reservationData = {
            user_id,
            room_id,
            check_in_date,
            check_out_date,
            guests,
            total_amount,
            special_requests
        };

        const reservationId = await Reservation.create(reservationData);
        const reservation = await Reservation.getById(reservationId);

        res.status(201).json({
            message: 'Reserva creada exitosamente',
            reservation
        });
    } catch (error) {
        console.error('Error creando reserva:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

const getMyReservations = async (req, res) => {
    try {
        const reservations = await Reservation.getByUserId(req.user.id);
        res.json(reservations);
    } catch (error) {
        console.error('Error obteniendo reservas:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

const getAllReservations = async (req, res) => {
    try {
        const reservations = await Reservation.getAll();
        res.json(reservations);
    } catch (error) {
        console.error('Error obteniendo todas las reservas:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

const getReservationById = async (req, res) => {
    try {
        const { id } = req.params;
        const reservation = await Reservation.getById(id);

        if (!reservation) {
            return res.status(404).json({ message: 'Reserva no encontrada' });
        }

        // Solo el propietario o admin pueden ver la reserva
        if (req.user.role !== 'admin' && reservation.user_id !== req.user.id) {
            return res.status(403).json({ message: 'Acceso denegado' });
        }

        res.json(reservation);
    } catch (error) {
        console.error('Error obteniendo reserva:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

const updateReservationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Estado inválido' });
        }

        const updated = await Reservation.updateStatus(id, status);
        if (!updated) {
            return res.status(404).json({ message: 'Reserva no encontrada' });
        }

        res.json({ message: 'Estado de reserva actualizado' });
    } catch (error) {
        console.error('Error actualizando reserva:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

const cancelReservation = async (req, res) => {
    try {
        const { id } = req.params;
        
        const reservation = await Reservation.getById(id);
        if (!reservation) {
            return res.status(404).json({ message: 'Reserva no encontrada' });
        }

        // Solo el propietario o admin pueden cancelar
        if (req.user.role !== 'admin' && reservation.user_id !== req.user.id) {
            return res.status(403).json({ message: 'Acceso denegado' });
        }

        const updated = await Reservation.updateStatus(id, 'cancelled');
        res.json({ message: 'Reserva cancelada exitosamente' });
    } catch (error) {
        console.error('Error cancelando reserva:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

module.exports = {
    createReservation,
    getMyReservations,
    getAllReservations,
    getReservationById,
    updateReservationStatus,
    cancelReservation
};