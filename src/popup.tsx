import './styles.css';

import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';

import {
    createNoteData, createObsidianURI, DEFAULT_SETTINGS, loadSettings, Settings
} from './utils.js';

const ObsidianPopup: React.FC = () => {
    const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
    const [customNote, setCustomNote] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        loadSettingsData();
        checkLoadingMode();
    }, []);

    useEffect(() => {
        // Auto-focus the textarea when component mounts
        if (textareaRef.current) {
            textareaRef.current.focus();
        }
    }, []);

    // Handle keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Cmd+Enter (Mac) or Ctrl+Enter (Windows/Linux)
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                if (!isLoading) {
                    createNoteInObsidian();
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isLoading, customNote, settings]);

    const loadSettingsData = async () => {
        try {
            const loadedSettings = await loadSettings();
            setSettings(loadedSettings);
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    };

    const checkLoadingMode = async () => {
        try {
            console.log("🔍 Checking for loading mode...");
            const result = await chrome.storage.local.get(['popupLoadingMode']);
            console.log("📋 Storage result:", result);

            if (result.popupLoadingMode) {
                console.log("🚀 Loading mode detected, starting automatic note creation...");
                // Clear the flag and start in loading mode
                await chrome.storage.local.remove(['popupLoadingMode']);
                setIsLoading(true);

                // Automatically start the note creation process
                setTimeout(() => {
                    createNoteInObsidian();
                }, 100);
            } else {
                console.log("📝 Normal popup mode");
            }
        } catch (error) {
            console.error('Error checking loading mode:', error);
        }
    };

    const handleCustomNoteChange = (value: string) => {
        setCustomNote(value);
    };

    const openOptions = () => {
        chrome.runtime.openOptionsPage();
    };

    const createNoteInObsidian = async () => {
        try {
            setIsLoading(true);

            // Get video data from background script
            const response = await chrome.runtime.sendMessage({ type: "GET_VIDEO_DATA" });
            console.log(response);

            if (response.success && response.videoData) {
                console.log("✅ Video data with transcript received:", response.videoData);

                // Create note data with the fetched video data and custom note
                const noteData = createNoteData(response.videoData, settings, customNote);

                const uri = createObsidianURI(noteData, settings);

                // Create and click a link to open Obsidian
                const link = document.createElement('a');
                link.href = uri;
                link.click();

                // Close the window immediately after creating the note
                window.close();
            } else {
                console.error('No video data available');
                window.close();
            }
        } catch (error) {
            console.error('Error creating note:', error);
            window.close();
        }
    };

    // Loading state - hide textbox and button
    if (isLoading) {
        return (
            <div className="flex flex-col w-96 h-96 text-white bg-gray-900">
                {/* Top Bar */}
                <div className="flex justify-between items-center p-4 border-b border-gray-700">
                    <h1 className="text-lg font-bold text-white">Add to Obsidian</h1>
                    <button
                        onClick={openOptions}
                        className="text-gray-400 transition-colors hover:text-white"
                        title="Settings"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </button>
                </div>

                {/* Loading Content */}
                <div className="flex flex-col flex-1 justify-center items-center p-4">
                    <div className="mb-4 w-12 h-12 rounded-full border-4 border-gray-700 animate-spin border-t-purple-500"></div>
                    <p className="mb-2 text-lg font-medium text-white">Creating Your Note...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col w-96 h-96 text-white bg-gray-900">
            {/* Top Bar */}
            <div className="flex justify-between items-center p-4 border-b border-gray-700">
                <h1 className="text-lg font-bold text-white">Add to Obsidian</h1>
                <button
                    onClick={openOptions}
                    className="text-gray-400 transition-colors hover:text-white"
                    title="Settings"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </button>
            </div>

            {/* Custom Note Textarea */}
            <div className="flex-1 p-4">
                <textarea
                    ref={textareaRef}
                    value={customNote}
                    onChange={(e) => handleCustomNoteChange(e.target.value)}
                    placeholder="Add your custom note here... (optional)"
                    className="p-3 w-full h-full text-sm text-white bg-gray-800 rounded border border-gray-600 resize-none focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    style={{ minHeight: '200px' }}
                />
            </div>

            {/* Bottom Action Bar */}
            <div className="p-4 border-t border-gray-700">
                <button
                    onClick={createNoteInObsidian}
                    className="flex justify-center items-center px-4 py-2 space-x-2 w-full font-medium text-white bg-purple-600 rounded transition-colors hover:bg-purple-700"
                >
                    <span>Add to Obsidian</span>
                    <span className="px-2 py-1 text-xs text-gray-300 bg-gray-700 rounded">
                        ⌘↵
                    </span>
                </button>
            </div>


        </div>
    );
};

// Render the popup
const root = document.getElementById('root');
if (root) {
    ReactDOM.createRoot(root).render(<ObsidianPopup />);
} 