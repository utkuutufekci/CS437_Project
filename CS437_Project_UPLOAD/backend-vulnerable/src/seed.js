const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, '../vulnerable.db');
const db = new sqlite3.Database(dbPath);

const firstNames = ['James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Christopher', 'Karen'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];
const departments = ['Maintenance', 'Operations', 'IT Security', 'Quality Control', 'Management', 'Engineering'];

function generateRandomRecords(count) {
    db.serialize(() => {
        // Ensure tables exist
        db.run("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT)");
        db.run("CREATE TABLE IF NOT EXISTS pump_logs (id INTEGER PRIMARY KEY, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP, message TEXT, level TEXT)");

        console.log(`Generating ${count} random users...`);

        const stmt = db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)");

        for (let i = 0; i < count; i++) {
            const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
            const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
            const username = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 999)}`;
            const password = `pwd_${Math.random().toString(36).substring(7)}`;
            const role = Math.random() > 0.9 ? 'admin' : (Math.random() > 0.2 ? 'operator' : 'viewer');

            stmt.run(username, password, role);
        }
        stmt.finalize();

        console.log("Generating 50 random pump logs...");
        const logStmt = db.prepare("INSERT INTO pump_logs (message, level) VALUES (?, ?)");
        const logMsgs = [
            'Pressure stabilization sequence initiated',
            'RPM fluctuation detected in Pump 04',
            'Scheduled maintenance check: Valve 12',
            'Power spike detected on grid segment B',
            'Automatic mode transition completed',
            'Manual override activated by operator'
        ];
        const levels = ['INFO', 'WARNING', 'ERROR'];

        for (let i = 0; i < 50; i++) {
            logStmt.run(
                logMsgs[Math.floor(Math.random() * logMsgs.length)],
                levels[Math.floor(Math.random() * levels.length)]
            );
        }
        logStmt.finalize();

        console.log("Database seeded successfully!");
        db.close();
    });
}

generateRandomRecords(105); // Total > 100
