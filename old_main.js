document.addEventListener('DOMContentLoaded', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    console.log("Tabs array:", tabs); // debug

    if (tabs.length > 0) {
      const url = tabs[0].url;
      document.getElementById('url').textContent = url || "URL is undefined";
    } else {
      document.getElementById('url').textContent = "No active tab.";
    }
  });
});
