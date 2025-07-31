// Content script for injecting the overlay into YouTube pages
import './overlay.tsx';

console.log("🎬 Obsidian Note Creator content script loaded");

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === "showOverlay" && message.videoData) {
    // The overlay component will handle this message
    console.log("📨 Received showOverlay message:", message.videoData);
    sendResponse({ success: true });
  }
});
