const db = require('../config/database');

class Reservation {
    static async create(reservationData) {
        try {
            const { user_id, room_id, check_in_date, check_out_date, guests, total_amount, special_requests } = reservationData;
            
            const [result] = await db.execute(
                `INSERT INTO reservations (user_id, room_id, check_in_date, check_out_date, 
                 guests, total_amount, special_requests) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [user_id, room_id, check_in_date, check_out_date, guests, total_amount, special_requests]
            );
            return result.insertId;
        } catch (error) {
            throw error;
        }
    }

    static async getByUserId(userId) {
        try {
            const [rows] = await db.execute(`
                SELECT r.*, ro.room_number, rt.name as room_type, rt.price_per_night,
                       u.name as user_name, u.email as user_email
                FROM reservations r
                JOIN rooms ro ON r.room_id = ro.id
                JOIN room_types rt ON ro.room_type_id = rt.id
                JOIN users u ON r.user_id = u.id
                WHERE r.user_id = ?
                ORDER BY r.created_at DESC
            `, [userId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getAll() {
        try {
            const [rows] = await db.execute(`
                SELECT r.*, ro.room_number, rt.name as room_type, rt.price_per_night,
                       u.name as user_name, u.email as user_email
                FROM reservations r
                JOIN rooms ro ON r.room_id = ro.id
                JOIN room_types rt ON ro.room_type_id = rt.id
                JOIN users u ON r.user_id = u.id
                ORDER BY r.created_at DESC
            `);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getById(id) {
        try {
            const [rows] = await db.execute(`
                SELECT r.*, ro.room_number, rt.name as room_type, rt.price_per_night,
                       u.name as user_name, u.email as user_email
                FROM reservations r
                JOIN rooms ro ON r.room_id = ro.id
                JOIN room_types rt ON ro.room_type_id = rt.id
                JOIN users u ON r.user_id = u.id
                WHERE r.id = ?
            `, [id]);
            return rows[0] || null;
        } catch (error) {
            throw error;
        }
    }

    static async updateStatus(id, status) {
        try {
            const [result] = await db.execute(
                'UPDATE reservations SET status = ? WHERE id = ?',
                [status, id]
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    static async delete(id) {
        try {
            const [result] = await db.execute('DELETE FROM reservations WHERE id = ?', [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Reservation;