const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Share the same DB for consistency
const dbPath = path.resolve(__dirname, '../../backend-vulnerable/vulnerable.db');
const db = new sqlite3.Database(dbPath);

// No init needed, vulnerable backend handles it.

module.exports = { db };
