// File: static/js/upload-preview.js
/**
 * Handles audio preview functionality on upload page
 */

let previewAudio = null;

function previewAudio() {
    const fileInput = document.getElementById('song_file');
    const titleInput = document.getElementById('title');
    const artistInput = document.getElementById('artist');
    const previewSection = document.getElementById('preview-section');
    const previewAudioElem = document.getElementById('preview-audio');
    
    if (!fileInput.files.length) return;
    
    const file = fileInput.files[0];
    
    // Create object URL for audio preview
    const objectUrl = URL.createObjectURL(file);
    previewAudioElem.src = objectUrl;
    previewAudio = previewAudioElem;
    
    // Initialize audio player
    initializePreviewPlayer();
    
    // Update preview info
    document.getElementById('preview-title').textContent = 
        titleInput.value || 'Song Title';
    document.getElementById('preview-artist').textContent = 
        artistInput.value || 'Artist Name';
    
    // Show preview section
    previewSection.style.display = 'block';
    
    // Update preview when title/artist changes
    titleInput.addEventListener('input', function() {
        document.getElementById('preview-title').textContent = this.value || 'Song Title';
    });
    
    artistInput.addEventListener('input', function() {
        document.getElementById('preview-artist').textContent = this.value || 'Artist Name';
    });
}

function previewCover() {
    const fileInput = document.getElementById('cover_image');
    const previewCover = document.getElementById('preview-cover');
    
    if (!fileInput.files.length) return;
    
    const file = fileInput.files[0];
    const reader = new FileReader();
    
    reader.onload = function(e) {
        previewCover.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
    };
    
    reader.readAsDataURL(file);
}

function initializePreviewPlayer() {
    if (!previewAudio) return;
    
    previewAudio.addEventListener('loadedmetadata', function() {
        document.getElementById('preview-duration').textContent = 
            formatTime(previewAudio.duration);
    });
    
    previewAudio.addEventListener('timeupdate', function() {
        const progressPercent = (previewAudio.currentTime / previewAudio.duration) * 100;
        document.getElementById('preview-progress').style.width = `${progressPercent}%`;
        document.getElementById('preview-current-time').textContent = 
            formatTime(previewAudio.currentTime);
    });
    
    previewAudio.addEventListener('ended', function() {
        document.querySelector('#preview-player .play-btn i').classList.remove('fa-pause');
        document.querySelector('#preview-player .play-btn i').classList.add('fa-play');
    });
}

function togglePreviewPlay() {
    if (!previewAudio) return;
    
    const playBtn = document.querySelector('#preview-player .play-btn i');
    
    if (previewAudio.paused) {
        previewAudio.play();
        playBtn.classList.remove('fa-play');
        playBtn.classList.add('fa-pause');
    } else {
        previewAudio.pause();
        playBtn.classList.remove('fa-pause');
        playBtn.classList.add('fa-play');
    }
}

function seekPreview(event) {
    if (!previewAudio) return;
    
    const progressBar = event.currentTarget;
    const rect = progressBar.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const width = rect.width;
    const percentage = x / width;
    
    previewAudio.currentTime = percentage * previewAudio.duration;
}

function togglePreviewMute() {
    if (!previewAudio) return;
    
    const volumeBtn = document.querySelector('#preview-player .volume-btn i');
    previewAudio.muted = !previewAudio.muted;
    
    if (previewAudio.muted) {
        volumeBtn.classList.remove('fa-volume-up');
        volumeBtn.classList.add('fa-volume-mute');
    } else {
        volumeBtn.classList.remove('fa-volume-mute');
        volumeBtn.classList.add('fa-volume-up');
    }
}

function setPreviewVolume(value) {
    if (!previewAudio) return;
    
    const volume = value / 100;
    previewAudio.volume = volume;
    
    const volumeBtn = document.querySelector('#preview-player .volume-btn i');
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

function resetPreview() {
    // Clear preview section
    const previewSection = document.getElementById('preview-section');
    previewSection.style.display = 'none';
    
    // Reset audio
    if (previewAudio) {
        previewAudio.pause();
        previewAudio = null;
    }
    
    // Reset preview elements
    document.getElementById('preview-cover').innerHTML = '<i class="fas fa-music"></i>';
    document.getElementById('preview-title').textContent = 'Song Title';
    document.getElementById('preview-artist').textContent = 'Artist Name';
    document.getElementById('preview-progress').style.width = '0%';
    document.getElementById('preview-current-time').textContent = '0:00';
    document.getElementById('preview-duration').textContent = '0:00';
    
    // Reset play button
    const playBtn = document.querySelector('#preview-player .play-btn i');
    if (playBtn) {
        playBtn.classList.remove('fa-pause');
        playBtn.classList.add('fa-play');
    }
}

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}