# Obsidian Note Creator Chrome Extension

A Chrome extension that creates notes in Obsidian from YouTube videos using the hotkey `Cmd+Shift+Y` (Mac) or `Ctrl+Shift+Y` (Windows/Linux). The extension extracts video metadata and creates notes using the same mechanism as the official Obsidian Web Clipper.

## Features

- **Hotkey Support**: Press `Cmd+Shift+Y` to create a note instantly
- **Seamless Launch**: Same mechanism as official Obsidian Web Clipper
- **YouTube Integration**: Automatically extracts video title, current timestamp, and URL with timestamp when on YouTube
- **Direct Obsidian Launch**: Uses proven approach from official extension
- **Customizable Template**: Configurable note template with variables
- **Vault & Folder Support**: Specify target vault and folder for notes
- **Obsidian Integration**: Seamlessly integrates with your Obsidian vault

## Installation

### Method 1: Load Unpacked Extension (Recommended for Development)

1. **Download/Clone** this repository to your local machine
2. **Open Chrome** and go to `chrome://extensions/`
3. **Enable Developer Mode** by toggling the switch in the top right
4. **Click "Load unpacked"** and select the folder containing this extension
5. **Verify Installation**: You should see "Obsidian Note Creator" in your extensions list

### Method 2: Create Icons (Optional)

The extension references icon files that you can create or download:

- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

Place these in the extension folder for a complete look.

## How It Works

