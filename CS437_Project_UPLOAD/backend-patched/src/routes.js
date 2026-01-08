const express = require('express');
const router = express.Router();
const { db } = require('./db');
const multer = require('multer');
const fs = require('fs');
const { parseSafeXML } = require('./xmlHelper');
const rateLimit = require('express-rate-limit');

const upload = multer({ dest: 'uploads/' });

// --- SECURITY PATCH 1: SQL Injection (Parameterized Queries) ---
router.post('/user/login', (req, res) => {
    const { username, password } = req.body;

    // SECURE: Use ? placeholders
    const query = `SELECT * FROM users WHERE username = ? AND password = ?`;

    db.get(query, [username, password], (err, row) => {
        if (err) return res.status(500).json({ error: "Database Error" });
        if (row) {
            res.json({ success: true, message: `Welcome ${row.username}`, role: row.role, token: "secure-token" });
        } else {
            res.status(401).json({ success: false, error: "Invalid credentials" });
        }
    });
});

// --- SECURITY PATCH 2: Rate Limiting for Admin Login ---
const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 requests per windowMs
    message: "Too many login attempts, please try again after 15 minutes",
    standardHeaders: true,
    legacyHeaders: false,
});

router.post('/admin/login', adminLimiter, (req, res) => {
    const { username, password } = req.body;

    // Also using parameterized queries for admin
    const query = `SELECT * FROM users WHERE username = ? AND password = ? AND role = 'admin'`;

    db.get(query, [username, password], (err, row) => {
        if (row) {
            res.json({ success: true, message: "Admin Access Granted", role: "admin" });
        } else {
            res.status(401).json({ success: false, error: "Access Denied" });
        }
    });
});

// --- SECURITY PATCH 3: Secure XML Handling ---
router.post('/upload', upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const content = fs.readFileSync(req.file.path, 'utf8');

    try {
        // Safe parsing
        const result = await parseSafeXML(content);
        res.json({
            success: true,
            message: "File processed securely",
            metadata: { description: result.description }
        });
    } catch (e) {
        res.status(400).json({ error: "XML Error", details: e.message });
    }
});

router.post('/config', async (req, res) => {
    try {
        await parseSafeXML(req.body.xml);
        res.json({ success: true, message: "Configuration updated securely" });
    } catch (e) {
        res.status(400).json({ error: "Configuration Rejected", details: e.message });
    }
});

// Dashboard Data (Same as vulnerable)
router.get('/data', (req, res) => {
    res.json({
        rpm: Math.floor(Math.random() * 500) + 2000,
        pressure: (Math.random() * 2 + 8).toFixed(2),
        power: (Math.random() * 10 + 40).toFixed(1),
        mode: "AUTO"
    });
});

module.exports = router;
