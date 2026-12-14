
import "dotenv/config";

import {
    configure,
    getAvailability
} from "railkit";

async function testAvailability() {

    try {

        const apiKey = process.env.RAILKIT_API_KEY?.trim();

        if (!apiKey) {
            throw new Error("RailKit API key not found");
        }

        // Configure RailKit SDK
        configure(apiKey);

        console.log("🚆 Checking seat availability...");

        const result = await getAvailability(
            "03293",
            "PNBE",
            "ANVT",
            "20-11-2026",
            "SL",
            "GN"
        );

        console.log(
            "✅ Availability response:"
        );
        console.log("Result type:", typeof result);
console.log("Result success:", result?.success);
console.log("Result keys:", Object.keys(result || {}));

        console.log(
            JSON.stringify(result, null, 2)
        );

    } catch (error) {

        console.error(
            "❌ RailKit SDK Error:",
            error.message
        );

    }
}

testAvailability();
