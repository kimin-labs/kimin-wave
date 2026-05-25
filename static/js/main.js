// File: static/js/main.js - UPDATED WITH FULL PLAYER FUNCTIONALITY
/**
 * Main JavaScript file for MusicSingle prototype
 * Handles custom audio player with play/pause, volume, and progress
 */

// Global variable to track currently playing song
let currentPlayingId = null;

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all audio players
    initializeAudioPlayers();
    
    // File upload display (existing code)
    initializeFileUploads();
    
    // Password validation (existing code)
    initializePasswordValidation();
    
    // Form validation (existing code)
    initializeFormValidation();
    
    // Demo credentials (existing code)
    setTimeout(demoLogin, 500);
});

function initializeAudioPlayers() {
    // Find all audio elements on page
    const audioElements = document.querySelectorAll('audio');
    
    audioElements.forEach(audio => {
        const songId = audio.id.replace('audio-', '');
        
        // When audio metadata is loaded, display duration
        audio.addEventListener('loadedmetadata', function() {
            updateDurationDisplay(songId, audio.duration);
        });
        
        // Update progress bar as audio plays
        audio.addEventListener('timeupdate', function() {
            updateProgressBar(songId, audio.currentTime, audio.duration);
        });
        
        // When audio ends, reset play button
        audio.addEventListener('ended', function() {
            resetPlayer(songId);
        });
        
        // Update play button icon when playback starts
        audio.addEventListener('play', function() {
            updatePlayButton(songId, true);
            markSongAsPlaying(songId);
        });
        
        // Update play button icon when playback pauses
        audio.addEventListener('pause', function() {
            updatePlayButton(songId, false);
            if (currentPlayingId === songId) {
                currentPlayingId = null;
            }
        });
        
        // Initialize progress bar click
        const progressBar = document.querySelector(`#progress-${songId}`);
        if (progressBar) {
            progressBar.parentElement.addEventListener('click', function(e) {
                seek(songId, e);
            });
        }
    });
}

function initializeFileUploads() {
    const songFileInput = document.getElementById('song_file');
    const imageFileInput = document.getElementById('cover_image');
    const songFileName = document.getElementById('song-file-name');
    const imageFileName = document.getElementById('image-file-name');
    
    if (songFileInput) {
        songFileInput.addEventListener('change', function() {
            if (this.files.length > 0) {
                songFileName.textContent = this.files[0].name;
            } else {
                songFileName.textContent = 'No file chosen';
            }
        });
    }
    
    if (imageFileInput) {
        imageFileInput.addEventListener('change', function() {
            if (this.files.length > 0) {
                imageFileName.textContent = this.files[0].name;
            } else {
                imageFileName.textContent = 'No file chosen';
            }
        });
    }
}

function initializePasswordValidation() {
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirm_password');
    
    if (password && confirmPassword) {
        function validatePassword() {
            if (password.value !== confirmPassword.value) {
                confirmPassword.style.borderColor = '#e74c3c';
            } else {
                confirmPassword.style.borderColor = '#48bb78';
            }
        }
        
        password.addEventListener('keyup', validatePassword);
        confirmPassword.addEventListener('keyup', validatePassword);
    }
}

function initializeFormValidation() {
    const uploadForm = document.querySelector('.upload-form');
    
    if (uploadForm) {
        uploadForm.addEventListener('submit', function(event) {
            const songFile = document.getElementById('song_file').files[0];
            
            if (!songFile) {
                event.preventDefault();
                alert('Please select an MP3 file to upload.');
                return;
            }
            
            const fileName = songFile.name.toLowerCase();
            if (!fileName.endsWith('.mp3')) {
                event.preventDefault();
                alert('Only MP3 files are allowed. Please select an MP3 file.');
                return;
            }
            
            const maxSize = 16 * 1024 * 1024;
            if (songFile.size > maxSize) {
                event.preventDefault();
                alert('File size exceeds 16MB limit. Please choose a smaller file.');
                return;
            }
            
            const coverFile = document.getElementById('cover_image').files[0];
            if (coverFile) {
                const coverName = coverFile.name.toLowerCase();
                const allowedExtensions = ['.jpg', '.jpeg', '.png'];
                const isImageAllowed = allowedExtensions.some(ext => coverName.endsWith(ext));
                
                if (!isImageAllowed) {
                    event.preventDefault();
                    alert('Only JPG, JPEG or PNG images are allowed for cover art.');
                    return;
                }
                
                const imageMaxSize = 5 * 1024 * 1024;
                if (coverFile.size > imageMaxSize) {
                    event.preventDefault();
                    alert('Cover image size exceeds 5MB limit.');
                    return;
                }
            }
        });
    }
}

// AUDIO PLAYER FUNCTIONS

function togglePlay(songId) {
    const audio = document.getElementById(`audio-${songId}`);
    const playBtn = document.querySelector(`#player-${songId} .play-btn i`);
    
    if (!audio) return;
    
    // Pause currently playing song if different
    if (currentPlayingId && currentPlayingId !== songId) {
        const currentAudio = document.getElementById(`audio-${currentPlayingId}`);
        if (currentAudio) {
            currentAudio.pause();
            updatePlayButton(currentPlayingId, false);
        }
    }
    
    if (audio.paused) {
        audio.play();
        currentPlayingId = songId;
        playBtn.classList.remove('fa-play');
        playBtn.classList.add('fa-pause');
    } else {
        audio.pause();
        currentPlayingId = null;
        playBtn.classList.remove('fa-pause');
        playBtn.classList.add('fa-play');
    }
}

