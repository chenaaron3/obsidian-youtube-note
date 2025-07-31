// Default settings
const DEFAULT_SETTINGS = {
    template: `# {{title}}

**Timestamp:** {{timestamp}} / {{totalTime}}
**URL:** {{url}}
**Date:** {{date}}

## Notes

`,
    vault: '',
    folder: ''
};

// Load settings when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
});

// Load settings from Chrome storage
function loadSettings() {
    chrome.storage.sync.get(DEFAULT_SETTINGS, (items) => {
        document.getElementById('template').value = items.template || DEFAULT_SETTINGS.template;
        document.getElementById('vault').value = items.vault || '';
        document.getElementById('folder').value = items.folder || '';
    });
}

// Save settings
function saveSettings() {
    const settings = {
        template: document.getElementById('template').value,
        vault: document.getElementById('vault').value,
        folder: document.getElementById('folder').value
    };

    chrome.storage.sync.set(settings, () => {
        showStatus('Settings saved successfully!', 'success');
    });
}

// Reset to default settings
function resetSettings() {
    document.getElementById('template').value = DEFAULT_SETTINGS.template;
    document.getElementById('vault').value = DEFAULT_SETTINGS.vault;
    document.getElementById('folder').value = DEFAULT_SETTINGS.folder;
    
    chrome.storage.sync.set(DEFAULT_SETTINGS, () => {
        showStatus('Settings reset to default!', 'success');
    });
}

// Show status message
function showStatus(message, type) {
    const status = document.getElementById('status');
    status.textContent = message;
    status.className = `status ${type}`;
    status.style.display = 'block';
    
    setTimeout(() => {
        status.style.display = 'none';
    }, 3000);
}

// Event listeners
document.getElementById('optionsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    saveSettings();
});

document.getElementById('resetBtn').addEventListener('click', () => {
    if (confirm('Are you sure you want to reset all settings to default?')) {
        resetSettings();
    }
}); 