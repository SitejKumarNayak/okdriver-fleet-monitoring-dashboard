# okDriver — Live Fleet Monitoring Prototype

A real-time fleet safety dashboard with simulated dashcam event ingestion, WebSocket live updates, alert cards, and dynamic risk scoring.

## Architecture

```
┌─────────────────┐   HTTP POST    ┌──────────────────────────────┐
│  Data Simulator │──────────────▶│         Backend              │
│  (simulator.js) │               │   Node.js + Express          │
│  Every 2-3 sec  │               │   Socket.io WebSocket server │
└─────────────────┘               │   Business Logic Rules 1 & 2 │
                                  └──────────┬───────────────────┘
                                             │ Socket.io events
                                             │ (new_event, critical_alert,
                                             │  risk_score_updated, init_data)
                                  ┌──────────▼───────────────────┐
                                  │        Frontend              │
                                  │   React 18 + Vite            │
                                  │   DashboardContext + Reducer │
                                  │   Recharts visualizations    │
                                  └──────────────────────────────┘
                                             │ DB Reads/Writes
                                  ┌──────────▼───────────────────┐
                                  │       MySQL Database         │
                                  │   trips + events tables      │
                                  └──────────────────────────────┘
```

## Prerequisites

- **Node.js** v18+
- **MySQL** running locally on port `3306`

## Setup

### 1. Clone and configure environment

```bash
git clone <your-repo-url>
cd okdriver-project
```

Edit `backend/.env` with your MySQL credentials (defaults to `root` / empty password):

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=
DB_NAME=okdriver
PORT=3001
FRONTEND_URL=http://localhost:5173
```

### 2. Run database migrations

```bash
cd backend
npm install
node src/migrate.js
```

This creates the `okdriver` database and `trips` / `events` tables.

### 3. Start the backend server

```bash
# from backend/
npm run dev    # development (nodemon hot-reload)
# or
npm start      # production
```

Server runs at **http://localhost:3001**  
Swagger API docs: **http://localhost:3001/api/docs**

### 4. Start the frontend

```bash
cd ../frontend
npm install    # (already done if following in order)
npm run dev
```

Dashboard runs at **http://localhost:5173**

### 5. Start the data simulator

```bash
cd ../simulator
npm install    # (already done if following in order)
node simulator.js
```

The simulator creates 5 active trips and posts a new random event every 2-3 seconds.

## Business Logic Rules

| Rule | Trigger | Effect |
|------|---------|--------|
| **Rule 1: Speed Alert** | `speed_kmph > 80` | Emits `critical_alert` WebSocket event → Red Alert Card appears on dashboard, auto-dismisses after 8s |
| **Rule 2: Risk Scoring** | Every 3rd violation per trip | Increments `risk_score += 10` in DB, emits `risk_score_updated` → Amber toast + MetricsGrid updates |

## API Reference

Full interactive docs available at `http://localhost:3001/api/docs` (Swagger UI)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/events` | Ingest a driver event (used by simulator) |
| `GET`  | `/api/v1/events` | Get latest 50 events |
| `POST` | `/api/v1/trips`  | Create a new active trip |
| `GET`  | `/api/v1/trips`  | List all trips with event counts |
| `GET`  | `/api/v1/dashboard` | Aggregated dashboard metrics |
| `GET`  | `/health`        | Health check |

### Event Payload Example

```json
POST /api/v1/events
{
  "trip_id": "123e4567-e89b-12d3-a456-426614174000",
  "event_type": "SPEEDING",
  "speed_kmph": 85,
  "timestamp": "2024-01-01T10:00:00Z"
}
```

### WebSocket Events (Server → Client)

| Event | Trigger |
|-------|---------|
| `init_data` | Sent on client connection with full dashboard state |
| `new_event` | Every successfully ingested event |
| `critical_alert` | When `speed_kmph > 80` |
| `risk_score_updated` | When a trip accumulates 3 violations |

## Project Structure

```
okdriver-project/
├── backend/
│   ├── src/
│   │   ├── server.js        # Express + Socket.io entry point
│   │   ├── db.js            # MySQL connection pool
│   │   ├── migrate.js       # DB schema migration script
│   │   ├── swagger.js       # OpenAPI config
│   │   └── routes/
│   │       ├── events.js    # POST /api/v1/events (+ business logic)
│   │       └── trips.js     # GET/POST /api/v1/trips
│   ├── .env
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── context/          # DashboardContext (global state)
│   │   ├── hooks/            # useWebSocket custom hook
│   │   ├── components/       # All UI components + CSS Modules
│   │   ├── App.jsx           # Root layout
│   │   └── index.css         # Global design tokens + layout
│   └── package.json
├── simulator/
│   ├── simulator.js          # Data generation script
│   └── package.json
└── README.md
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js 18, Express 4 |
| Real-time | Socket.io (WebSocket) |
| Database | MySQL 8+ (mysql2 driver) |
| ORM-lite | Raw SQL via mysql2/promise pool |
| API Docs | swagger-jsdoc + swagger-ui-express |
| Frontend | React 18 (Vite, no MERN boilerplate) |
| Charts | Recharts |
| Styling | Vanilla CSS + CSS Modules |
| Simulator | Node.js script with setInterval |
