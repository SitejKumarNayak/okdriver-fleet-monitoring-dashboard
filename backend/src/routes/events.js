const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { query, run, get } = require('../db');

/**
 * @swagger
 * /api/v1/events:
 *   post:
 *     summary: Ingest a new driver event from simulator
 *     tags: [Events]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [trip_id, event_type, speed_kmph, timestamp]
 *             properties:
 *               trip_id:
 *                 type: string
 *                 example: "123e4567-e89b-12d3-a456-426614174000"
 *               event_type:
 *                 type: string
 *                 enum: [SPEEDING, HARSH_BRAKING, DROWSINESS]
 *               speed_kmph:
 *                 type: integer
 *                 example: 85
 *               timestamp:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Event ingested successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Trip not found
 */
router.post('/', (req, res) => {
    const io = req.app.get('io');

    try {
        const { trip_id, event_type, speed_kmph, timestamp } = req.body;

        // Validation
        const validTypes = ['SPEEDING', 'HARSH_BRAKING', 'DROWSINESS'];
        if (!trip_id || !event_type || speed_kmph === undefined || !timestamp) {
            return res.status(400).json({ error: 'trip_id, event_type, speed_kmph, timestamp are required' });
        }
        if (!validTypes.includes(event_type)) {
            return res.status(400).json({ error: `event_type must be one of: ${validTypes.join(', ')}` });
        }

        // Check trip exists and is ACTIVE
        const trip = get("SELECT * FROM trips WHERE id = ? AND status = 'ACTIVE'", [trip_id]);
        if (!trip) {
            return res.status(404).json({ error: 'Active trip not found for given trip_id' });
        }

        // Insert event
        const eventId = uuidv4();
        run(
            'INSERT INTO events (id, trip_id, event_type, speed_kmph, timestamp) VALUES (?, ?, ?, ?, ?)',
            [eventId, trip_id, event_type, speed_kmph, new Date(timestamp).toISOString()]
        );

        const savedEvent = get('SELECT * FROM events WHERE id = ?', [eventId]);

        // Build enriched payload for broadcast
        const eventPayload = {
            ...savedEvent,
            driver_name: trip.driver_name,
            vehicle_id: trip.vehicle_id,
        };

        // ─── Rule 1: Speed Alert (speed > 80 kmph) ───────────────────────────────
        if (speed_kmph > 80) {
            io.emit('critical_alert', {
                event: eventPayload,
                message: `🚨 SPEED ALERT: ${trip.driver_name} is driving at ${speed_kmph} kmph!`,
                severity: 'CRITICAL',
                triggered_at: new Date().toISOString(),
            });
        }

        // ─── Rule 2: Dynamic Risk Scoring (every 3 violations per trip) ──────────
        const countRow = get('SELECT COUNT(*) AS cnt FROM events WHERE trip_id = ?', [trip_id]);
        const eventCount = countRow ? Number(countRow.cnt) : 0;

        if (eventCount > 0 && eventCount % 3 === 0) {
            run('UPDATE trips SET risk_score = risk_score + 10 WHERE id = ?', [trip_id]);
            const updatedTrip = get('SELECT * FROM trips WHERE id = ?', [trip_id]);
            io.emit('risk_score_updated', {
                trip: updatedTrip,
                message: `⚠️ Risk score escalated for ${trip.driver_name} → ${updatedTrip.risk_score}`,
                triggered_at: new Date().toISOString(),
            });
        }

        // ─── Broadcast new event to all clients ──────────────────────────────────
        io.emit('new_event', eventPayload);

        res.status(201).json({ success: true, event: savedEvent });
    } catch (err) {
        console.error('POST /events error:', err);
        res.status(500).json({ error: err.message || 'Internal server error' });
    }
});

/**
 * @swagger
 * /api/v1/events:
 *   get:
 *     summary: Get recent events (latest 50)
 *     tags: [Events]
 *     responses:
 *       200:
 *         description: List of events
 */
router.get('/', (req, res) => {
    try {
        const events = query(`
      SELECT e.*, t.driver_name, t.vehicle_id
      FROM events e
      JOIN trips t ON t.id = e.trip_id
      ORDER BY e.timestamp DESC
      LIMIT 50
    `);
        res.json({ success: true, events });
    } catch (err) {
        console.error('GET /events error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
