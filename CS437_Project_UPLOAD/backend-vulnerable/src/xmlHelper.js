const fs = require('fs');
const path = require('path');

// SIMULATED XXE PARSER
// Native XML parsers that are vulnerable often require C++ compilation (libxmljs).
// To ensure this project works out-of-the-box on Windows without compilation tools,
// we simulate the vulnerability logic programmatically.
// This parses patterns like <!ENTITY name SYSTEM "file:///..."> and expands them.

function parseVulnerableXML(xmlString) {
    return new Promise((resolve, reject) => {
        try {
            let processedXML = xmlString;

            // 1. Find DTD entities: <!ENTITY name SYSTEM "URI">
            // Regex captures: 1=Name, 2=URI
            const entityRegex = /<!ENTITY\s+([\w-]+)\s+SYSTEM\s+["']([^"']+)["']\s*>/g;
            let match;
            const entities = {};

            while ((match = entityRegex.exec(xmlString)) !== null) {
                const name = match[1];
                let uri = match[2];

                console.log(`[XXE Parser] Found External Entity: ${name} -> ${uri}`);

                try {
                    // Handle file protocol
                    if (uri.startsWith('file:///')) {
                        uri = uri.replace('file:///', ''); // Simple fix for windows paths might need more
                        if (process.platform === 'win32' && uri.length > 2 && uri[1] === ':') {
                            // clean path (e.g. c:/windows...)
                        } else if (process.platform === 'win32' && uri.startsWith('c:') || uri.startsWith('C:')) {
                            // already absolute
                        }
                    }

                    // Read the file content
                    // WARNING: This is the intentional vulnerability!
                    if (fs.existsSync(uri)) {
                        const content = fs.readFileSync(uri, 'utf8');
                        entities[name] = content;
                    } else {
                        entities[name] = `[File not found: ${uri}]`;
                    }
                } catch (err) {
                    entities[name] = `[Error reading file: ${err.message}]`;
                }
            }

            // 2. Replace entities in the content: &name;
            // This is a naive replacement for demonstration
            for (const [name, content] of Object.entries(entities)) {
                // Determine where to inject. We replace &name; occurrences
                const usageRegex = new RegExp(`&${name};`, 'g');
                processedXML = processedXML.replace(usageRegex, content);
            }

            // 3. Convert to JSON for the application to use
            // We use specific simple regex to extract data for our app's specific fields
            // (Simulating what a real parser would output)
            const result = {};

            // Extract typical fields we expect in our app
            // Example: <status><id>1</id>...</status>
            const extract = (tag) => {
                const match = new RegExp(`<${tag}>(.*?)</${tag}>`, 's').exec(processedXML);
                return match ? match[1] : null;
            };

            result.root = processedXML; // Keep raw for debugging
            result.description = extract('description');
            result.dimensions = extract('dimensions'); // for SVG
            result.command = extract('command');
            result.text = processedXML; // fallback

            resolve(result);

        } catch (e) {
            reject(e);
        }
    });
}

module.exports = { parseVulnerableXML };
