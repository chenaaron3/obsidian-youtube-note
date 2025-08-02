// Background script for Obsidian Note Creator Chrome Extension
import { extractVideoDataFromTab } from './utils.js';

// Listen for the hotkey command
chrome.commands.onCommand.addListener(async (command) => {
  console.log("🎯 Command received:", command);

  if (command === "quick-clip") {
    await openClipperMenuInLoadingMode();
  } else if (command === "open-clipper") {
    await openClipperMenu();
  }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  console.log("📨 Message received from popup:", message);

  if (message.type === "GET_VIDEO_DATA") {
    console.log("🎯 Extracting video data for popup...");

    extractVideoDataFromTab()
      .then((videoData) => {
        console.log("✅ Video data extracted successfully:", videoData);
        sendResponse({ success: true, videoData });
      })
      .catch((error) => {
        console.error("💥 Error extracting video data:", error);
        sendResponse({ success: false, error: error.message });
      });
    return true; // Keep the message channel open for async response
  }
});

// Function to open clipper menu (popup)
async function openClipperMenu() {
  try {
    console.log("🎯 Opening clipper menu...");

    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (tab.id && tab.url?.includes("youtube.com")) {
      try {
        // Open the popup programmatically
        await chrome.action.openPopup();
        console.log("✅ Clipper menu opened");
      } catch (popupError) {
        console.warn("⚠️ Could not open popup programmatically:", popupError);
        showNotification(
          "Could not open popup. Please click the extension icon manually.",
          "error"
        );
      }
    } else {
      showNotification(
        "Please navigate to a YouTube video to use the clipper",
        "error"
      );
    }
  } catch (error) {
    console.error("💥 Error opening clipper menu:", error);
    showNotification("Error opening clipper menu", "error");
  }
}

// Function to open clipper menu in loading mode (for quick-clip command)
async function openClipperMenuInLoadingMode() {
  try {
    console.log("🎯 Opening clipper menu in loading mode...");

    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    console.log("📋 Current tab:", {
      id: tab?.id,
      url: tab?.url,
      title: tab?.title,
    });

    if (tab.id && tab.url?.includes("youtube.com")) {
      // Store a flag to indicate loading mode
      await chrome.storage.local.set({ popupLoadingMode: true });
      console.log("💾 Loading mode flag set");

      // Small delay to ensure storage is set before opening popup
      await new Promise((resolve) => setTimeout(resolve, 50));

      try {
        // Try to open the popup programmatically
        console.log("🔧 Attempting to open popup...");
        await chrome.action.openPopup();
        console.log("✅ Clipper menu opened in loading mode");
      } catch (popupError) {
        console.warn("⚠️ Could not open popup programmatically:", popupError);
        // Fail silently - user can click the extension icon manually
      }
    } else {
      console.log("❌ Not on YouTube page:", tab?.url);
      showNotification(
        "Please navigate to a YouTube video to use the clipper",
        "error"
      );
    }
  } catch (error) {
    console.error("💥 Error opening clipper menu in loading mode:", error);
    showNotification("Error opening clipper menu", "error");
  }
}

// Function to show notifications to user
function showNotification(
  message: string,
  type: "info" | "success" | "error" = "info"
) {
  console.log(`🔔 Notification (${type}):`, message);

  // You can enhance this to show actual browser notifications
  // For now, just log to console
  if (type === "error") {
    console.error("❌ Error:", message);
  } else if (type === "success") {
    console.log("✅ Success:", message);
  } else {
    console.log("ℹ️ Info:", message);
  }
}

// Register protocol handler on extension installation (like official Web Clipper)
chrome.runtime.onInstalled.addListener((details) => {
  console.log("📦 Extension installed/updated:", details.reason);

  if (details.reason === "install") {
    console.log("🎉 First time installation - registering protocol handler");

    // Create a registration page that will handle the protocol
    const registrationScript = `
      <!DOCTYPE html>
      <html>
      <head><title>Obsidian Protocol Registration</title></head>
      <body>
        <script>
          // Register the extension as a protocol handler
          try {
            navigator.registerProtocolHandler('obsidian', 
              chrome.runtime.getURL('') + '?url=%s', 
              'Obsidian Note Creator');
            console.log('✅ Protocol handler registered');
          } catch (e) {
            console.log('ℹ️ Protocol handler registration not supported or already registered');
          }
        </script>
      </body>
      </html>
    `;

    // Create a data URL and open it briefly
    const dataUrl =
      "data:text/html;charset=utf-8," + encodeURIComponent(registrationScript);
    chrome.tabs.create({ url: dataUrl, active: false }, (tab) => {
      if (tab.id !== undefined) {
        setTimeout(() => {
          chrome.tabs.remove(tab.id as number);
          console.log("✅ Protocol handler registration completed");
        }, 1000);
      }
    });
  }
});
