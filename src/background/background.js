// background/background.js
// Service worker – handles tab queries and profile relay.

chrome.runtime.onInstalled.addListener(() => {
  console.log('[JobFill] Extension installed.');
});

// Relay messages from popup → active tab content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'RELAY_TO_TAB') {
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      if (!tab) return sendResponse({ error: 'No active tab' });
      chrome.tabs.sendMessage(tab.id, message.payload, (response) => {
        sendResponse(response || { error: chrome.runtime.lastError?.message });
      });
    });
    return true;
  }
});
