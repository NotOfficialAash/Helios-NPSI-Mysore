// =============================================================================
// Application: Ecosis
// File: popup.js
// Author(s):
//     - V Ryan Saket Reddy.
//     - Aashrith Srinivasa.
// Description:
//     Handles core popup logic for the Ecosis browser extension.
//     Initializes sustainability gauges, fetches backend scores,
//     updates UI, and validates the active browser tab URL.
// =============================================================================



// Helper to get the Current Active Tab
async function getCurrentTab() {
    const queryOptions = { active : true, lastFocusedWindow : true };
    const [tab] = await chrome.tabs.query(queryOptions);
    const url = tab?.url || tab?.pendingUrl || "";
    return url;    
}


// Create global instances of gauges
let overallGauge, waterGauge, carbonGauge;

function initGauges  (data) {
    const gaugeConfig = {
        min: 0,
        max: 100,
        hideInnerShadow: true,
        levelColorsGradient: true,
        levelColors: ["#00c853", "#ffeb3b", "#d50000"],   
        pointer: true,
        gaugeWidthScale: 0.6,
        customSectors: [
            { color: "#00c853", lo: 70, hi: 100 },
            { color: "#ffeb3b", lo: 40, hi: 70 },
            { color: "#d50000", lo: 0, hi: 40 },
        ]
    };

    overallGauge = new JustGage({ id : "overall-gauge", value : 0, label : "Loading...", ...gaugeConfig });
    waterGauge = new JustGage({ id : "water-gauge", value : 0, label : "Loading...", ...gaugeConfig });
    carbonGauge = new JustGage({ id : "carbon-gauge", value : 0, label : "Loading...", ...gaugeConfig });
}


// Update gauges
function updateGauges(data) {
    overallGauge.refresh(data.overall ?? 0);
    overallGauge.txtLabel.attr({ text : "Overall Sustainability" });

    waterGauge.refresh(data.water ?? 0);
    waterGauge.txtLabel.attr({ text : "Water Sustainability" });

    carbonGauge.refresh(data.carbon ?? 0);
    carbonGauge.txtLabel.attr({ text : "Carbon Sustainability" });
}


// Show Errors
function showErrorGauges (label = "error") {
    overallGauge.refresh(0);
    overallGauge.txtLabel.attr({ text : label });

    waterGauge.refresh(0);
    waterGauge.txtLabel.attr({ text : label });

    carbonGauge.refresh(0);
    carbonGauge.txtLabel.attr({ text : label });
}


// Main Popup Logic
document.addEventListener("DOMContentLoaded", async () => {
    initGauges();

    try {
        // Get the Active Tab URL
        const url = await getCurrentTab();
        if (!url) {
            console.warn("No URL Found For Active Tab");
            showErrorGauges("No URL");
            return;
        }

        // Only process HTTPS/HTTP URLs
        if (!/^https?:\/\//.test(url)) {
            console.warn("Unsupported URL Scheme: ", url);
            showErrorGauges("Invalid URL");
            return;
        }

        console.log("Active Tab URL: ", url);


        // Fetch Sustainability Scores from Backend
        const backendURL = "http://127.0.0.1:8000/getscore";
        const response = await fetch(backendURL, {
            method : "POST",
            headers : { "Content-Type" : "application/json" },
            body : JSON.stringify({ url })
        });


        if (!response.ok) {
            throw new Error(`Backend Error: ${response.status}`);
        }

        const data = await response.json();
        console.log("Backend Response: ", data);

        updateGauges(data);
    }
    
    catch (error) {
        console.error("ERROR: ", error);
        showErrorGauges("ERROR!! Check Console.")
    }
});