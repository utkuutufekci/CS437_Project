// SECURE XML PARSER
// This implementation explicitly disallows DTDs (Document Type Definitions)
// which are the vector for XXE.

function parseSafeXML(xmlString) {
    return new Promise((resolve, reject) => {
        try {
            // SECURITY CHECK:
            // Detect payload containing DTDs
            if (xmlString.includes("<!DOCTYPE") || xmlString.includes("<!ENTITY")) {
                return reject(new Error("Security Error: DTDs are not allowed in this secure parser."));
            }

            // If safe, we proceed with parsing (simulated for consistency)
            // In a real app, use a library configured with { noEnt: true, noDtd: true }

            const result = {};

            const extract = (tag) => {
                const match = new RegExp(`<${tag}>(.*?)</${tag}>`, 's').exec(xmlString);
                return match ? match[1] : null;
            };

            result.root = xmlString;
            result.description = extract('description');
            result.dimensions = extract('dimensions');
            result.command = extract('command');
            result.text = xmlString;

            resolve(result);

        } catch (e) {
            reject(e);
        }
    });
}

module.exports = { parseSafeXML };
