const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { query, run, get } = require('../db');

/**
 * @swagger
 * /api/v1/trips:
 *   post:
 *     summary: Create a new active trip
 *     tags: [Trips]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [driver_name]
 *             properties:
 *               driver_name:
 *                 type: string
 *                 example: "Arjun Mehta"
 *               vehicle_id:
 *                 type: string
 *                 example: "MH-12-AB-1234"
 *     responses:
 *       201:
 *         description: Trip created successfully
 */
router.post('/', (req, res) => {
    try {
        const { driver_name, vehicle_id } = req.body;
        if (!driver_name) {
            return res.status(400).json({ error: 'driver_name is required' });
        }
        const id = uuidv4();
        const vid = vehicle_id || `VH-${Math.floor(Math.random() * 900 + 100)}`;

        run(
            "INSERT INTO trips (id, driver_name, vehicle_id, status, risk_score) VALUES (?, ?, ?, 'ACTIVE', 0)",
            [id, driver_name, vid]
        );

        const trip = get('SELECT * FROM trips WHERE id = ?', [id]);
        res.status(201).json({ success: true, trip });
    } catch (err) {
        console.error('POST /trips error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * @swagger
 * /api/v1/trips:
 *   get:
 *     summary: Get all trips with event counts
 *     tags: [Trips]
 *     responses:
 *       200:
 *         description: List of trips
 */
router.get('/', (req, res) => {
    try {
        const trips = query(`
      SELECT t.*, COUNT(e.id) AS event_count
      FROM trips t
      LEFT JOIN events e ON e.trip_id = t.id
      GROUP BY t.id
      ORDER BY t.created_at DESC
    `, []);
        res.json({ success: true, trips });
    } catch (err) {
        console.error('GET /trips error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
