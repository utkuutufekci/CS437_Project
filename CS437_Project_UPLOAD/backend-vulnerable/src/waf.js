
// Generic WAF with Pattern-Based Signatures
// Vulnerability: Can be bypassed by obfuscation or specific payloads not in the blocklist.
// E.g. 'UnIoN' might be blocked if 'i' flag is used, but 'UNION/**/SELECT' might pass 
// if the regex expects spaces.
const blockList = [
    /\bUNION\b/i,
    /\bSELECT\b/i,
    /\bDROP\b/i,
    /\bINSERT\b/i,
    /\bDELETE\b/i,
    /\bUPDATE\b/i,
    /--/, // Comments
    /;/   // Stacking queries
];

function wafMiddleware(req, res, next) {
    const data = JSON.stringify(req.body) + JSON.stringify(req.query) + JSON.stringify(req.params);

    for (const pattern of blockList) {
        if (pattern.test(data)) {
            console.log(`[WAF] Blocked malicious request: Pattern ${pattern} found in ${data}`);
            return res.status(403).json({
                error: "Malicious input detected!",
                message: "Your request was blocked by the Web Application Firewall."
            });
        }
    }
    next();
}

module.exports = wafMiddleware;
