const express = require('express');
const router = express.Router();
const { db } = require('./db');
const waf = require('./waf');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { parseVulnerableXML } = require('./xmlHelper');

// Setup Uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// --- VULNERABLE ENDPOINT 1: SQL Injection (User Login) ---
// Protected by WEAK WAF
router.post('/user/login', waf, (req, res) => {
    const { username, password } = req.body;

    // INTENTIONAL VULNERABILITY: String Concatenation
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;

    console.log(`[SQLi Endpoint] Executing Query: ${query}`);

    db.get(query, (err, row) => {
        if (err) {
            // Returning SQL error helps the attacker (Error-based SQLi)
            return res.status(500).json({ error: "Database Error", details: err.message });
        }
        if (row) {
            res.json({ success: true, message: `Welcome ${row.username}`, role: row.role, token: "fake-jwt-token" });
        } else {
            res.status(401).json({ success: false, error: "Invalid credentials" });
        }
    });
});

// --- VULNERABLE ENDPOINT 2: Broken Authentication (Admin Login) ---
// No Rate Limiting, No CAPTCHA
router.post('/admin/login', (req, res) => {
    const { username, password } = req.body;

    // In a real attack, we'd brute force this.
    // We intentionally don't use 'waf' here to allow full dictionary attacks on password field?
    // Usually WAF might block 'password'='OR 1=1' but here it's brute force.

    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}' AND role = 'admin'`;

    db.get(query, (err, row) => {
        if (row) {
            res.json({ success: true, message: "Admin Access Granted", role: "admin" });
        } else {
            // No delay - allows fast brute force
            res.status(401).json({ success: false, error: "Access Denied" });
        }
    });
});

// --- VULNERABLE ENDPOINT 3: XXE in SVG Upload ---
router.post('/upload', (req, res, next) => {
    upload.single('file')(req, res, (err) => {
        if (err) {
            console.error("Multer Error:", err);
            return res.status(500).json({ error: "Upload Error caused 500", details: err.message });
        }
        next();
    });
}, async (req, res) => {
    console.log("DEBUG: Entering main handler");
    try {
        if (!req.file) return res.status(400).json({ error: "No file uploaded" });

        // We expect an SVG file
        // With memory storage, the file is in req.file.buffer
        const content = req.file.buffer.toString('utf8');

        // Vulnerable parsing
        const result = await parseVulnerableXML(content);

        // We might "extract metadata" like dimensions description
        // If the attacker injected an entity into 'description', it will be returned here!
        // This simulates: "Server validates uploaded images... stores metadata..."

        res.json({
            success: true,
            message: "File processed successfully",
            metadata: {
                description: result.description || "No description found",
                raw_preview: result.root // Leaking the parsed content is the key for the user to see the stole file
            }
        });
    } catch (e) {
        console.error("CRITICAL ERROR:", e);
        if (!res.headersSent) {
            res.status(500).json({ error: "XML Parsing Error", details: e.message, stack: e.stack });
        }
    }
});


// --- VULNERABLE ENDPOINT 4: XXE in Configuration Endpoint ---
// Accepts XML config to update pump settings
router.post('/config', async (req, res) => {
    const xmlData = req.body.xml; // Expecting XML string in body field 'xml' or raw text

    try {
        const result = await parseVulnerableXML(xmlData);
        // If attacker sends <command>&file;</command>, result.command has the file content

        // Log it to "Monitoring" (console)
        console.log("Config Command Received:", result.command);

        res.json({
            success: true,
            acknowledged_command: result.command
        });
    } catch (e) {
        res.status(500).json({ error: "Configuration Error" });
    }
});

// Dashboard Data
router.get('/data', (req, res) => {
    // Return mock pump data
    res.json({
        rpm: Math.floor(Math.random() * 500) + 2000,
        pressure: (Math.random() * 2 + 8).toFixed(2), // 8-10 bar
        power: (Math.random() * 10 + 40).toFixed(1), // 40-50 kW
        mode: "AUTO"
    });
});

module.exports = router;
