require('dotenv').config();

// Run migrations synchronously before starting server
require('./migrate');

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const { query, get } = require('./db');

const eventsRouter = require('./routes/events');
const tripsRouter = require('./routes/trips');

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// ─── Socket.io Setup ─────────────────────────────────────────────────────────
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
    },
});

// Attach io instance to app so routes can access it
app.set('io', io);

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json());

// ─── Swagger Docs ─────────────────────────────────────────────────────────────
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'okDriver API Docs',
}));

// ─── REST Routes ─────────────────────────────────────────────────────────────
app.use('/api/v1/events', eventsRouter);
app.use('/api/v1/trips', tripsRouter);

/**
 * @swagger
 * /api/v1/dashboard:
 *   get:
 *     summary: Get aggregated dashboard metrics
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Dashboard aggregated data
 */
app.get('/api/v1/dashboard', (req, res) => {
    try {
        const metrics = getDashboardMetrics();
        res.json({ success: true, ...metrics });
    } catch (err) {
        console.error('GET /dashboard error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// ─── Health & Root Check ──────────────────────────────────────────────────────
app.get('/', (req, res) => res.send('<h2>🚀 okDriver Backend API is running!</h2><p>View Swagger API Docs at <a href="/api/docs">/api/docs</a></p>'));
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// ─── WebSocket Connection Handler ─────────────────────────────────────────────
io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);
    try {
        const metrics = getDashboardMetrics();
        socket.emit('init_data', metrics);
    } catch (err) {
        console.error('Error sending init_data:', err);
    }

    socket.on('disconnect', () => {
        console.log(`🔌 Client disconnected: ${socket.id}`);
    });
});

// ─── Helper: Build Dashboard Metrics (synchronous SQLite) ─────────────────────
function getDashboardMetrics() {
    const { total_trips } = get('SELECT COUNT(*) AS total_trips FROM trips') || {};
    const { active_trips } = get("SELECT COUNT(*) AS active_trips FROM trips WHERE status = 'ACTIVE'") || {};
    const { total_violations } = get('SELECT COUNT(*) AS total_violations FROM events') || {};
    const { avg_risk } = get('SELECT COALESCE(AVG(risk_score), 0) AS avg_risk FROM trips') || {};

    const breakdown = query('SELECT event_type, COUNT(*) AS cnt FROM events GROUP BY event_type');
    const recentEvents = query(`
    SELECT e.*, t.driver_name, t.vehicle_id
    FROM events e
    JOIN trips t ON t.id = e.trip_id
    ORDER BY e.timestamp DESC
    LIMIT 20
  `);
    const trips = query(`
    SELECT t.*, COUNT(e.id) AS event_count
    FROM trips t
    LEFT JOIN events e ON e.trip_id = t.id
    GROUP BY t.id
    ORDER BY t.created_at DESC
  `);

    const violation_breakdown = { SPEEDING: 0, HARSH_BRAKING: 0, DROWSINESS: 0 };
    breakdown.forEach(row => { violation_breakdown[row.event_type] = row.cnt; });

    return {
        total_trips: Number(total_trips || 0),
        active_trips: Number(active_trips || 0),
        live_drivers: Number(active_trips || 0),
        total_violations: Number(total_violations || 0),
        avg_risk_score: parseFloat(Number(avg_risk || 0).toFixed(1)),
        violation_breakdown,
        recent_events: recentEvents,
        trips,
    };
}

// ─── Start Server ─────────────────────────────────────────────────────────────
server.listen(PORT, () => {
    console.log(`\n🚀 okDriver Backend running on http://localhost:${PORT}`);
    console.log(`📚 API Docs → http://localhost:${PORT}/api/docs`);
    console.log(`🔌 WebSocket ready\n`);
});
