import './styles.css';

import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';

interface Settings {
    template: string;
    vault: string;
    folder: string;
}

const DEFAULT_SETTINGS: Settings = {
    template: `# {{title}}

**Timestamp:** {{timestamp}} / {{totalTime}}
**URL:** {{url}}
**Date:** {{date}}

## Video

{{video}}

## Notes

`,
    vault: '',
    folder: ''
};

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
        <div className="min-h-screen bg-gray-100 py-8">
            <div className="max-w-2xl mx-auto px-4">
                <div className="bg-white rounded-lg shadow-lg p-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
                        Obsidian Note Creator
                    </h1>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Template Section */}
                        <div>
                            <label htmlFor="template" className="block text-sm font-medium text-gray-700 mb-2">
                                Note Template
                            </label>
                            <textarea
                                id="template"
                                value={settings.template}
                                onChange={(e) => setSettings({ ...settings, template: e.target.value })}
                                className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono text-sm"
                                placeholder="Enter your note template here..."
                            />
                            <p className="mt-2 text-sm text-gray-500">
                                Use the variables below to customize your note content
                            </p>

                            {/* Template Variables */}
                            <div className="mt-4 p-4 bg-gray-50 rounded-md">
                                <h4 className="text-sm font-medium text-gray-700 mb-2">Available Variables:</h4>
                                <div className="flex flex-wrap gap-2">
                                    {['{{title}}', '{{url}}', '{{date}}', '{{timestamp}}', '{{totalTime}}', '{{currentTime}}', '{{video}}'].map((variable) => (
                                        <span
                                            key={variable}
                                            className="inline-block bg-gray-200 px-2 py-1 rounded text-xs font-mono"
                                        >
                                            {variable}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Vault Section */}
                        <div>
                            <label htmlFor="vault" className="block text-sm font-medium text-gray-700 mb-2">
                                Vault Name
                            </label>
                            <input
                                type="text"
                                id="vault"
                                value={settings.vault}
                                onChange={(e) => setSettings({ ...settings, vault: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                placeholder="Enter your Obsidian vault name"
                            />
                            <p className="mt-1 text-sm text-gray-500">
                                Leave empty to use the default vault
                            </p>
                        </div>

                        {/* Folder Section */}
                        <div>
                            <label htmlFor="folder" className="block text-sm font-medium text-gray-700 mb-2">
                                Folder Path
                            </label>
                            <input
                                type="text"
                                id="folder"
                                value={settings.folder}
                                onChange={(e) => setSettings({ ...settings, folder: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                placeholder="e.g., YouTube Notes or Notes/YouTube"
                            />
                            <p className="mt-1 text-sm text-gray-500">
                                Optional folder path within your vault (use forward slashes)
                            </p>
                        </div>

                        {/* Buttons */}
                        <div className="flex space-x-4 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
                            >
                                Save Settings
                            </button>
                            <button
                                type="button"
                                onClick={resetSettings}
                                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
                            >
                                Reset to Default
                            </button>
                        </div>
                    </form>

                    {/* Status Message */}
                    {status && (
                        <div className={`mt-6 p-4 rounded-md ${status.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' :
                            status.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' :
                                'bg-blue-50 text-blue-800 border border-blue-200'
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