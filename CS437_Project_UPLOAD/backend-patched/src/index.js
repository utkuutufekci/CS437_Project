const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const routes = require('./routes'); // Secure routes
const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const requestLogs = [];
app.use((req, res, next) => {
    const logEntry = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
        body: req.body,
    };

    let classification = "Normal";
    try {
        const payload = JSON.stringify(req.body) + JSON.stringify(req.query);
        if (payload.match(/UNION|SELECT|OR 1=1|<!ENTITY|SYSTEM|file:\/\/\//i)) {
            classification = "Suspected Attack";
        }
    } catch (e) {
        console.error("Logger Error:", e);
    }
    logEntry.classification = classification;

    requestLogs.unshift(logEntry);
    if (requestLogs.length > 50) requestLogs.pop();

    next();
});

// Routes
app.use('/api', routes);

// Monitoring Endpoint
app.get('/api/monitoring/logs', (req, res) => {
    res.json(requestLogs);
});

app.listen(PORT, () => {
    console.log(`Patched Backend running on http://localhost:${PORT}`);
});
