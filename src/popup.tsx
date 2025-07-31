import './styles.css';

import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';

import {
    createNoteData, createObsidianURI, DEFAULT_SETTINGS, loadSettings, Settings, VideoData
} from './utils.js';

const ObsidianPopup: React.FC = () => {
    const [videoData, setVideoData] = useState<VideoData | null>(null);
    const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
    const [noteData, setNoteData] = useState({
        filename: '',
        content: ''
    });
    const [isLoading, setIsLoading] = useState(true);
    const [status, setStatus] = useState('');

    useEffect(() => {
        loadSettingsAndExtractData();
    }, []);

    const loadSettingsAndExtractData = async () => {
        try {
            // Load settings
            const loadedSettings = await loadSettings();
            setSettings(loadedSettings);

            // Get video data from background script
            const response = await chrome.runtime.sendMessage({ type: "GET_VIDEO_DATA" });
            console.log(response);

            if (response.success && response.videoData) {
                setVideoData(response.videoData);
                updateNoteData(response.videoData, loadedSettings);
            } else {
                setStatus('Please navigate to a YouTube video');
            }
        } catch (error) {
            console.error('Error loading settings or extracting data:', error);
            setStatus('Error loading data');
        } finally {
            setIsLoading(false);
        }
    };

    const updateNoteData = (data: VideoData, currentSettings: Settings) => {
        const noteData = createNoteData(data, currentSettings);
        setNoteData(noteData);
    };



    const createNoteInObsidian = async () => {
        try {
            setStatus('Creating note...');

            const uri = createObsidianURI(noteData, settings);

            // Create and click a link to open Obsidian
            const link = document.createElement('a');
            link.href = uri;
            link.click();

            setStatus('Note created successfully!');
            setTimeout(() => window.close(), 1000);
        } catch (error) {
            console.error('Error creating note:', error);
            setStatus('Error creating note');
        }
    };



    if (isLoading) {
        return (
            <div className="w-96 h-96 text-white bg-gray-900">
                <div className="flex justify-center items-center h-full">
                    <div className="w-6 h-6 rounded-full border-b-2 border-purple-500 animate-spin"></div>
                    <span className="ml-2 text-sm text-gray-300">Loading...</span>
                </div>
            </div>
        );
    }

    if (!videoData) {
        return (
            <div className="w-96 h-96 text-white bg-gray-900">
                <div className="flex justify-center items-center h-full">
                    <p className="text-sm text-gray-300">{status || 'Please navigate to a YouTube video'}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col w-96 h-96 text-white bg-gray-900">
            {/* Top Bar */}
            <div className="flex justify-between items-center p-4 border-b border-gray-700">
                <span className="text-sm text-gray-300">Default</span>
                <div className="flex items-center space-x-2">
                    <button className="text-gray-400 hover:text-white">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                        </svg>
                    </button>
                    <button className="text-gray-400 hover:text-white">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                        </svg>
                    </button>
                    <button className="text-gray-400 hover:text-white">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </button>
                    <button className="text-gray-400 hover:text-white">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Main Title */}
            <div className="p-4 border-b border-gray-700">
                <h1 className="text-lg font-bold text-white truncate">{videoData.title}</h1>
            </div>

            {/* Properties Section */}
            <div className="overflow-y-auto flex-1">
                <div className="p-4">
                    <div className="mb-4">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium text-gray-300">Properties</span>
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-400">title:</span>
                                <span className="text-white truncate max-w-48">{videoData.title}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">source:</span>
                                <span className="text-white truncate max-w-48">{videoData.url}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">author:</span>
                                <span className="text-purple-400">[[{videoData.author}]]</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">published:</span>
                                <span className="text-white">{videoData.published || new Date().toISOString().split('T')[0]}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">created:</span>
                                <span className="text-white">{new Date().toISOString().split('T')[0]}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">description:</span>
                                <span className="text-white truncate max-w-48">{videoData.description.substring(0, 50)}...</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">tags:</span>
                                <span className="text-white">clippings</span>
                            </div>
                        </div>
                    </div>

                    {/* Content Area */}
                    <div className="mb-4">
                        <div className="mb-2 text-sm text-gray-300">Content:</div>
                        <div className="p-3 text-sm text-white bg-gray-800 rounded">
                            <div className="mb-2">![]({videoData.url})</div>
                            <div className="text-gray-300">
                                {videoData.description.substring(0, 100)}...
                            </div>
                        </div>
                    </div>

                    {/* Clippings Section */}
                    <div className="mb-4">
                        <div className="mb-2 text-sm font-medium text-gray-300">Clippings</div>
                    </div>
                </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="p-4 border-t border-gray-700">
                <button
                    onClick={createNoteInObsidian}
                    className="flex justify-center items-center px-4 py-2 space-x-2 w-full font-medium text-white bg-purple-600 rounded transition-colors hover:bg-purple-700"
                >
                    <span>Add to Obsidian</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
            </div>

            {/* Status Message */}
            {status && (
                <div className="px-4 pb-2">
                    <div className="p-2 text-xs text-gray-400 bg-gray-800 rounded">
                        {status}
                    </div>
                </div>
            )}
        </div>
    );
};

// Render the popup
const root = document.getElementById('root');
if (root) {
    ReactDOM.createRoot(root).render(<ObsidianPopup />);
} 