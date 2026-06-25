// script.js
class BayorMusicPlayer {
    constructor() {
        // DOM Elements
        this.audio = new Audio();
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.progressBar = document.getElementById('progressBar');
        this.progressFill = document.getElementById('progressFill');
        this.currentTimeDisplay = document.getElementById('currentTime');
        this.totalTimeDisplay = document.getElementById('totalTime');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.volumeDisplay = document.getElementById('volumeDisplay');
        this.songTitle = document.getElementById('songTitle');
        this.songArtist = document.getElementById('songArtist');
        this.playlistElement = document.getElementById('playlist');
        this.addBtn = document.getElementById('addBtn');
        this.fileInput = document.getElementById('fileInput');

        // State
        this.playlist = [];
        this.currentIndex = 0;
        this.isPlaying = false;
        this.isDragging = false;

        // Initialize
        this.init();
    }

    init() {
        // Event Listeners
        this.playBtn.addEventListener('click', () => this.togglePlay());
        this.prevBtn.addEventListener('click', () => this.previousSong());
        this.nextBtn.addEventListener('click', () => this.nextSong());
        this.progressBar.addEventListener('click', (e) => this.seekProgress(e));
        this.progressBar.addEventListener('mousedown', () => this.isDragging = true);
        document.addEventListener('mouseup', () => this.isDragging = false);
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));
        this.addBtn.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.addFiles(e.target.files));

        // Audio events
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('loadedmetadata', () => this.updateTotalTime());
        this.audio.addEventListener('ended', () => this.nextSong());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT') return; // Ignore if typing in input
            
            switch(e.code) {
                case 'Space':
                    e.preventDefault();
                    this.togglePlay();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.nextSong();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    this.previousSong();
                    break;
            }
        });

        // Set initial volume
        this.setVolume(this.volumeSlider.value);

        // Auto-load example songs (remove this if you want)
        // this.addExampleSongs();
    }

    addFiles(files) {
        let addedCount = 0;
        for (let file of files) {
            if (file.type === 'audio/mpeg') {
                const url = URL.createObjectURL(file);
                const song = {
                    name: file.name.replace('.mp3', ''),
                    artist: 'Unknown Artist',
                    url: url,
                    file: file
                };
                this.playlist.push(song);
                addedCount++;
            }
        }

        if (addedCount > 0) {
            this.renderPlaylist();
            // If no song is loaded, load the first one
            if (this.playlist.length > 0 && !this.audio.src) {
                this.loadSong(0);
            }
            // Show success message
            this.showNotification(`Added ${addedCount} song${addedCount > 1 ? 's' : ''} to Bayor!`);
        } else {
            alert('Please add valid MP3 files.');
        }

        // Reset file input
        this.fileInput.value = '';
    }

    loadSong(index) {
        if (index < 0 || index >= this.playlist.length) return;

        this.currentIndex = index;
        const song = this.playlist[index];
        this.audio.src = song.url;
        this.songTitle.textContent = song.name;
        this.songArtist.textContent = song.artist || 'Unknown Artist';
        this.renderPlaylist();
        this.updateTotalTime();

        if (this.isPlaying) {
            this.audio.play();
        }
    }

    togglePlay() {
        if (this.playlist.length === 0) {
            alert('🎵 Add some MP3 files to Bayor first!');
            return;
        }

        if (this.isPlaying) {
            this.audio.pause();
            this.playBtn.textContent = '▶';
            this.isPlaying = false;
        } else {
            // If no song is loaded, load the first one
            if (!this.audio.src) {
                this.loadSong(0);
            }
            this.audio.play()
                .then(() => {
                    this.playBtn.textContent = '⏸';
                    this.isPlaying = true;
                })
                .catch(err => {
                    console.error('Playback error:', err);
                    alert('Unable to play this file. Please try another MP3.');
                });
        }
    }

    previousSong() {
        if (this.playlist.length === 0) return;
        const newIndex = (this.currentIndex - 1 + this.playlist.length) % this.playlist.length;
        this.loadSong(newIndex);
        if (this.isPlaying) {
            this.audio.play();
        }
    }

    nextSong() {
        if (this.playlist.length === 0) return;
        const newIndex = (this.currentIndex + 1) % this.playlist.length;
        this.loadSong(newIndex);
        if (this.isPlaying) {
            this.audio.play();
        }
    }

    updateProgress() {
        if (this.isDragging) return;

        const duration = this.audio.duration;
        const currentTime = this.audio.currentTime;

        if (duration) {
            const progress = (currentTime / duration) * 100;
            this.progressFill.style.width = progress + '%';
        }

        this.currentTimeDisplay.textContent = this.formatTime(currentTime);
    }

    updateTotalTime() {
        const duration = this.audio.duration;
        if (duration) {
            this.totalTimeDisplay.textContent = this.formatTime(duration);
        }
    }

    seekProgress(e) {
        const rect = this.progressBar.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        const duration = this.audio.duration;

        if (duration) {
            const newTime = Math.max(0, Math.min(percent * duration, duration));
            this.audio.currentTime = newTime;
            this.progressFill.style.width = (percent * 100) + '%';
        }
    }

    setVolume(value) {
        const volume = value / 100;
        this.audio.volume = volume;
        this.volumeDisplay.textContent = value + '%';
        
        // Update volume icon
        const icon = this.volumeDisplay.previousElementSibling;
        if (value == 0) {
            icon.textContent = '🔇';
        } else if (value < 30) {
            icon.textContent = '🔈';
        } else if (value < 70) {
            icon.textContent = '🔉';
        } else {
            icon.textContent = '🔊';
        }
    }

    formatTime(seconds) {
        if (isNaN(seconds) || !isFinite(seconds) || seconds < 0) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return mins + ':' + (secs < 10 ? '0' : '') + secs;
    }

    renderPlaylist() {
        this.playlistElement.innerHTML = '';

        if (this.playlist.length === 0) {
            this.playlistElement.innerHTML =
                '<li class="playlist-empty">Add MP3 files to Bayor 🎵</li>';
            return;
        }

        this.playlist.forEach((song, index) => {
            const li = document.createElement('li');
            li.className = 'playlist-item';
            if (index === this.currentIndex) {
                li.classList.add('active');
            }

            const nameSpan = document.createElement('span');
            nameSpan.className = 'song-name';
            nameSpan.textContent = song.name;

            const durationSpan = document.createElement('span');
            durationSpan.className = 'song-duration';
            durationSpan.textContent = '--:--';

            li.appendChild(nameSpan);
            li.appendChild(durationSpan);

            li.addEventListener('click', () => {
                if (index !== this.currentIndex) {
                    this.loadSong(index);
                    if (this.isPlaying) {
                        this.audio.play();
                    }
                }
            });

            // Get duration
            if (song.url) {
                const tempAudio = new Audio(song.url);
                tempAudio.addEventListener('loadedmetadata', () => {
                    if (tempAudio.duration && isFinite(tempAudio.duration)) {
                        durationSpan.textContent = this.formatTime(tempAudio.duration);
                    }
                });
                // Load metadata
                tempAudio.load();
            }

            this.playlistElement.appendChild(li);
        });

        // Scroll to active song
        const activeItem = this.playlistElement.querySelector('.playlist-item.active');
        if (activeItem) {
            activeItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
    }

    showNotification(message) {
        // Simple notification - you can enhance this
        const existing = document.querySelector('.bayor-notification');
        if (existing) existing.remove();

        const notif = document.createElement('div');
        notif.className = 'bayor-notification';
        notif.textContent = message;
        notif.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: #ffb6c1;
            color: #1e1e1e;
            padding: 12px 24px;
            border-radius: 30px;
            font-weight: 600;
            box-shadow: 0 8px 25px rgba(255, 105, 180, 0.3);
            z-index: 1000;
            animation: slideUp 0.3s ease;
            max-width: 90%;
            text-align: center;
        `;

        // Add animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideUp {
                from { opacity: 0; transform: translateX(-50%) translateY(20px); }
                to { opacity: 1; transform: translateX(-50%) translateY(0); }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(notif);
        setTimeout(() => {
            notif.style.opacity = '0';
            notif.style.transition = 'opacity 0.3s ease';
            setTimeout(() => notif.remove(), 300);
        }, 2500);
    }
}

// Initialize Bayor when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const player = new BayorMusicPlayer();
});