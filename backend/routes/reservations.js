const express = require('express');
const { 
    getAllRooms, 
    getAvailableRooms, 
    getRoomById, 
    getRoomTypes 
} = require('../controllers/roomController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Obtener todas las habitaciones
router.get('/', getAllRooms);

// Obtener habitaciones disponibles
router.get('/available', getAvailableRooms);

// Obtener tipos de habitación
router.get('/types', getRoomTypes);

// Obtener habitación por ID
router.get('/:id', getRoomById);

module.exports = router;