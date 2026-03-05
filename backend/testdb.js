require('dotenv').config();
const mysql = require('mysql2/promise');

async function test() {
    console.log('Testing MySQL connection...');
    console.log('Host:', process.env.DB_HOST || 'localhost');
    console.log('User:', process.env.DB_USER || 'root');
    console.log('Password:', process.env.DB_PASS ? '(set)' : '(empty)');

    try {
        const conn = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT) || 3306,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || '',
        });
        console.log('SUCCESS: MySQL connection is working!');
        const [rows] = await conn.execute('SELECT VERSION() as version');
        console.log('MySQL version:', rows[0].version);
        await conn.end();
    } catch (err) {
        console.error('FAILED:', err.code);
        console.error('Message:', err.message);
    }
}
test();
