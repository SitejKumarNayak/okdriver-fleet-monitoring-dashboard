const { db } = require('./db');

function migrate() {
    console.log('🔧 Running SQLite migrations...');

    db.exec(`
    CREATE TABLE IF NOT EXISTS trips (
      id TEXT PRIMARY KEY,
      driver_name TEXT NOT NULL,
      vehicle_id TEXT NOT NULL DEFAULT 'VH-000',
      status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE','COMPLETED')),
      risk_score INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      trip_id TEXT NOT NULL,
      event_type TEXT NOT NULL CHECK(event_type IN ('SPEEDING','HARSH_BRAKING','DROWSINESS')),
      speed_kmph INTEGER NOT NULL DEFAULT 0,
      timestamp TEXT NOT NULL,
      FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE
    );
  `);

    console.log('✅ Tables ready: trips, events');
    console.log('📁 Database file: okdriver.db');
}

migrate();
