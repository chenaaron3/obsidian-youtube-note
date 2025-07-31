// Shared utilities for Obsidian Note Creator Chrome Extension

export interface VideoData {
  title: string;
  url: string;
  timestamp: string;
  currentTime: number;
  totalTime: number;
  author: string;
  published: string;
  description: string;
}

export interface Settings {
  template: string;
  vault: string;
  folder: string;
}

export interface NoteData {
  filename: string;
  content: string;
}

export const DEFAULT_SETTINGS: Settings = {
  template: `# {{title}}

**Source:** {{url}}
**Author:** {{author}}
**Published:** {{published}}
**Timestamp:** {{timestamp}}

## Notes

{{video}}

## Description

{{description}}`,
  vault: "",
  folder: "",
};

// Helper function for formatting time
export function formatTime(seconds: number): string {
  if (seconds === null || seconds === undefined || isNaN(seconds)) {
    return "00:00";
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  } else {
    return `${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }
}

// Sanitize filename for file system compatibility
export function sanitizeFilename(filename: string): string {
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

  return sanitized;
}

// Generate embedded video HTML
export function generateEmbeddedVideo(url: string, timestamp: number): string {
  return `![](${url}&t=${timestamp})`;
}

// Extract video data from YouTube page (executed in tab context)
export function extractVideoDataInline(): VideoData {
  console.log("🔍 Starting video data extraction...");

  // Helper function for formatting time (included inline since it's not available in the execution context)
  function formatTimeInline(seconds: number): string {
    if (seconds === null || seconds === undefined || isNaN(seconds)) {
      return "00:00";
    }

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    } else {
      return `${minutes.toString().padStart(2, "0")}:${secs
        .toString()
        .padStart(2, "0")}`;
    }
  }

  // Get video title
  const titleElement =
    document.querySelector("h1.ytd-video-primary-info-renderer") ||
    document.querySelector("h1.title") ||
    document.querySelector("h1");

  console.log("📺 Title element found:", !!titleElement);
  console.log("📺 Title element:", titleElement);

  const videoTitle = titleElement
    ? (titleElement.textContent || "").trim()
    : "Unknown Video";

  console.log("📺 Video title:", videoTitle);

  // Get current timestamp
  const videoElement = document.querySelector("video");
  console.log("🎬 Video element found:", !!videoElement);

  const currentTime = videoElement ? Math.floor(videoElement.currentTime) : 0;
  const totalTime = videoElement ? Math.floor(videoElement.duration) : 0;

  console.log("⏰ Current time:", currentTime);
  console.log("⏰ Total time:", totalTime);

  // Format timestamp
  const timestamp = formatTimeInline(currentTime);

  // Get video URL with current timestamp
  const baseUrl = window.location.href.split("&t=")[0]; // Remove existing timestamp if any
  const videoUrl = currentTime > 0 ? `${baseUrl}&t=${currentTime}` : baseUrl;

  console.log("🔗 Video URL:", videoUrl);

  // Extract author
  const authorElement = document.querySelector(
    "a.ytd-video-owner-renderer, ytd-channel-name a"
  );
  console.log("👤 Author element found:", !!authorElement);

  const author = authorElement?.textContent?.trim() || "Unknown Author";
  console.log("👤 Author:", author);

  // Extract published date
  const publishedElement = document.querySelector(
    "span.ytd-video-primary-info-renderer, ytd-video-primary-info-renderer span"
  );
  console.log("📅 Published element found:", !!publishedElement);

  const published = publishedElement?.textContent?.trim() || "";
  console.log("📅 Published:", published);

  // Extract description
  const descriptionElement = document.querySelector(
    "#description, ytd-video-secondary-info-renderer #description"
  );
  console.log("📝 Description element found:", !!descriptionElement);

  const description = descriptionElement?.textContent?.trim() || "";
  console.log("📝 Description length:", description.length);

  const result = {
    title: videoTitle,
    url: videoUrl,
    timestamp,
    currentTime,
    totalTime,
    author,
    published,
    description,
  };

  console.log("✅ Extracted video data:", result);
  return result;
}

// Process template with video data
export function processTemplate(
  template: string,
  videoData: VideoData
): string {
  let content = template;

  // Replace template variables
  content = content.replace(/\{\{title\}\}/g, videoData.title);
  content = content.replace(/\{\{url\}\}/g, videoData.url);
  content = content.replace(
    /\{\{date\}\}/g,
    new Date().toISOString().split("T")[0]
  );
  content = content.replace(/\{\{timestamp\}\}/g, videoData.timestamp);
  content = content.replace(
    /\{\{totalTime\}\}/g,
    formatTime(videoData.totalTime)
  );
  content = content.replace(
    /\{\{currentTime\}\}/g,
    formatTime(videoData.currentTime)
  );
  content = content.replace(/\{\{author\}\}/g, videoData.author);
  content = content.replace(/\{\{published\}\}/g, videoData.published);
  content = content.replace(/\{\{description\}\}/g, videoData.description);
  content = content.replace(
    /\{\{video\}\}/g,
    generateEmbeddedVideo(videoData.url, videoData.currentTime)
  );

  return content;
}

// Create note data from video data and settings
export function createNoteData(
  videoData: VideoData,
  settings: Settings
): NoteData {
  const safeTitle = sanitizeFilename(videoData.title);
  const filename = `${safeTitle}-${videoData.currentTime}`;
  const content = processTemplate(settings.template, videoData);

  return { filename, content };
}

// Load settings from chrome storage
export async function loadSettings(): Promise<Settings> {
  const result = await chrome.storage.sync.get(["template", "vault", "folder"]);
  return {
    template: result.template || DEFAULT_SETTINGS.template,
    vault: result.vault || DEFAULT_SETTINGS.vault,
    folder: result.folder || DEFAULT_SETTINGS.folder,
  };
}

// Create Obsidian URI from note data and settings
export function createObsidianURI(
  noteData: NoteData,
  settings: Settings
): string {
  const encodedFilename = encodeURIComponent(noteData.filename);
  const encodedData = encodeURIComponent(noteData.content);

  let uri = `obsidian://new?name=${encodedFilename}&content=${encodedData}`;

  // Add vault parameter if specified
  if (settings.vault) {
    uri += `&vault=${encodeURIComponent(settings.vault)}`;
  }

  // Add file parameter for folder path if specified
  if (settings.folder) {
    const folderPath = settings.folder.replace(/\/$/, ""); // Remove trailing slash
    const fullPath = `${folderPath}/${noteData.filename}`;
    uri = `obsidian://new?file=${encodeURIComponent(
      fullPath
    )}&content=${encodedData}`;
    if (settings.vault) {
      uri += `&vault=${encodeURIComponent(settings.vault)}`;
    }
  }

  return uri;
}

// Extract video data from active tab
export async function extractVideoDataFromTab(): Promise<VideoData | null> {
  try {
    console.log("🔍 Starting extractVideoDataFromTab...");

    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    console.log("📄 Active tab:", tab);

    if (!tab.id || !tab.url?.includes("youtube.com")) {
      console.log("❌ Not on YouTube or no tab ID");
      return null;
    }

    console.log("✅ On YouTube, executing script...");

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractVideoDataInline,
    });

    console.log("📊 Script execution results:", results);

    if (results && results[0]?.result) {
      console.log("✅ Video data extracted:", results[0].result);
      return results[0].result as VideoData;
    }

    console.log("❌ No results from script execution");
    return null;
  } catch (error) {
    console.error("💥 Error extracting video data:", error);
    return null;
  }
}