function playSong(songId) {
    const audio = document.getElementById(`audio-${songId}`);
    if (!audio) return;
    
    // Pause currently playing song if different
    if (currentPlayingId && currentPlayingId !== songId) {
        const currentAudio = document.getElementById(`audio-${currentPlayingId}`);
        if (currentAudio) {
            currentAudio.pause();
            updatePlayButton(currentPlayingId, false);
        }
    }
    
    audio.play();
    currentPlayingId = songId;
    updatePlayButton(songId, true);
}

function updatePlayButton(songId, isPlaying) {
    const playBtn = document.querySelector(`#player-${songId} .play-btn i`);
    if (!playBtn) return;
    
    if (isPlaying) {
        playBtn.classList.remove('fa-play');
        playBtn.classList.add('fa-pause');
    } else {
        playBtn.classList.remove('fa-pause');
        playBtn.classList.add('fa-play');
    }
}

function markSongAsPlaying(songId) {
    // Remove playing class from all song cards
    document.querySelectorAll('.song-card').forEach(card => {
        card.classList.remove('playing');
    });
    
    // Add playing class to current song card
    const currentCard = document.querySelector(`.song-card[data-song-id="${songId}"]`);
    if (currentCard) {
        currentCard.classList.add('playing');
    }
    
    // Update overlay play button
    const overlayBtn = document.querySelector(`.song-card[data-song-id="${songId}"] .play-overlay i`);
    if (overlayBtn) {
        overlayBtn.classList.remove('fa-play');
        overlayBtn.classList.add('fa-pause');
    }
}

function updateProgressBar(songId, currentTime, duration) {
    const progressBar = document.getElementById(`progress-${songId}`);
    const currentTimeDisplay = document.getElementById(`current-time-${songId}`);
    
    if (progressBar && currentTimeDisplay) {
        const progressPercent = (currentTime / duration) * 100;
        progressBar.style.width = `${progressPercent}%`;
        
        // Format time display
        currentTimeDisplay.textContent = formatTime(currentTime);
    }
}

function updateDurationDisplay(songId, duration) {
    const durationDisplay = document.getElementById(`duration-${songId}`);
    if (durationDisplay) {
        durationDisplay.textContent = formatTime(duration);
    }
}

function seek(songId, event) {
    const audio = document.getElementById(`audio-${songId}`);
    const progressBar = event.currentTarget;
    
    if (!audio || !progressBar) return;
    
    const rect = progressBar.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const width = rect.width;
    const percentage = x / width;
    
    audio.currentTime = percentage * audio.duration;
}

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function toggleMute(songId) {
    const audio = document.getElementById(`audio-${songId}`);
    const volumeBtn = document.querySelector(`#player-${songId} .volume-btn i`);
    
    if (!audio || !volumeBtn) return;
    
    audio.muted = !audio.muted;
    
    if (audio.muted) {
        volumeBtn.classList.remove('fa-volume-up');
        volumeBtn.classList.add('fa-volume-mute');
    } else {
        volumeBtn.classList.remove('fa-volume-mute');
        volumeBtn.classList.add('fa-volume-up');
    }
}

function setVolume(songId, value) {
    const audio = document.getElementById(`audio-${songId}`);
    const volumeBtn = document.querySelector(`#player-${songId} .volume-btn i`);
    
    if (!audio || !volumeBtn) return;
    
    const volume = value / 100;
    audio.volume = volume;
    
    // Update volume button icon
    if (volume === 0) {
        volumeBtn.classList.remove('fa-volume-up');
        volumeBtn.classList.add('fa-volume-off');
    } else if (volume < 0.5) {
        volumeBtn.classList.remove('fa-volume-up', 'fa-volume-off');
        volumeBtn.classList.add('fa-volume-down');
    } else {
        volumeBtn.classList.remove('fa-volume-down', 'fa-volume-off');
        volumeBtn.classList.add('fa-volume-up');
    }
}

function resetPlayer(songId) {
    const audio = document.getElementById(`audio-${songId}`);
    const progressBar = document.getElementById(`progress-${songId}`);
    const currentTimeDisplay = document.getElementById(`current-time-${songId}`);
    const playBtn = document.querySelector(`#player-${songId} .play-btn i`);
    
    if (audio) audio.currentTime = 0;
    if (progressBar) progressBar.style.width = '0%';
    if (currentTimeDisplay) currentTimeDisplay.textContent = '0:00';
    if (playBtn) {
        playBtn.classList.remove('fa-pause');
        playBtn.classList.add('fa-play');
    }
    
    // Remove playing class
    const songCard = document.querySelector(`.song-card[data-song-id="${songId}"]`);
    if (songCard) songCard.classList.remove('playing');
    
    // Reset overlay button
    const overlayBtn = document.querySelector(`.song-card[data-song-id="${songId}"] .play-overlay i`);
    if (overlayBtn) {
        overlayBtn.classList.remove('fa-pause');
        overlayBtn.classList.add('fa-play');
    }
    
    if (currentPlayingId === songId) {
        currentPlayingId = null;
    }
}

function downloadSong(filename) {
    // Create download link
    const url = `/static/uploads/${filename}`;
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.split('/').pop();
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function demoLogin() {
    const usernameField = document.getElementById('username');
    const passwordField = document.getElementById('password');
    
    if (usernameField && passwordField && window.location.pathname.includes('login')) {
        if (!usernameField.value && !passwordField.value) {
            usernameField.value = 'kimin';
            passwordField.value = 'kimin123';
            console.log('Demo credentials autofilled for testing');
        }
    }
}