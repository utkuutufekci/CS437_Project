const fs = require('fs');
const path = require('path');
const { parseVulnerableXML } = require('./src/xmlHelper');

async function test() {
    console.log("--- Testing XXE Parser ---");
    const svgPath = path.resolve(__dirname, '../demo-xxe.svg');
    console.log(`Reading SVG from: ${svgPath}`);

    if (!fs.existsSync(svgPath)) {
        console.error("Error: demo-xxe.svg not found!");
        return;
    }

    const content = fs.readFileSync(svgPath, 'utf8');
    console.log("Content Preview:", content.substring(0, 100));

    try {
        const result = await parseVulnerableXML(content);
        console.log("\n--- Parse Result ---");
        console.log("Description:", result.description);

        if (result.description && result.description.includes("extensions")) { // win.ini usually has [extensions] or similar
            console.log("SUCCESS: Win.ini content detected!");
        } else if (result.description && result.description.includes("File not found")) {
            console.log("FAILURE: Parser reported file not found.");
        } else {
            console.log("RESULT: ", result.description);
        }

    } catch (e) {
        console.error("CRASH:", e);
    }
}

test();
