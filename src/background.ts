// Background script for Obsidian Note Creator Chrome Extension
import {
    createNoteData, createObsidianURI, extractVideoDataFromTab, loadSettings
} from './utils.js';

// Listen for the hotkey command
chrome.commands.onCommand.addListener(async (command) => {
  console.log("🎯 Command received:", command);

  if (command === "quick-clip") {
    await createObsidianNote();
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

async function createObsidianNote() {
  try {
    console.log("🚀 Starting note creation...");

    // Extract video data from active tab
    const videoData = await extractVideoDataFromTab();

    if (videoData) {
      console.log("✅ Successfully extracted video data:", videoData);

      // Load settings and create note data
      const settings = await loadSettings();
      const noteData = createNoteData(videoData, settings);

      console.log("📄 Final note data:", {
        filename: noteData.filename,
        noteDataLength: noteData.content.length,
      });

      // Create note directly
      await createNoteWithURI(noteData.filename, noteData.content);
    } else {
      console.log(
        "🌐 Not on YouTube or could not extract data, using default content"
      );

      // Create default note for non-YouTube pages
      const defaultContent = `# Web Page Note

**URL:** ${
        (await chrome.tabs.query({ active: true, currentWindow: true }))[0]
          ?.url || "Unknown"
      }
**Title:** ${
        (await chrome.tabs.query({ active: true, currentWindow: true }))[0]
          ?.title || "Unknown Page"
      }
**Date:** ${new Date().toISOString().split("T")[0]}

## Notes

[Your notes here]

---
*Created by Obsidian Note Creator Extension*`;

      await createNoteWithURI("note.md", defaultContent);
    }
  } catch (error) {
    console.error("💥 Error creating note:", error);
    console.error("💥 Error stack:", (error as Error).stack);

    // Fallback to basic note creation
    try {
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (tabs[0]) {
        const fallbackContent = `# Error Note

**URL:** ${tabs[0].url || "Unknown"}
**Title:** ${tabs[0].title || "Unknown Page"}
**Date:** ${new Date().toISOString().split("T")[0]}

## Notes

Error occurred while creating note.

---
*Created by Obsidian Note Creator Extension*`;

        await createNoteWithURI("error-note.md", fallbackContent);
      }
    } catch (fallbackError) {
      console.error("💥 Fallback also failed:", fallbackError);
    }
  }
}

// Function to open clipper menu (popup)
async function openClipperMenu() {
  try {
    console.log("🎯 Opening clipper menu...");

    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (tab.id && tab.url?.includes("youtube.com")) {
      // Open the popup programmatically
      await chrome.action.openPopup();
      console.log("✅ Clipper menu opened");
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

// Direct Obsidian launch function (like official Web Clipper)
async function createNoteWithURI(filename: string, content: string) {
  try {
    console.log("🔗 Creating note with direct Obsidian launch...");

    // Load settings and create URI
    const settings = await loadSettings();
    const noteData = { filename, content };
    const uri = createObsidianURI(noteData, settings);

    console.log("🔗 Obsidian URI:", uri);

    // Use the same mechanism as official Web Clipper
    console.log("🚀 Launching Obsidian with direct assignment...");

    // This is the key: direct window.location assignment
    // The official Web Clipper uses this approach
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]?.id) {
      await chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: (obsidianUri: string) => {
          // Create a temporary link and click it
          const link = document.createElement("a");
          link.href = obsidianUri;
          link.style.display = "none";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        },
        args: [uri],
      });
    }

    showNotification("✅ Note created successfully!", "success");
  } catch (error) {
    console.error("💥 Error with direct launch:", error);

    // Fallback to tab creation method
    console.log("🔄 Falling back to tab creation...");
    try {
      const settings = await loadSettings();
      const noteData = { filename, content };
      const uri = createObsidianURI(noteData, settings);

      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (tabs[0]?.id) {
        chrome.tabs.create({ url: uri, active: false }, (tab) => {
          console.log("📄 Created fallback tab:", tab.id);
          if (tab.id !== undefined) {
            setTimeout(() => {
              chrome.tabs.remove(tab.id as number);
              console.log("🗑️ Closed fallback tab");
            }, 100);
          }
        });
      }
      showNotification("📝 Note created with fallback method", "info");
    } catch (fallbackError) {
      console.error("💥 Fallback also failed:", fallbackError);
      showNotification("❌ Failed to create note", "error");
    }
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
