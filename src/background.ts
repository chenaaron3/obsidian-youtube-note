// Background script for Obsidian Note Creator Chrome Extension

// Listen for the hotkey command
chrome.commands.onCommand.addListener(async (command) => {
  if (command === "create-note") {
    await createObsidianNote();
  }
});

async function createObsidianNote() {
  try {
    console.log("🚀 Starting note creation...");

    // Get the active tab to check if we're on YouTube
    // Try multiple query approaches to ensure we get the active tab
    let tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    console.log("📋 Found tabs (method 1):", tabs.length);

    if (!tabs || tabs.length === 0) {
      // Try alternative query method
      console.log("🔄 Trying alternative tab query method...");
      tabs = await chrome.tabs.query({ active: true });
      console.log("📋 Found tabs (method 2):", tabs.length);
    }

    if (!tabs || tabs.length === 0) {
      // Try getting all tabs and find the active one
      console.log("🔄 Trying to get all tabs...");
      const allTabs = await chrome.tabs.query({});
      console.log("📋 Total tabs found:", allTabs.length);

      // Find the active tab manually
      tabs = allTabs.filter((tab) => tab.active);
      console.log("📋 Active tabs found:", tabs.length);
    }

    if (!tabs || tabs.length === 0) {
      console.error("❌ No active tabs found after multiple attempts");
      throw new Error("No active tabs found");
    }

    const activeTab = tabs[0];
    console.log("📄 Active tab:", {
      id: activeTab.id,
      url: activeTab.url,
      title: activeTab.title,
      active: activeTab.active,
      windowId: activeTab.windowId,
    });

    if (!activeTab.url) {
      console.error("❌ Active tab has no URL");
      throw new Error("Active tab has no URL");
    }

    let noteData = "Hello World"; // Default content
    let filename = "note.md"; // Default filename
    let videoData: any = null;

    // If we're on YouTube, try to get video info
    if (activeTab.url && activeTab.url.includes("youtube.com/watch")) {
      console.log("🎥 Detected YouTube video, attempting to extract data...");

      try {
        // Execute script directly in the tab to extract video data
        console.log("📨 Executing video data extraction script...");
        const results = await chrome.scripting.executeScript({
          target: { tabId: activeTab.id! },
          func: extractVideoDataInline,
        });

        console.log("📨 Script execution results:", results);

        if (results && results[0] && results[0].result) {
          videoData = results[0].result;
          console.log("✅ Successfully extracted video data:", videoData);
          noteData = videoData.content;
          filename = videoData.filename;
        } else {
          console.log("⚠️ Script execution returned no results");
        }
      } catch (error) {
        console.log(
          "❌ Could not extract video data:",
          (error as Error).message
        );
        console.log("📝 Using default content");
      }
    } else {
      console.log("🌐 Not on YouTube, using default content");
    }

    console.log("📄 Final note data:", {
      filename,
      noteDataLength: noteData.length,
    });

    // Show overlay instead of directly creating note
    if (videoData && activeTab.id) {
      await showOverlay(activeTab.id, videoData);
    } else {
      // Fallback to direct note creation
      await createNoteWithURI(filename, noteData);
    }
  } catch (error) {
    console.error("💥 Error creating note:", error);
    console.error("💥 Error stack:", (error as Error).stack);

    // Try to get basic tab info as fallback
    try {
      console.log("🔄 Attempting fallback tab query...");
      const fallbackTabs = await chrome.tabs.query({});
      if (fallbackTabs && fallbackTabs.length > 0) {
        console.log("📋 Found", fallbackTabs.length, "tabs in fallback query");
        // Use the first tab as a last resort
        const fallbackTab = fallbackTabs[0];
        console.log("📄 Using fallback tab:", fallbackTab.url);

        if (fallbackTab.url && fallbackTab.url.includes("youtube.com/watch")) {
          console.log("🎥 Fallback: Detected YouTube video");
          const fallbackContent = `# YouTube Video Note

**URL:** ${fallbackTab.url}
**Title:** ${fallbackTab.title || "Unknown Video"}
**Date:** ${new Date().toISOString().split("T")[0]}

## Notes

[Your notes here]

---
*Created by Obsidian Note Creator Extension*`;

          await createNoteWithURI("youtube-note.md", fallbackContent);
        } else {
          console.log("🌐 Fallback: Not a YouTube video");
          const fallbackContent = `# Web Page Note

**URL:** ${fallbackTab.url}
**Title:** ${fallbackTab.title || "Unknown Page"}
**Date:** ${new Date().toISOString().split("T")[0]}

## Notes

[Your notes here]

---
*Created by Obsidian Note Creator Extension*`;

          await createNoteWithURI("note.md", fallbackContent);
        }
      }
    } catch (fallbackError) {
      console.error("💥 Fallback also failed:", fallbackError);
    }
  }
}

