const songs = [
    {
        title: "The Humma Song",
        artist: "A.R. Rahman, Badshah, Tanishk Bagchi",
        cover: "https://images.unsplash.com/photo-1493225457124-a1a2a5370fbc?auto=format&fit=crop&q=80&w=300&h=300",
        src: "https://res.cloudinary.com/tuagmccq/video/upload/v1783320976/The_Humma_Song_Ok_Jaanu_ayuoxy.mp3",
        album: "Ok Jaanu"
    },
    {
        title: "Imaye",
        artist: "Unknown Artist",
        cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=300&h=300",
        src: "https://res.cloudinary.com/tuagmccq/video/upload/v1783320976/Imaye_hocua6.mp3",
        album: "Singles"
    }
];

let songIndex = 0;
let isPlaying = false;

// DOM Elements
const audio = document.getElementById('audio-player');
const playBtn = document.getElementById('play-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');

const titleElement = document.getElementById('current-title');
const artistElement = document.getElementById('current-artist');
const coverElement = document.getElementById('current-cover');

const progressContainer = document.getElementById('progress-container');
const progressFill = document.getElementById('progress-fill');
const currentTimeEl = document.getElementById('current-time');
const totalTimeEl = document.getElementById('total-time');

const volumeContainer = document.getElementById('volume-container');
const volumeFill = document.getElementById('volume-fill');
const albumGrid = document.getElementById('album-grid');

const searchInput = document.getElementById('search-input');

// Initialize
function init() {
    loadSong(songs[songIndex]);
    renderAlbums();
}

function renderAlbums(songsToRender = songs) {
    albumGrid.innerHTML = '';
    
    if (songsToRender.length === 0) {
        albumGrid.innerHTML = '<p style="color: var(--text-secondary); grid-column: 1 / -1;">No songs found matching your search.</p>';
        return;
    }

    songsToRender.forEach((song) => {
        const index = songs.indexOf(song);
        const card = document.createElement('div');
        card.classList.add('album-card');
        card.innerHTML = `
            <div class="album-cover-wrapper">
                <img src="${song.cover}" alt="${song.title}" class="album-cover">
                <button class="card-play-btn" data-index="${index}">
                    <i class="fa-solid fa-play"></i>
                </button>
            </div>
            <h4 class="album-title">${song.title}</h4>
            <p class="album-desc">${song.artist}</p>
        `;
        albumGrid.appendChild(card);
    });

    // Add event listeners to card play buttons
    document.querySelectorAll('.card-play-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent card click if any
            const idx = parseInt(btn.getAttribute('data-index'));
            if (idx === songIndex && isPlaying) {
                pauseSong();
            } else {
                songIndex = idx;
                loadSong(songs[songIndex]);
                playSong();
            }
        });
    });
}

// Load Song details
function loadSong(song) {
    titleElement.innerText = song.title;
    artistElement.innerText = song.artist;
    coverElement.src = song.cover;
    audio.src = song.src;
    
    // Update play button icons in grid
    document.querySelectorAll('.card-play-btn i').forEach((icon, index) => {
        if(index === songIndex && isPlaying) {
            icon.className = 'fa-solid fa-pause';
        } else {
            icon.className = 'fa-solid fa-play';
        }
    });
}

// Play / Pause
function playSong() {
    isPlaying = true;
    playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    audio.play();
    updateGridIcons();
}

function pauseSong() {
    isPlaying = false;
    playBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
    audio.pause();
    updateGridIcons();
}

function updateGridIcons() {
    document.querySelectorAll('.card-play-btn i').forEach((icon, index) => {
        if(index === songIndex && isPlaying) {
            icon.className = 'fa-solid fa-pause';
        } else {
            icon.className = 'fa-solid fa-play';
        }
    });
}

// Next / Prev
function prevSong() {
    songIndex--;
    if (songIndex < 0) {
        songIndex = songs.length - 1;
    }
    loadSong(songs[songIndex]);
    if (isPlaying) playSong();
}

function nextSong() {
    songIndex++;
    if (songIndex > songs.length - 1) {
        songIndex = 0;
    }
    loadSong(songs[songIndex]);
    if (isPlaying) playSong();
}

// Format time (seconds to M:SS)
function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// Update Progress
function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    
    if (duration) {
        const progressPercent = (currentTime / duration) * 100;
        progressFill.style.width = `${progressPercent}%`;
        
        currentTimeEl.innerText = formatTime(currentTime);
        totalTimeEl.innerText = formatTime(duration);
    }
}

// Set Progress (click on bar)
function setProgress(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;
    
    audio.currentTime = (clickX / width) * duration;
    if(!isPlaying) playSong();
}

// Set Volume
function setVolume(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const volumePercent = (clickX / width);
    
    audio.volume = volumePercent;
    volumeFill.style.width = `${volumePercent * 100}%`;
}

// Event Listeners
playBtn.addEventListener('click', () => {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
});

prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);

audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('loadedmetadata', updateProgress);
audio.addEventListener('ended', nextSong);

progressContainer.addEventListener('click', setProgress);
volumeContainer.addEventListener('click', setVolume);

if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = songs.filter(song => 
            song.title.toLowerCase().includes(term) || 
            song.artist.toLowerCase().includes(term) ||
            song.album.toLowerCase().includes(term)
        );
        renderAlbums(filtered);
    });
}

// Init call
init();
