import './styles.css';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';

interface VideoData {
    title: string;
    url: string;
    currentTime: number;
    totalTime: number;
    timestamp: string;
    totalTimestamp: string;
    author?: string;
    description?: string;
    published?: string;
}

interface NoteData {
    title: string;
    content: string;
    properties: {
        title: string;
        source: string;
        author: string;
        published: string;
        created: string;
        description: string;
        tags: string;
    };
}

interface Settings {
    template: string;
    vault: string;
    folder: string;
}

const ObsidianOverlay: React.FC = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [videoData, setVideoData] = useState<VideoData | null>(null);
    const [noteData, setNoteData] = useState<NoteData | null>(null);
    const [settings, setSettings] = useState<Settings>({
        template: `# {{title}}

**Timestamp:** {{timestamp}} / {{totalTime}}
**URL:** {{url}}
**Date:** {{date}}

## Notes

`,
        vault: '',
        folder: ''
    });
    const [propertiesExpanded, setPropertiesExpanded] = useState(true);
    const [selectedTemplate, setSelectedTemplate] = useState('default');

    useEffect(() => {
        // Load settings
        chrome.storage.sync.get({
            template: `# {{title}}

**Timestamp:** {{timestamp}} / {{totalTime}}
**URL:** {{url}}
**Date:** {{date}}

## Notes

`,
            vault: '',
            folder: ''
        }, (items: any) => {
            setSettings(items as Settings);
        });

        // Listen for messages from background script
        chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
            if (message.action === 'showOverlay' && message.videoData) {
                setVideoData(message.videoData);
                setIsVisible(true);
                sendResponse({ success: true });
            }
        });
    }, []);

    useEffect(() => {
        if (videoData) {
            updateNoteData();
        }
    }, [videoData, selectedTemplate, settings]);

    const updateNoteData = () => {
        if (!videoData) return;

        const properties = {
            title: videoData.title,
            source: videoData.url,
            author: videoData.author || 'Unknown',
            published: videoData.published || new Date().toISOString().split('T')[0],
            created: new Date().toISOString().split('T')[0],
            description: videoData.description || 'No description available',
            tags: 'clippings'
        };

        let content = '';
        switch (selectedTemplate) {
            case 'minimal':
                content = `![]({{url}})

{{description}}`;
                break;
            case 'detailed':
                content = `# {{title}}

**Author:** {{author}}
**Published:** {{published}}
**Timestamp:** {{timestamp}} / {{totalTime}}
**URL:** {{url}}

## Description
{{description}}

## Notes

`;
                break;
            default:
                content = settings.template;
        }

        // Replace template variables
        content = content
            .replace(/\{\{title\}\}/g, videoData.title)
            .replace(/\{\{url\}\}/g, videoData.url)
            .replace(/\{\{date\}\}/g, new Date().toISOString().split('T')[0])
            .replace(/\{\{timestamp\}\}/g, videoData.timestamp)
            .replace(/\{\{totalTime\}\}/g, videoData.totalTimestamp)
            .replace(/\{\{currentTime\}\}/g, videoData.currentTime.toString())
            .replace(/\{\{author\}\}/g, videoData.author || 'Unknown')
            .replace(/\{\{published\}\}/g, videoData.published || new Date().toISOString().split('T')[0])
            .replace(/\{\{description\}\}/g, videoData.description || 'No description available');

        setNoteData({
            title: properties.title,
            content,
            properties
        });
    };

    const createNoteInObsidian = async () => {
        if (!noteData) return;

        try {
            const safeTitle = sanitizeFilename(noteData.title);
            const filename = `${safeTitle}-${videoData?.currentTime || 0}`;

            let uri = `obsidian://new?name=${encodeURIComponent(filename)}&content=${encodeURIComponent(noteData.content)}`;

            if (settings.vault) {
                uri += `&vault=${encodeURIComponent(settings.vault)}`;
            }

            if (settings.folder) {
                const folderPath = settings.folder.replace(/\/$/, '');
                const fullPath = `${folderPath}/${filename}`;
                uri = `obsidian://new?file=${encodeURIComponent(fullPath)}&content=${encodeURIComponent(noteData.content)}`;
                if (settings.vault) {
                    uri += `&vault=${encodeURIComponent(settings.vault)}`;
                }
            }

            // Launch Obsidian
            const link = document.createElement('a');
            link.href = uri;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Hide overlay
            setIsVisible(false);
            showNotification('Note created successfully!', 'success');

        } catch (error) {
            console.error('Failed to create note:', error);
            showNotification('Failed to create note', 'error');
        }
    };

    const sanitizeFilename = (filename: string): string => {
        return filename
            .replace(/[\/\\:]/g, '-')
            .replace(/[<>"|?*]/g, '')
            .replace(/[^\x00-\x7F]/g, '')
            .replace(/\s+/g, ' ')
            .trim()
            .substring(0, 200)
            .replace(/^[.-]+|[.-]+$/g, '') || 'youtube-video';
    };

    const openSettings = () => {
        chrome.runtime.openOptionsPage();
    };

    const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 px-4 py-2 rounded-lg text-white z-50 ${type === 'success' ? 'bg-green-600' :
            type === 'error' ? 'bg-red-600' : 'bg-blue-600'
            }`;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            document.body.removeChild(notification);
        }, 3000);
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            setIsVisible(false);
        }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
            setIsVisible(false);
        }
    };

    useEffect(() => {
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, []);

    if (!isVisible) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-80"
            onClick={handleBackdropClick}
        >
            <div className="bg-gray-900 rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-700">
                    <div className="flex items-center space-x-3">
                        <select
                            value={selectedTemplate}
                            onChange={(e) => setSelectedTemplate(e.target.value)}
                            className="bg-gray-800 text-gray-200 rounded px-3 py-1 text-sm border border-gray-600"
                        >
                            <option value="default">Default</option>
                            <option value="minimal">Minimal</option>
                            <option value="detailed">Detailed</option>
                        </select>
                    </div>

                    <h1 className="text-xl font-semibold text-gray-200 flex-1 text-center px-4">
                        {videoData?.title || 'Loading...'}
                    </h1>

                    <div className="flex items-center space-x-2">
                        <button className="p-2 hover:bg-gray-800 rounded">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"></path>
                            </svg>
                        </button>
                        <button className="p-2 hover:bg-gray-800 rounded">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path>
                            </svg>
                        </button>
                        <button className="p-2 hover:bg-gray-800 rounded">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                            </svg>
                        </button>
                        <button onClick={openSettings} className="p-2 hover:bg-gray-800 rounded">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Properties Section */}
                <div className="border-b border-gray-700">
                    <button
                        onClick={() => setPropertiesExpanded(!propertiesExpanded)}
                        className="w-full px-6 py-3 flex items-center justify-between hover:bg-gray-800 transition-colors"
                    >
                        <span className="font-medium text-gray-200">Properties</span>
                        <svg
                            className={`w-4 h-4 transform transition-transform ${propertiesExpanded ? 'rotate-180' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                    </button>

                    {propertiesExpanded && noteData && (
                        <div className="px-6 pb-4 space-y-2">
                            {Object.entries(noteData.properties).map(([key, value]) => (
                                <div key={key} className="flex justify-between">
                                    <span className="text-gray-400 text-sm">{key}</span>
                                    <span className="text-gray-200 text-sm">
                                        {key === 'author' ? `[[${value}]]` : value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Content Area */}
                <div className="p-6">
                    <div className="space-y-4 text-sm">
                        <div className="text-gray-400">
                            {videoData && `![](${videoData.url})`}
                        </div>
                        <div className="text-gray-200">
                            {videoData?.description || 'No description available'}
                        </div>
                        <div className="text-gray-400 text-xs">
                            Clippings
                        </div>
                    </div>
                </div>

                {/* Action Button */}
                <div className="p-6 border-t border-gray-700">
                    <button
                        onClick={createNoteInObsidian}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
                    >
                        Add to Obsidian
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

// Initialize overlay
const overlayContainer = document.createElement('div');
document.body.appendChild(overlayContainer);

// Create root and render
const root = createRoot(overlayContainer);
root.render(<ObsidianOverlay />);

export default ObsidianOverlay; 