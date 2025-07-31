import './styles.css';

import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';

import {
    createNoteData, createObsidianURI, DEFAULT_SETTINGS, formatTime, loadSettings, Settings,
    VideoData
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
            <div className="p-4 w-80">
                <div className="flex justify-center items-center">
                    <div className="w-6 h-6 rounded-full border-b-2 animate-spin border-obsidian-primary"></div>
                    <span className="ml-2 text-sm text-gray-600">Loading...</span>
                </div>
            </div>
        );
    }

    if (!videoData) {
        return (
            <div className="p-4 w-80">
                <div className="text-center text-gray-600">
                    <p className="text-sm">{status || 'Please navigate to a YouTube video'}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="overflow-y-auto p-4 w-80 max-h-96">
            <div className="mb-4">
                <h2 className="mb-2 text-lg font-semibold text-obsidian-primary">Obsidian Clipper</h2>

                {/* Video Info */}
                <div className="p-3 mb-4 bg-gray-50 rounded-lg">
                    <h3 className="mb-2 text-sm font-medium text-gray-800">Video Info</h3>
                    <div className="space-y-1 text-xs text-gray-600">
                        <div><strong>Title:</strong> {videoData.title}</div>
                        <div><strong>Author:</strong> {videoData.author}</div>
                        <div><strong>Timestamp:</strong> {videoData.timestamp}</div>
                        <div><strong>Duration:</strong> {formatTime(videoData.totalTime)}</div>
                    </div>
                </div>

                {/* Filename */}
                <div className="mb-4">
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        Filename
                    </label>
                    <input
                        type="text"
                        value={noteData.filename}
                        onChange={(e) => setNoteData(prev => ({ ...prev, filename: e.target.value }))}
                        className="px-3 py-2 w-full text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-obsidian-primary focus:border-transparent"
                        placeholder="Enter filename..."
                    />
                </div>

                {/* Note Content */}
                <div className="mb-4">
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        Note Content
                    </label>
                    <textarea
                        value={noteData.content}
                        onChange={(e) => setNoteData(prev => ({ ...prev, content: e.target.value }))}
                        rows={6}
                        className="px-3 py-2 w-full text-sm rounded-md border border-gray-300 resize-none focus:outline-none focus:ring-2 focus:ring-obsidian-primary focus:border-transparent"
                        placeholder="Note content..."
                    />
                </div>

                {/* Status */}
                {status && (
                    <div className="p-2 mb-4 text-sm text-blue-700 bg-blue-50 rounded border border-blue-200">
                        {status}
                    </div>
                )}

                {/* Actions */}
                <div className="flex space-x-2">
                    <button
                        onClick={createNoteInObsidian}
                        className="flex-1 px-4 py-2 text-sm font-medium text-white rounded-md bg-obsidian-primary hover:bg-obsidian-primary-dark focus:outline-none focus:ring-2 focus:ring-obsidian-primary focus:ring-offset-2"
                    >
                        Add to Obsidian
                    </button>
                    <button
                        onClick={() => window.open('options.html', '_blank')}
                        className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 focus:outline-none"
                        title="Settings"
                    >
                        ⚙️
                    </button>
                </div>
            </div>
        </div>
    );
};

// Render the popup
const root = document.getElementById('root');
if (root) {
    ReactDOM.createRoot(root).render(<ObsidianPopup />);
} 