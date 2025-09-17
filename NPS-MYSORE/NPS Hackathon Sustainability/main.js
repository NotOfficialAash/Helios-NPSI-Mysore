// Fetch the current active tab's URL
function getCurrentTabUrl(callback) {
  chrome.tabs.query({"active": true, "currentWindow": true}, function (tabs) {
    const tab = tabs[0];
    const url = tab.url;
    console.log("Current Tab URL:", url);
    callback(url);
  });
}

// Use the URL (e.g., show in popup, fetch breakdowns, etc.)
getCurrentTabUrl((url) => {
  // Example: display it somewhere in the popup (optional)
  const header = document.querySelector("");
  header.innerText = "🌐 " + new URL(url).hostname;
});

document.addEventListener("DOMContentLoaded", () => {
  new JustGage({
    id: "overallGauge",
    value: 76,
    min: 0,
    max: 100,
    hideInnerShadow: true,
    levelColorsGradient: true,
    levelColors: ["#00c853", "#ffeb3b", "#d50000"],
    valueFontColor: "#aaffaa",    
    labelFontColor: "#66ff99",   
    pointer: true,
    gaugeWidthScale: 0.6,
    customSectors: [
      { color: "#00c853", lo: 70, hi: 100 },
      { color: "#ffeb3b", lo: 40, hi: 70 },
      { color: "#d50000", lo: 0, hi: 40 },
    ]
  });

  new JustGage({
    id: "waterGauge",
    value: 54,
    min: 0,
    max: 100,
    hideInnerShadow: true,
    levelColorsGradient: true,
    levelColors: ["#0091ea", "#ffeb3b", "#f44336"],
    valueFontColor: "#aaffaa",    
    labelFontColor: "#66ff99",
    pointer: true,
    gaugeWidthScale: 0.6,
    customSectors: [
      { color: "#0091ea", lo: 70, hi: 100 },
      { color: "#ffeb3b", lo: 40, hi: 70 },
      { color: "#f44336", lo: 0, hi: 40 },
    ]
  });

  new JustGage({
    id: "carbonGauge",
    value: 36,
    min: 0,
    max: 100,
    hideInnerShadow: true,
    levelColorsGradient: true,
    levelColors: ["#64dd17", "#ffc107", "#e53935"],
    valueFontColor: "#aaffaa",    
    labelFontColor: "#66ff99",
    pointer: true,
    gaugeWidthScale: 0.6,
    customSectors: [
      { color: "#64dd17", lo: 70, hi: 100 },
      { color: "#ffc107", lo: 40, hi: 70 },
      { color: "#e53935", lo: 0, hi: 40 },
    ]
  });
});
