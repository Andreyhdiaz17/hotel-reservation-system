const Room = require('../models/Room');

const getAllRooms = async (req, res) => {
    try {
        const rooms = await Room.getAll();
        res.json(rooms);
    } catch (error) {
        console.error('Error obteniendo habitaciones:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

const getAvailableRooms = async (req, res) => {
    try {
        const { checkIn, checkOut } = req.query;

        if (!checkIn || !checkOut) {
            return res.status(400).json({ 
                message: 'Las fechas de check-in y check-out son requeridas' 
            });
        }

        const rooms = await Room.getAvailable(checkIn, checkOut);
        res.json(rooms);
    } catch (error) {
        console.error('Error obteniendo habitaciones disponibles:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

const getRoomById = async (req, res) => {
    try {
        const { id } = req.params;
        const room = await Room.getById(id);

        if (!room) {
            return res.status(404).json({ message: 'Habitación no encontrada' });
        }

        res.json(room);
    } catch (error) {
        console.error('Error obteniendo habitación:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

const getRoomTypes = async (req, res) => {
    try {
        const roomTypes = await Room.getRoomTypes();
        res.json(roomTypes);
    } catch (error) {
        console.error('Error obteniendo tipos de habitación:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

module.exports = {
    getAllRooms,
    getAvailableRooms,
    getRoomById,
    getRoomTypes
};