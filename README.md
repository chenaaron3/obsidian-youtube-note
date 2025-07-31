# Obsidian Note Creator Chrome Extension

A Chrome extension that creates notes in Obsidian from YouTube videos using the hotkey `Cmd+Shift+Y` (Mac) or `Ctrl+Shift+Y` (Windows/Linux). Built with **React + TypeScript + Vite** for a modern development experience.

## Features

- **Hotkey Support**: Press `Cmd+Shift+Y` to create a note instantly
- **Seamless Launch**: Same mechanism as official Obsidian Web Clipper
- **YouTube Integration**: Automatically extracts video title, current timestamp, and URL with timestamp when on YouTube
- **Direct Obsidian Launch**: Uses proven approach from official extension
- **Customizable Template**: Configurable note template with variables
- **Vault & Folder Support**: Specify target vault and folder for notes
- **Modern React UI**: Beautiful overlay interface with dark theme
- **TypeScript**: Full type safety and modern development experience
- **Obsidian Integration**: Seamlessly integrates with your Obsidian vault

## Development Setup

### Prerequisites

- Node.js 18+ and npm
- Chrome browser

### Installation

1. **Clone/Download** this repository
2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Build the extension**:

   ```bash
   npm run build
   ```

4. **Load in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable **Developer Mode**
   - Click **"Load unpacked"** and select this folder
   - The extension should now appear in your extensions list

### Development Commands

```bash
# Build for production
npm run build

# Development mode with hot reload (for options page)
npm run dev

# Preview built extension
npm run preview
```

## Installation

### Method 1: Load Unpacked Extension (Recommended for Development)

1. **Build the extension** (see Development Setup above)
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

### **React Overlay Interface**

- **Modern UI**: Beautiful dark-themed overlay similar to official Web Clipper
- **Template Selection**: Choose from Default, Minimal, or Detailed templates
- **Properties Panel**: Collapsible metadata section
- **Settings Integration**: Direct access to extension settings

### **YouTube Data Extraction**

- **Video Title**: Extracted from YouTube page
- **Current Timestamp**: Captures exact video position
- **Video URL**: Includes timestamp for direct linking
- **Template Variables**: Dynamic content replacement

## Configuration

### Accessing Options

1. **Right-click** the extension icon in Chrome
2. **Select "Options"** or go to `chrome://extensions/` and click "Details" → "Extension options"

### Template Variables

Use these variables in your note template:

- `{{title}}` - Video title
- `{{url}}` - Video URL with timestamp
- `{{date}}` - Current date
- `{{timestamp}}` - Current video timestamp (MM:SS)
- `{{totalTime}}` - Total video duration (MM:SS)
- `{{currentTime}}` - Current time in seconds

### Default Template

```markdown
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
2. The extension will show an overlay interface
3. **Review and customize** the note content
4. **Click "Add to Obsidian"** to create the note

### YouTube Integration

1. **Navigate to any YouTube video**
2. **Play the video** and pause at the desired timestamp
3. **Press `Cmd+Shift+Y`**
4. **Customize** the note in the overlay interface
5. **Click "Add to Obsidian"** to create the note

### Note Format

The extension creates notes in this format:

```markdown
# Video Title

**Timestamp:** 05:30 / 12:45
**URL:** https://youtube.com/watch?v=...&t=330
**Date:** 2024-01-15

## Notes

[Your notes here]

---

_Created by Obsidian Note Creator Extension_
```

## Project Structure

```
obsidian-note/
├── src/
│   ├── background.ts      # Background script (TypeScript)
│   ├── overlay.tsx        # React overlay component
│   ├── options.tsx        # React options page
│   └── content.ts         # Content script
├── dist/                  # Built files (generated)
├── options.html           # Options page HTML
├── manifest.json          # Extension manifest
├── vite.config.ts         # Vite configuration
├── tsconfig.json          # TypeScript configuration
└── package.json           # Dependencies and scripts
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
- Ensure the extension is built (`npm run build`)

### Build Issues

- **TypeScript errors**: Run `npm run build` to see detailed error messages
- **Missing dependencies**: Run `npm install` to install all required packages
- **Vite build failures**: Check that all source files are properly formatted

### Local REST API Issues

- **Plugin not installed**: Install the Local REST API plugin in Obsidian
- **Plugin not enabled**: Enable the plugin in Obsidian settings
- **Wrong port**: Check the port in Local REST API settings (default: 27123)
- **Firewall blocking**: Ensure localhost:27123 is not blocked
- **Obsidian not running**: Make sure Obsidian is open and running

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
├── src/background.ts  # Background script (handles hotkeys and API calls)
├── src/overlay.tsx    # React overlay component
├── src/options.tsx    # React options page
├── src/content.ts     # Content script
├── options.html       # Options page HTML
├── dist/              # Built files
├── vite.config.ts     # Vite build configuration
├── tsconfig.json      # TypeScript configuration
└── package.json       # Dependencies and scripts
```

### Key Technologies

- **React 19**: Modern UI components with hooks
- **TypeScript**: Full type safety
- **Vite**: Fast build tool and development server
- **Tailwind CSS**: Utility-first CSS framework
- **Chrome Extension APIs**: Manifest V3

### Contributing

1. **Fork** the repository
2. **Create** a feature branch
3. **Make** your changes
4. **Build** the extension (`npm run build`)
5. **Test** thoroughly
6. **Submit** a pull request

## License

This project is open source and available under the MIT License.
