const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { initDB } = require('./db');
const routes = require('./routes');
const path = require('path');

const app = express();
const PORT = 3000;

// Initialize Database
initDB();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// --- SECURITY MIDDLEWARE ---
// 1. IP Blocking Check
app.use((req, res, next) => {
    // Skip blocking check for unblock endpoint (in case admin blocks themselves accidentally, though they shouldn't)
    if (req.path === '/api/monitoring/unblock') return next();

    const { db } = require('./db');
    db.get("SELECT * FROM blocked_ips WHERE ip = ?", [req.ip], (err, row) => {
        if (row) {
            return res.status(403).json({
                error: "ACCESS DENIED",
                message: "Your IP has been flagged by the Intrusion Detection System.",
                reason: row.reason
            });
        }
        next();
    });
});

// 2. Detailed Request Logging & Analysis
app.use((req, res, next) => {
    const { db } = require('./db');
    const logEntry = {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
        body: JSON.stringify(req.body || {}),
        classification: "Normal",
        action: "None",
        reversal: "None",
        status: "Logged"
    };

    // Heuristic Analysis
    const payload = (JSON.stringify(req.body) + JSON.stringify(req.query)).toLowerCase();

    // SQL Injection Detection
    if (payload.match(/union\s+select|select\s+\*|or\s+['"]?1['"]?=['"]?1|--|#|\/\*/)) {
        logEntry.classification = "SQL Injection Attempt";
        logEntry.action = "Block Source IP";
        logEntry.reversal = "Unblock IP via Admin Panel";
        logEntry.status = "Alert";
    }
    // XXE Detection
    else if (payload.match(/<!entity|system\s+|file:\/\/\/|win\.ini|\/etc\/passwd/)) {
        logEntry.classification = "XXE / File Disclosure";
        logEntry.action = "Block Source IP";
        logEntry.reversal = "Unblock IP via Admin Panel";
        logEntry.status = "Critical";
    }
    // XSS Detection (Basic)
    else if (payload.match(/<script>|alert\(|javascript:/)) {
        logEntry.classification = "XSS Attempt";
        logEntry.action = "Block Source IP";
        logEntry.reversal = "Unblock IP via Admin Panel";
        logEntry.status = "Alert";
    }
    // Path Traversal
    else if (payload.match(/\.\.\/|\.\.\\/)) {
        logEntry.classification = "Path Traversal";
        logEntry.action = "Block Source IP";
        logEntry.reversal = "Unblock IP";
        logEntry.status = "Warning";
    }

    // Persist to DB
    const insert = `INSERT INTO security_logs (method, url, ip, payload, classification, recommended_action, reversal_action, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    db.run(insert, [
        logEntry.method,
        logEntry.url,
        logEntry.ip,
        logEntry.body,
        logEntry.classification,
        logEntry.action,
        logEntry.reversal,
        logEntry.status
    ], (err) => {
        if (err) console.error("Logging failed", err);
    });

    next();
});

// Routes
app.use('/api', routes);

// Monitoring Endpoints (Admin Support)
app.get('/api/monitoring/logs', (req, res) => {
    const { db } = require('./db');
    db.all("SELECT * FROM security_logs ORDER BY timestamp DESC LIMIT 100", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/monitoring/block', (req, res) => {
    const { ip, reason } = req.body;
    const { db } = require('./db');
    db.run("INSERT OR IGNORE INTO blocked_ips (ip, reason) VALUES (?, ?)", [ip, reason || "Manual Block"], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, message: `IP ${ip} has been blocked.` });
    });
});

app.post('/api/monitoring/unblock', (req, res) => {
    const { ip } = req.body;
    const { db } = require('./db');
    db.run("DELETE FROM blocked_ips WHERE ip = ?", [ip], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, message: `IP ${ip} has been unblocked.` });
    });
});

// Serve Uploads (so we can see what was uploaded if needed, though hazardous)
app.use('/uploads', express.static('uploads'));

// Global Error Handler
app.use((err, req, res, next) => {
    const fs = require('fs');
    fs.appendFileSync('global_error.log', `[${new Date().toISOString()}] GLOBAL ERROR: ${err.stack || err}\n`);
    console.error("Unhandled Error:", err);
    if (!res.headersSent) {
        res.status(500).json({ error: "Internal Server Error", details: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Vulnerable Backend running on http://localhost:${PORT}`);
    console.log(`- Admin Login: /api/admin/login`);
    console.log(`- User Login: /api/user/login`);
});
