/**
 * Suno.ai Audio Downloader - Content Script
 */

function addDownloadButtons() {
    // Suno's track rows often have a specific structure. 
    // We'll look for common containers or audio links.
    const tracks = document.querySelectorAll('[data-testid="track-row"], .track-container');
    
    tracks.forEach(track => {
        if (track.querySelector('.suno-download-btn')) return;

        const actionContainer = track.querySelector('.actions, .controls, [class*="Actions"]');
        if (actionContainer) {
            const btn = document.createElement('button');
            btn.innerText = '↓';
            btn.className = 'suno-download-btn';
            btn.style.cssText = `
                background: #ff6321;
                color: white;
                border: none;
                border-radius: 4px;
                padding: 4px 8px;
                margin-left: 8px;
                cursor: pointer;
                font-weight: bold;
                font-size: 12px;
            `;
            
            btn.onclick = (e) => {
                e.stopPropagation();
                // Find the audio URL. Often it's in the state or associated with the track ID.
                // For simplicity, we'll look for an audio tag first, or try to infer the ID.
                handleDownload(track);
            };
            
            actionContainer.appendChild(btn);
        }
    });
}

async function handleDownload(trackElement) {
    // In a real extension, we'd extract the actual stream URL.
    // Usually, Suno provides a link in their API or we can catch the player's current source.
    const audio = document.querySelector('audio');
    if (audio && audio.src) {
        const url = audio.src;
        const title = document.querySelector('.track-title')?.innerText || 'suno-track';
        
        // Request the background script to download
        window.open(url, '_blank'); 
        // Note: In an extension, we'd use chrome.downloads.download({url: url, filename: `${title}.mp3`});
    } else {
        alert('Please play the track first to capture the audio source.');
    }
}

// Observe changes to the DOM to add buttons to dynamic content
const observer = new MutationObserver(() => {
    addDownloadButtons();
});

observer.observe(document.body, { childList: true, subtree: true });
addDownloadButtons();
