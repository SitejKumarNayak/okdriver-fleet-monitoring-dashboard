require('dotenv').config();
const axios = require('axios');

const API_BASE = process.env.API_BASE || 'http://localhost:3001/api/v1';

const DRIVERS = [
    { name: 'Arjun Mehta', vehicle_id: 'MH-12-AB-1234' },
    { name: 'Priya Sharma', vehicle_id: 'DL-01-CD-5678' },
    { name: 'Rajesh Kumar', vehicle_id: 'KA-05-EF-9012' },
    { name: 'Sunita Verma', vehicle_id: 'TN-22-GH-3456' },
    { name: 'Vikram Singh', vehicle_id: 'GJ-18-IJ-7890' },
];

const EVENT_TYPES = ['SPEEDING', 'HARSH_BRAKING', 'DROWSINESS'];

let activeTrips = [];
let isRunning = false;

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDelay() {
    return randomInt(2000, 3000);
}

function generateSpeed(eventType) {
    if (eventType === 'SPEEDING') {
        // 60% chance of triggering Rule 1 (>80) when event is SPEEDING
        return Math.random() < 0.6 ? randomInt(81, 115) : randomInt(65, 80);
    }
    return randomInt(20, 70);
}

async function seedTrips() {
    console.log('🌱 Seeding active trips...');
    for (const driver of DRIVERS) {
        try {
            const res = await axios.post(`${API_BASE}/trips`, {
                driver_name: driver.name,
                vehicle_id: driver.vehicle_id,
            });
            activeTrips.push(res.data.trip);
            console.log(`  ✅ Created trip for ${driver.name} (${res.data.trip.id.slice(0, 8)}...)`);
        } catch (err) {
            console.error(`  ❌ Failed to create trip for ${driver.name}:`, err.message);
        }
    }

    if (activeTrips.length === 0) {
        console.error('❌ No trips created. Is the backend running?');
        process.exit(1);
    }
    console.log(`\n🚦 Simulator ready with ${activeTrips.length} active trips.\n`);
}

async function emitEvent() {
    if (!isRunning || activeTrips.length === 0) return;

    const trip = activeTrips[randomInt(0, activeTrips.length - 1)];
    const eventType = EVENT_TYPES[randomInt(0, EVENT_TYPES.length - 1)];
    const speedKmph = generateSpeed(eventType);

    const payload = {
        trip_id: trip.id,
        event_type: eventType,
        speed_kmph: speedKmph,
        timestamp: new Date().toISOString(),
    };

    try {
        await axios.post(`${API_BASE}/events`, payload);
        const alertMark = speedKmph > 80 ? ' 🚨 SPEED ALERT' : '';
        console.log(
            `[${new Date().toLocaleTimeString()}] 📡 ${eventType.padEnd(14)} | ${String(speedKmph).padStart(3)} kmph | ${trip.driver_name}${alertMark}`
        );
    } catch (err) {
        if (err.response) {
            console.error(`  ⚠️  API error ${err.response.status}:`, err.response.data?.error);
        } else {
            console.error('  ⚠️  Network error:', err.message);
        }
    }

    // Schedule next event with random delay
    setTimeout(emitEvent, randomDelay());
}

async function main() {
    console.log('╔═══════════════════════════════════════╗');
    console.log('║   okDriver Data Simulator v1.0        ║');
    console.log('╚═══════════════════════════════════════╝');
    console.log(`\n🎯 Target API: ${API_BASE}\n`);

    await seedTrips();

    isRunning = true;
    console.log('⏱️  Emitting events every 2-3 seconds...\n');

    // Start emitting events
    setTimeout(emitEvent, randomDelay());

    // Graceful shutdown
    process.on('SIGINT', () => {
        console.log('\n\n🛑 Simulator stopped.');
        isRunning = false;
        process.exit(0);
    });
}

main();
