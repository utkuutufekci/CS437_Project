const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, '../vulnerable.db');
const db = new sqlite3.Database(dbPath);

function initDB() {
    db.serialize(() => {
        db.run("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT)");
        db.run("CREATE TABLE IF NOT EXISTS pump_logs (id INTEGER PRIMARY KEY, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP, message TEXT, level TEXT)");
        db.run("CREATE TABLE IF NOT EXISTS config (id INTEGER PRIMARY KEY, key TEXT, value TEXT)");
        
        // --- SECURITY MONITORING TABLES ---
        db.run(`CREATE TABLE IF NOT EXISTS security_logs (
            id INTEGER PRIMARY KEY,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            method TEXT,
            url TEXT,
            ip TEXT,
            payload TEXT,
            classification TEXT,
            recommended_action TEXT,
            reversal_action TEXT,
            status TEXT
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS blocked_ips (
            id INTEGER PRIMARY KEY,
            ip TEXT UNIQUE,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            reason TEXT
        )`);

        // Seed data
        db.get("SELECT count(*) as count FROM users", (err, row) => {
            if (row.count === 0) {
                console.log("Seeding Database...");
                // Plaintext passwords as requested by 'Weak Auth' implies basic bad practices, 
                // but usually SQLi is the focus. We'll store them as is for transparency in teaching.
                db.run("INSERT INTO users (username, password, role) VALUES ('admin', 'admin123', 'admin')");
                db.run("INSERT INTO users (username, password, role) VALUES ('operator', 'water2025', 'user')");
                db.run("INSERT INTO users (username, password, role) VALUES ('guest', 'guest', 'viewer')");
            }
        });
        
        db.run("INSERT INTO config (key, value) VALUES ('pump_mode', 'bypassing_safe_mode')");
    });
}

// Vulnerable Query Executor (for SQLi demonstration)
// In a real app avoiding SQLi, we use db.get("...?", [params])
// Here we will intentionally export a raw execute function or use string concat in routes
module.exports = {
    db,
    initDB
};