The extension creates notes in Obsidian using the **exact same mechanism** as the [official Obsidian Web Clipper](https://github.com/obsidianmd/obsidian-clipper):

### **Direct Obsidian Launch**

- **Same as official Web Clipper**: Uses `obsidian://` URIs with programmatic link clicks
- **Protocol handler registration**: Registers as handler during installation
- **Seamless operation**: One-time permission, then no dialogs
- **Proven approach**: Uses the official extension's proven method

## Permission System

### **First Time Setup**

When you first use the extension, Chrome will show a permission dialog (same as the official Web Clipper):

```
"A website wants to open this application"
[Allow] [Cancel]
```

**Click "Allow"** to grant permission. This permission will be remembered and you won't see the dialog again.

### **Why the Dialog Appears**

This is the **exact same dialog** that appears with the [official Obsidian Web Clipper](https://github.com/obsidianmd/obsidian-clipper). Chrome shows this dialog as a security measure when any extension tries to launch external applications.

### **How to Grant Permanent Permission**

1. **Click "Allow"** when the dialog appears
2. **Chrome will remember** this permission for future uses
3. **No more dialogs** will appear for this extension

This is the standard security model used by all browser extensions that launch external applications, including the official Obsidian Web Clipper.

## Configuration

### Accessing Options

1. **Open Chrome** and go to `chrome://extensions/`
2. **Find "Obsidian Note Creator"** in your extensions list
3. **Click "Details"** or the **three dots menu**
4. **Click "Extension options"** to open the configuration page

### Template Configuration

The extension uses a customizable template for note creation. You can use the following variables:

- `{{title}}` - YouTube video title
- `{{url}}` - Video URL with current timestamp
- `{{date}}` - Current date (YYYY-MM-DD format)
- `{{timestamp}}` - Current video timestamp (formatted as MM:SS)
- `{{totalTime}}` - Total video duration (formatted as MM:SS)
- `{{currentTime}}` - Current video timestamp in seconds

### Default Template

```
# {{title}}

**Timestamp:** {{timestamp}} / {{totalTime}}
**URL:** {{url}}
**Date:** {{date}}

## Notes

```

### Vault & Folder Settings

- **Vault Name**: Specify your Obsidian vault name (leave empty for default)
- **Folder Path**: Optional folder path within your vault (e.g., "YouTube Notes" or "Notes/YouTube")

## Obsidian Setup

### Required: Advanced URI Plugin

The extension uses the Advanced URI plugin to create notes in Obsidian.

1. **Open Obsidian**
2. Go to **Settings** → **Community plugins**
3. **Turn off Safe mode** if enabled
4. **Browse** and search for "Advanced URI"
5. **Install** and **Enable** the plugin
6. The plugin works automatically - no additional configuration needed

## Usage

### Basic Usage

1. **Press `Cmd+Shift+Y`** (Mac) or `Ctrl+Shift+Y` (Windows/Linux)
2. The extension will create a note in your Obsidian vault
3. Check the console for status messages

### YouTube Integration

1. **Navigate to any YouTube video**
2. **Play the video** and pause at the desired timestamp
3. **Press `Cmd+Shift+Y`**
4. The extension will create a note with:
   - Video title
   - Current timestamp
   - Video URL
   - Current date
   - Template for your notes

### Note Format

The extension creates notes in this format:

```markdown
# Video Title

**Timestamp:** 05:30 / 12:45
**URL:** https://youtube.com/watch?v=...
**Date:** 2024-01-15

## Notes

[Your notes here]

---

_Created by Obsidian Note Creator Extension_
```

## Chrome Extension Localhost Access

**Yes, Chrome extensions can access localhost!** However, there are specific requirements:

### ✅ **What's Supported:**

- **HTTP localhost**: `http://localhost:*` - ✅ **Supported**
- **HTTPS localhost**: `https://localhost:*` - ✅ **Supported** (with valid SSL)
- **Custom ports**: Any port on localhost - ✅ **Supported**

### 📋 **Requirements:**

1. **Host permissions** in `manifest.json` (already configured)
2. **Proper CORS handling** by the local server
3. **Valid SSL certificate** for HTTPS (if using HTTPS)

### 🔧 **Why HTTP is Recommended:**

- **Local REST API plugin** typically runs on HTTP
- **No SSL certificate** required
- **Simpler setup** and debugging
- **Better compatibility** with local development

## Troubleshooting

### Extension Not Working

- Check that the extension is enabled in `chrome://extensions/`
- Verify that the hotkey is not conflicting with other extensions
- Check Chrome's console for any error messages

### Local REST API Issues

- **Plugin not installed**: Install the Local REST API plugin in Obsidian
- **Plugin not enabled**: Enable the plugin in Obsidian settings
- **Wrong port**: Check the port in Local REST API settings (default: 27123)
- **Firewall blocking**: Ensure localhost:27123 is not blocked
- **Obsidian not running**: Make sure Obsidian is open and running
- **API key not set**: The extension will prompt you for an API key on first use
- **Invalid API key**: Check that the API key matches the one in Local REST API settings
- **401 Unauthorized**: Your API key is invalid or expired - try setting it again
- **"Failed to fetch" error**:
  - Check if Obsidian is running with Local REST API enabled
  - Verify the API is running on port 27123
  - Try accessing `http://localhost:27123/vault/` in your browser
  - Check if your firewall is blocking localhost connections
  - Ensure the extension has permission to access localhost
  - Run `debugLocalhostAccess()` in the console for detailed diagnostics

### Fallback to URI Method

If the REST API fails, the extension will automatically fall back to the URI method:

- You'll see a browser tab open with the Obsidian URI
- This requires the Advanced URI plugin to be installed
- Check the console for fallback messages

### YouTube Data Not Extracting

- Make sure you're on a YouTube video page (URL contains `youtube.com/watch`)
- Refresh the page and try again
- Check that the video is playing or has loaded

## Development

### File Structure

```
obsidian-note/
├── manifest.json      # Extension configuration
├── background.js      # Background script (handles hotkeys and API calls)
├── README.md          # This file
└── icon*.png          # Extension icons (optional)
```

### API Endpoints Used

- `POST http://localhost:27123/vault/create` - Create a new note
- Fallback: `obsidian://adv-uri?filepath=...&data=...` - URI method

### Modifying the Extension

- **Change Hotkey**: Edit the `commands` section in `manifest.json`
- **Modify Note Format**: Edit the `extractVideoDataInline()` function in `background.js`
- **Change API Port**: Update the `apiBase` variable in `createNoteWithAPI()`
- **Add Features**: Extend the background script for more functionality

### Debugging Commands

You can run these commands in the Chrome DevTools console to debug issues:

```javascript
// Test API connectivity
testAPIConnection().then((result) => console.log("API test result:", result));

// Debug localhost access
debugLocalhostAccess();

// Check stored API key
chrome.storage.sync
  .get(["obsidianApiKey"])
  .then((result) =>
    console.log(
      "Stored key:",
      result.obsidianApiKey
        ? "***" + result.obsidianApiKey.slice(-4)
        : "Not set"
    )
  );

// Test basic fetch to localhost
fetch("http://localhost:27123/vault/")
  .then((r) => console.log("Fetch result:", r.status))
  .catch((e) => console.log("Fetch error:", e));
```

## Future Enhancements

- [ ] Batch note creation
- [ ] Custom note templates
- [ ] Support for other video platforms
- [ ] Integration with YouTube playlists
- [ ] Advanced file organization
- [ ] Template variables and metadata

## License

This project is open source. Feel free to modify and distribute as needed.

## Support

If you encounter issues or have feature requests, please create an issue in the repository.