// Function to extract video data inline (executed in the tab context)
async function extractVideoDataInline() {
  console.log("🎬 Starting inline video data extraction...");

  // Helper function for formatting time (defined within the main function)
  function formatTime(seconds: number): string {
    console.log("🕐 formatTime called with:", seconds);

    if (seconds === null || seconds === undefined || isNaN(seconds)) {
      console.log("⚠️ Invalid seconds value:", seconds);
      return "00:00";
    }

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    console.log("🕐 Time components:", { hours, minutes, secs });

    let formattedTime: string;
    if (hours > 0) {
      formattedTime = `${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    } else {
      formattedTime = `${minutes.toString().padStart(2, "0")}:${secs
        .toString()
        .padStart(2, "0")}`;
    }

    console.log("🕐 Formatted time result:", formattedTime);
    return formattedTime;
  }

  try {
    // Get video title
    console.log("📝 Looking for video title...");
    const titleElement =
      document.querySelector("h1.ytd-video-primary-info-renderer") ||
      document.querySelector("h1.title") ||
      document.querySelector("h1");

    console.log("🔍 Title element found:", !!titleElement);
    if (titleElement) {
      console.log("📄 Title element text:", titleElement.textContent);
    }

    const videoTitle = titleElement
      ? (titleElement.textContent || "").trim()
      : "Unknown Video";
    console.log("🎯 Final video title:", videoTitle);

    // Get current timestamp
    console.log("⏰ Looking for video element...");
    const videoElement = document.querySelector("video");
    console.log("🎥 Video element found:", !!videoElement);

    if (videoElement) {
      console.log("📊 Video element properties:", {
        currentTime: videoElement.currentTime,
        duration: videoElement.duration,
        paused: videoElement.paused,
        readyState: videoElement.readyState,
      });
    }

    const currentTime = videoElement ? Math.floor(videoElement.currentTime) : 0;
    const totalTime = videoElement ? Math.floor(videoElement.duration) : 0;
    console.log("⏱️ Extracted times:", { currentTime, totalTime });

    // Format timestamp
    console.log("🕐 Formatting timestamps...");
    const timestamp = formatTime(currentTime);
    const totalTimestamp = formatTime(totalTime);
    console.log("⏰ Formatted timestamps:", { timestamp, totalTimestamp });

    // Get video URL with current timestamp
    console.log("🔗 Getting video URL with timestamp...");
    const baseUrl = window.location.href.split("&t=")[0]; // Remove existing timestamp if any
    const videoUrl = currentTime > 0 ? `${baseUrl}&t=${currentTime}` : baseUrl;
    console.log("🌐 Video URL with timestamp:", videoUrl);

    // Create filename from title
    console.log("📁 Creating filename...");

    // Sanitize filename for file system compatibility
    function sanitizeFilename(filename: string): string {
      console.log("🧹 Sanitizing filename:", filename);

      // Remove or replace invalid characters - more comprehensive approach
      let sanitized = filename
        .replace(/[\/\\:]/g, "-") // Replace slashes and colons with dashes FIRST
        .replace(/[<>"|?*]/g, "") // Remove other invalid Windows/Unix characters
        .replace(/[^\x00-\x7F]/g, "") // Remove non-ASCII characters
        .replace(/\s+/g, " ") // Replace multiple spaces with single space
        .trim(); // Remove leading/trailing spaces

      // Ensure filename is not too long (max 200 chars for safety)
      if (sanitized.length > 200) {
        sanitized = sanitized.substring(0, 200);
      }

      // Remove leading/trailing dots and dashes (can cause issues on some systems)
      sanitized = sanitized.replace(/^[.-]+|[.-]+$/g, "");

      // Ensure filename is not empty
      if (!sanitized || sanitized.length === 0) {
        sanitized = "youtube-video";
      }

      console.log("✅ Sanitized filename:", sanitized);
      return sanitized;
    }

    const safeTitle = sanitizeFilename(videoTitle);
    const filename = `${safeTitle}-${currentTime}`;
    console.log("📄 Final filename:", filename);

    // Create note content using template
    console.log("📝 Building note content with template...");

    // Get user settings
    const settings = await chrome.storage.sync.get({
      template: `# {{title}}

**Timestamp:** {{timestamp}} / {{totalTime}}
**URL:** {{url}}
**Date:** {{date}}

## Notes

`,
      vault: "",
      folder: "",
    });

    // Replace template variables
    let content = settings.template
      .replace(/\{\{title\}\}/g, videoTitle)
      .replace(/\{\{url\}\}/g, videoUrl)
      .replace(/\{\{date\}\}/g, new Date().toISOString().split("T")[0])
      .replace(/\{\{timestamp\}\}/g, timestamp)
      .replace(/\{\{totalTime\}\}/g, totalTimestamp)
      .replace(/\{\{currentTime\}\}/g, currentTime.toString());

    console.log("📄 Final note content length:", content.length);
    console.log("📄 Note content preview:", content.substring(0, 200) + "...");

    const result = {
      content: content,
      filename: filename,
      title: videoTitle,
      url: videoUrl,
      currentTime: currentTime,
      totalTime: totalTime,
      timestamp: timestamp,
      totalTimestamp: totalTimestamp,
    };

    console.log(
      "✅ Inline video data extraction completed successfully:",
      result
    );
    return result;
  } catch (error) {
    console.error("💥 Error in inline video data extraction:", error);
    return {
      content: "Error extracting video data: " + (error as Error).message,
      filename: "error-note.md",
      title: "Error",
      url: window.location.href,
      currentTime: 0,
      totalTime: 0,
      timestamp: "00:00",
      totalTimestamp: "00:00",
    };
  }
}

// Function to show overlay
async function showOverlay(tabId: number, videoData: any) {
  try {
    console.log("🎬 Showing overlay for video data:", videoData);

    // Send message to content script to show overlay
    await chrome.tabs.sendMessage(tabId, {
      action: "showOverlay",
      videoData: videoData,
    });

    console.log("✅ Overlay message sent successfully");
  } catch (error) {
    console.error("💥 Error showing overlay:", error);
    // Fallback to direct note creation
    await createNoteWithURI(videoData.filename, videoData.content);
  }
}

// Direct Obsidian launch function (like official Web Clipper)
async function createNoteWithURI(filename: string, content: string) {
  let uri = "";

  try {
    console.log("🔗 Creating note with direct Obsidian launch...");

    // Get user settings
    const settings = await chrome.storage.sync.get({
      template: `# {{title}}

**Timestamp:** {{timestamp}} / {{totalTime}}
**URL:** {{url}}
**Date:** {{date}}

## Notes

`,
      vault: "",
      folder: "",
    });

    const encodedData = encodeURIComponent(content);
    console.log("FILENAME", filename);
    const encodedFilename = encodeURIComponent(filename);

    // Build URI with optional vault and folder
    uri = `obsidian://new?name=${encodedFilename}&content=${encodedData}`;

    // Add vault parameter if specified
    if (settings.vault) {
      uri += `&vault=${encodeURIComponent(settings.vault)}`;
    }

    // Add file parameter for folder path if specified
    if (settings.folder) {
      const folderPath = settings.folder.replace(/\/$/, ""); // Remove trailing slash
      const fullPath = `${folderPath}/${filename}`;
      console.log("FULL PATH", fullPath);
      uri = `obsidian://new?file=${encodeURIComponent(
        fullPath
      )}&content=${encodedData}`;
      if (settings.vault) {
        uri += `&vault=${encodeURIComponent(settings.vault)}`;
      }
    }

    console.log("🔗 Obsidian URI:", uri);
    console.log("🔍 Debug - Original filename:", filename);
    console.log("🔍 Debug - Encoded filename:", encodedFilename);
    console.log("🔍 Debug - Settings:", {
      vault: settings.vault,
      folder: settings.folder,
    });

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
