const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'okdriver.db');
const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

/**
 * Execute a SELECT query — returns array of rows.
 * @param {string} sql
 * @param {Array} params
 */
function query(sql, params = []) {
    return db.prepare(sql).all(...params);
}

/**
 * Execute INSERT / UPDATE / DELETE — returns info object.
 */
function run(sql, params = []) {
    return db.prepare(sql).run(...params);
}

/**
 * Execute a SELECT that returns a single row.
 */
function get(sql, params = []) {
    return db.prepare(sql).get(...params);
}

module.exports = { db, query, run, get };
