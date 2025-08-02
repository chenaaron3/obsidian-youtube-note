import './styles.css';

import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';

import { DEFAULT_SETTINGS } from './utils.js';

interface Settings {
    template: string;
    vault: string;
    folder: string;
    transcriptDuration: number;
    appendToExisting: boolean;
    useDailyNote: boolean;
}

const OptionsPage: React.FC = () => {
    const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
    const [status, setStatus] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = () => {
        chrome.storage.sync.get(DEFAULT_SETTINGS, (items: any) => {
            setSettings(items as Settings);
        });
    };

    const saveSettings = () => {
        chrome.storage.sync.set(settings, () => {
            showStatus('Settings saved successfully!', 'success');
        });
    };

    const resetSettings = () => {
        if (confirm('Are you sure you want to reset all settings to default?')) {
            setSettings(DEFAULT_SETTINGS);
            chrome.storage.sync.set(DEFAULT_SETTINGS, () => {
                showStatus('Settings reset to default!', 'success');
            });
        }
    };

    const showStatus = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
        setStatus({ message, type });
        setTimeout(() => {
            setStatus(null);
        }, 3000);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        saveSettings();
    };

    return (
        <div className="min-h-screen font-sans bg-obsidian-darker text-obsidian-text">
            <div className="p-6 mx-auto max-w-4xl">
                <div className="rounded-lg border bg-obsidian-dark border-obsidian-lighter">
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-obsidian-lighter">
                        <h1 className="text-xl font-semibold text-obsidian-text">
                            Obsidian Note Creator Settings
                        </h1>
                        <p className="mt-1 text-sm text-obsidian-text-secondary">
                            Configure how your YouTube notes are created in Obsidian
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-8">
                        {/* Template Section */}
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="template" className="block mb-2 text-sm font-medium text-obsidian-text">
                                    Note Template
                                </label>
                                <textarea
                                    id="template"
                                    value={settings.template}
                                    onChange={(e) => setSettings({ ...settings, template: e.target.value })}
                                    className="px-3 py-2 w-full h-40 font-mono text-sm rounded border resize-none bg-obsidian-light border-obsidian-lighter text-obsidian-text focus:outline-none focus:ring-1 focus:ring-obsidian-accent focus:border-obsidian-accent"
                                    placeholder="Enter your note template here..."
                                />
                                <p className="mt-2 text-sm text-obsidian-text-secondary">
                                    Use the variables below to customize your note content
                                </p>
                            </div>

                            {/* Template Variables */}
                            <div className="p-4 rounded border bg-obsidian-light border-obsidian-lighter">
                                <h4 className="mb-4 text-sm font-medium text-obsidian-text">Available Variables:</h4>
                                <div className="grid grid-cols-1 gap-3">
                                    {[
                                        { var: '{{title}}', desc: 'Video title' },
                                        { var: '{{url}}', desc: 'Video URL with timestamp' },
                                        { var: '{{date}}', desc: 'Current date (YYYY-MM-DD)' },
                                        { var: '{{timestamp}}', desc: 'Current video time (MM:SS)' },
                                        { var: '{{totalTime}}', desc: 'Total video duration (MM:SS)' },
                                        { var: '{{video}}', desc: 'Embedded video with timestamp' },
                                        { var: '{{transcript}}', desc: 'Transcript from last N seconds' }
                                    ].map((item) => (
                                        <div key={item.var} className="flex gap-3 items-center">
                                            <span className="inline-block px-3 py-1.5 font-mono text-xs rounded border bg-obsidian-darker border-obsidian-lighter text-obsidian-text-secondary whitespace-nowrap">
                                                {item.var}
                                            </span>
                                            <span className="text-sm text-obsidian-text-secondary">
                                                {item.desc}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Vault Section */}
                        <div>
                            <label htmlFor="vault" className="block mb-2 text-sm font-medium text-obsidian-text">
                                Vault Name
                            </label>
                            <input
                                type="text"
                                id="vault"
                                value={settings.vault}
                                onChange={(e) => setSettings({ ...settings, vault: e.target.value })}
                                className="px-3 py-2 w-full rounded border bg-obsidian-light border-obsidian-lighter text-obsidian-text focus:outline-none focus:ring-1 focus:ring-obsidian-accent focus:border-obsidian-accent"
                                placeholder="Enter your Obsidian vault name"
                            />
                            <p className="mt-1 text-sm text-obsidian-text-secondary">
                                Leave empty to use the default vault
                            </p>
                        </div>

                        {/* Use Daily Note Toggle */}
                        <div className="flex justify-between items-center p-4 rounded border bg-obsidian-light border-obsidian-lighter">
                            <div className="flex-1">
                                <label htmlFor="useDailyNote" className="text-sm font-medium cursor-pointer text-obsidian-text">
                                    Use Daily Note
                                </label>
                                <p className="mt-1 text-sm text-obsidian-text-secondary">
                                    If enabled, content will be added to today's daily note instead of creating a new note
                                </p>
                            </div>
                            <div className="ml-4">
                                <input
                                    type="checkbox"
                                    id="useDailyNote"
                                    checked={settings.useDailyNote}
                                    onChange={(e) => setSettings({ ...settings, useDailyNote: e.target.checked })}
                                    className="w-5 h-5 rounded text-obsidian-accent bg-obsidian-light border-obsidian-lighter focus:ring-obsidian-accent focus:ring-2"
                                />
                            </div>
                        </div>

                        {/* Note Creation Options */}
                        <div className={`space-y-4 ${settings.useDailyNote ? 'opacity-50 pointer-events-none' : ''}`}>
                            <div className="flex items-center space-x-2">
                                <h3 className="text-lg font-medium text-obsidian-text">Note Creation Options</h3>
                            </div>

                            <div className="space-y-4">
                                {/* Folder Path */}
                                <div>
                                    <label htmlFor="folder" className="block mb-2 text-sm font-medium text-obsidian-text">
                                        Folder Path
                                    </label>
                                    <input
                                        type="text"
                                        id="folder"
                                        value={settings.folder}
                                        onChange={(e) => setSettings({ ...settings, folder: e.target.value })}
                                        disabled={settings.useDailyNote}
                                        className="px-3 py-2 w-full rounded border bg-obsidian-light border-obsidian-lighter text-obsidian-text focus:outline-none focus:ring-1 focus:ring-obsidian-accent focus:border-obsidian-accent disabled:bg-obsidian-darker disabled:text-obsidian-text-secondary"
                                        placeholder="e.g., YouTube Notes or Notes/YouTube"
                                    />
                                    <p className="mt-1 text-sm text-obsidian-text-secondary">
                                        Optional folder path within your vault (use forward slashes)
                                    </p>
                                </div>

                                {/* Append to Existing Note Toggle */}
                                <div className="flex justify-between items-center p-4 rounded border bg-obsidian-light border-obsidian-lighter">
                                    <div className="flex-1">
                                        <label htmlFor="appendToExisting" className="text-sm font-medium cursor-pointer text-obsidian-text">
                                            Append to Existing Note
                                        </label>
                                        <p className="mt-1 text-sm text-obsidian-text-secondary">
                                            If enabled, content will be appended to an existing note with the same name instead of creating a new one
                                        </p>
                                    </div>
                                    <div className="ml-4">
                                        <input
                                            type="checkbox"
                                            id="appendToExisting"
                                            checked={settings.appendToExisting}
                                            onChange={(e) => setSettings({ ...settings, appendToExisting: e.target.checked })}
                                            disabled={settings.useDailyNote}
                                            className="w-5 h-5 rounded text-obsidian-accent bg-obsidian-light border-obsidian-lighter focus:ring-obsidian-accent focus:ring-2 disabled:opacity-50"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Transcript Settings Section */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium text-obsidian-text">Transcript Settings</h3>

                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="transcriptDuration" className="block mb-2 text-sm font-medium text-obsidian-text">
                                        Transcript Duration
                                    </label>
                                    <input
                                        type="number"
                                        id="transcriptDuration"
                                        value={settings.transcriptDuration}
                                        onChange={(e) => {
                                            const value = parseInt(e.target.value);
                                            if (value >= 1 && value <= 60) {
                                                setSettings({ ...settings, transcriptDuration: value });
                                            }
                                        }}
                                        onBlur={(e) => {
                                            const value = parseInt(e.target.value);
                                            if (isNaN(value) || value < 1) {
                                                setSettings({ ...settings, transcriptDuration: 1 });
                                            } else if (value > 60) {
                                                setSettings({ ...settings, transcriptDuration: 60 });
                                            }
                                        }}
                                        className="px-3 py-2 w-full rounded border bg-obsidian-light border-obsidian-lighter text-obsidian-text focus:outline-none focus:ring-1 focus:ring-obsidian-accent focus:border-obsidian-accent"
                                        placeholder="30"
                                        min="1"
                                        max="60"
                                    />
                                    <p className="mt-1 text-sm text-obsidian-text-secondary">
                                        Extracts transcript from the last [duration] seconds before the current timestamp (1-60).
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Buttons */}
                        <div className="flex pt-6 space-x-3 border-t border-obsidian-lighter">
                            <button
                                type="submit"
                                className="px-4 py-2 font-medium rounded transition-colors text-obsidian-text bg-obsidian-accent hover:bg-obsidian-accent-hover focus:outline-none focus:ring-2 focus:ring-obsidian-accent focus:ring-offset-2 focus:ring-offset-obsidian-dark"
                            >
                                Save Settings
                            </button>
                            <button
                                type="button"
                                onClick={resetSettings}
                                className="px-4 py-2 font-medium rounded border transition-colors text-obsidian-text bg-obsidian-light border-obsidian-lighter hover:bg-obsidian-lighter focus:outline-none focus:ring-2 focus:ring-obsidian-accent focus:ring-offset-2 focus:ring-offset-obsidian-dark"
                            >
                                Reset to Default
                            </button>
                        </div>
                    </form>

                    {/* Status Message */}
                    {status && (
                        <div className={`mt-6 p-4 rounded border ${status.type === 'success' ? 'bg-green-900/20 text-green-200 border-green-700/30' :
                            status.type === 'error' ? 'bg-red-900/20 text-red-200 border-red-700/30' :
                                'bg-blue-900/20 text-blue-200 border-blue-700/30'
                            }`}>
                            {status.message}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Initialize options page
const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(<OptionsPage />);

export default OptionsPage; 