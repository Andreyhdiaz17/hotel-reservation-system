const db = require('../config/database');

class Room {
    static async getAll() {
        try {
            const [rows] = await db.execute(`
                SELECT r.*, rt.name as type_name, rt.description as type_description, 
                       rt.price_per_night, rt.max_occupancy, rt.amenities
                FROM rooms r
                JOIN room_types rt ON r.room_type_id = rt.id
                ORDER BY r.room_number
            `);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getAvailable(checkIn, checkOut) {
        try {
            const [rows] = await db.execute(`
                SELECT r.*, rt.name as type_name, rt.description as type_description, 
                       rt.price_per_night, rt.max_occupancy, rt.amenities
                FROM rooms r
                JOIN room_types rt ON r.room_type_id = rt.id
                WHERE r.status = 'available'
                AND r.id NOT IN (
                    SELECT room_id FROM reservations 
                    WHERE status IN ('confirmed', 'pending')
                    AND (
                        (check_in_date <= ? AND check_out_date > ?) OR
                        (check_in_date < ? AND check_out_date >= ?) OR
                        (check_in_date >= ? AND check_out_date <= ?)
                    )
                )
                ORDER BY rt.price_per_night
            `, [checkIn, checkIn, checkOut, checkOut, checkIn, checkOut]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getById(id) {
        try {
            const [rows] = await db.execute(`
                SELECT r.*, rt.name as type_name, rt.description as type_description, 
                       rt.price_per_night, rt.max_occupancy, rt.amenities
                FROM rooms r
                JOIN room_types rt ON r.room_type_id = rt.id
                WHERE r.id = ?
            `, [id]);
            return rows[0] || null;
        } catch (error) {
            throw error;
        }
    }

    static async getRoomTypes() {
        try {
            const [rows] = await db.execute('SELECT * FROM room_types ORDER BY price_per_night');
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Room;