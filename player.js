const audio = document.getElementById('audio');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const repeatBtn = document.getElementById('repeatBtn');
const progressTrack = document.getElementById('progressTrack');
const progressFill = document.getElementById('progressFill');
const progressThumb = document.getElementById('progressThumb');
const volumeTrack = document.getElementById('volumeTrack');
const volumeFill = document.getElementById('volumeFill');
const volumeThumb = document.getElementById('volumeThumb');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const songTitle = document.getElementById('songTitle');
const songArtist = document.getElementById('songArtist');
const albumArt = document.getElementById('albumArt');
const artWrap = document.getElementById('artWrap');
const playlistEl = document.getElementById('playlist');
const playlistCount = document.getElementById('playlistCount');
const iconPlay = playPauseBtn.querySelector('.icon-play');
const iconPause = playPauseBtn.querySelector('.icon-pause');

const tracks = [
  {
    title: 'Clair de Lune',
    artist: 'Claude Debussy',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    art: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=400&q=80',
    duration: '3:42'
  },
  {
    title: 'Midnight Drift',
    artist: 'Neon Sable',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    art: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&q=80',
    duration: '4:18'
  },
  {
    title: 'Velvet Hours',
    artist: 'Mara Sol',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    art: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80',
    duration: '3:55'
  },
  {
    title: 'Static Bloom',
    artist: 'Ether Twin',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    art: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80',
    duration: '5:10'
  },
  {
    title: 'Pale Orbit',
    artist: 'Lune Atlas',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    art: 'https://images.unsplash.com/photo-1446057032654-9d8885db76c6?w=400&q=80',
    duration: '4:02'
  },
  {
    title: 'Indigo Current',
    artist: 'Cassiel',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    art: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400&q=80',
    duration: '3:28'
  },
  {
    title: 'Glass Shore',
    artist: 'Mara Sol',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    art: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&q=80',
    duration: '4:47'
  },
  {
    title: 'Dusk Signal',
    artist: 'Neon Sable',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    art: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400&q=80',
    duration: '3:15'
  }
];

let currentTrack = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;
let isDraggingProgress = false;
let isDraggingVolume = false;
let shuffleOrder = [];

function formatTime(sec) {
  if (isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function buildShuffleOrder() {
  shuffleOrder = tracks.map((_, i) => i).filter(i => i !== currentTrack);
  for (let i = shuffleOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffleOrder[i], shuffleOrder[j]] = [shuffleOrder[j], shuffleOrder[i]];
  }
  shuffleOrder.unshift(currentTrack);
}

function loadTrack(index, autoplay) {
  const t = tracks[index];
  currentTrack = index;

  audio.src = t.src;
  audio.load();

  songTitle.textContent = t.title;
  songArtist.textContent = t.artist;
  albumArt.src = t.art;
  albumArt.alt = t.title;

  progressFill.style.width = '0%';
  progressThumb.style.left = '0%';
  currentTimeEl.textContent = '0:00';
  durationEl.textContent = t.duration;

  updatePlaylistActive();

  if (autoplay) {
    audio.play().then(() => setPlaying(true)).catch(() => {});
  } else {
    setPlaying(false);
  }
}

function setPlaying(state) {
  isPlaying = state;
  iconPlay.style.display = state ? 'none' : 'block';
  iconPause.style.display = state ? 'block' : 'none';

  if (state) {
    artWrap.classList.add('playing');
  } else {
    artWrap.classList.remove('playing');
  }

  updatePlaylistBars();
}

function togglePlay() {
  if (!audio.src) return;
  if (isPlaying) {
    audio.pause();
    setPlaying(false);
  } else {
    audio.play().then(() => setPlaying(true)).catch(() => {});
  }
}

function playNext() {
  let next;
  if (isShuffle) {
    const idx = shuffleOrder.indexOf(currentTrack);
    next = shuffleOrder[(idx + 1) % shuffleOrder.length];
  } else {
    next = (currentTrack + 1) % tracks.length;
  }
  loadTrack(next, true);
}

function playPrev() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  let prev;
  if (isShuffle) {
    const idx = shuffleOrder.indexOf(currentTrack);
    prev = shuffleOrder[(idx - 1 + shuffleOrder.length) % shuffleOrder.length];
  } else {
    prev = (currentTrack - 1 + tracks.length) % tracks.length;
  }
  loadTrack(prev, true);
}

function updateProgress() {
  if (isDraggingProgress || !audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progressFill.style.width = pct + '%';
  progressThumb.style.left = pct + '%';
  currentTimeEl.textContent = formatTime(audio.currentTime);
}

function seekTo(e) {
  const rect = progressTrack.getBoundingClientRect();
  const pct = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
  audio.currentTime = pct * audio.duration;
  progressFill.style.width = (pct * 100) + '%';
  progressThumb.style.left = (pct * 100) + '%';
  currentTimeEl.textContent = formatTime(audio.currentTime);
}

function setVolume(e) {
  const rect = volumeTrack.getBoundingClientRect();
  const pct = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
  audio.volume = pct;
  volumeFill.style.width = (pct * 100) + '%';
  volumeThumb.style.left = (pct * 100) + '%';
}

function buildPlaylist() {
  playlistEl.innerHTML = '';
  playlistCount.textContent = `${tracks.length} tracks`;

  tracks.forEach((t, i) => {
    const li = document.createElement('li');
    li.className = 'playlist-item';
    li.dataset.index = i;

    li.innerHTML = `
      <div class="track-num-wrap" style="position:relative;width:18px;flex-shrink:0;">
        <span class="track-num">${i + 1}</span>
        <div class="playing-bars" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);">
          <div class="bar"></div>
          <div class="bar"></div>
          <div class="bar"></div>
        </div>
      </div>
      <img class="track-art" src="${t.art}" alt="${t.title}" loading="lazy" />
      <div class="track-info">
        <div class="track-name">${t.title}</div>
        <div class="track-artist-name">${t.artist}</div>
      </div>
      <span class="track-dur">${t.duration}</span>
    `;

    li.addEventListener('click', () => {
      if (i === currentTrack) {
        togglePlay();
      } else {
        loadTrack(i, true);
      }
    });

    playlistEl.appendChild(li);
  });
}

function updatePlaylistActive() {
  document.querySelectorAll('.playlist-item').forEach((el, i) => {
    el.classList.toggle('active', i === currentTrack);
  });
}

function updatePlaylistBars() {
  document.querySelectorAll('.playlist-item').forEach((el, i) => {
    const bars = el.querySelector('.playing-bars');
    const num = el.querySelector('.track-num');
    if (i === currentTrack) {
      if (bars) bars.classList.toggle('paused', !isPlaying);
      if (num) num.style.display = 'none';
      if (bars) bars.style.display = 'flex';
    } else {
      if (bars) bars.style.display = 'none';
      if (num) num.style.display = 'block';
    }
  });
}

function scrollActiveIntoView() {
  const active = playlistEl.querySelector('.playlist-item.active');
  if (active) active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

playPauseBtn.addEventListener('click', togglePlay);
nextBtn.addEventListener('click', playNext);
prevBtn.addEventListener('click', playPrev);

shuffleBtn.addEventListener('click', () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle('on', isShuffle);
  if (isShuffle) buildShuffleOrder();
});

repeatBtn.addEventListener('click', () => {
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle('on', isRepeat);
  audio.loop = isRepeat;
});

progressTrack.addEventListener('mousedown', e => {
  isDraggingProgress = true;
  seekTo(e);
});

document.addEventListener('mousemove', e => {
  if (isDraggingProgress) seekTo(e);
  if (isDraggingVolume) setVolume(e);
});

document.addEventListener('mouseup', () => {
  isDraggingProgress = false;
  isDraggingVolume = false;
});

progressTrack.addEventListener('click', seekTo);

progressTrack.addEventListener('touchstart', e => {
  isDraggingProgress = true;
  seekTo(e.touches[0]);
}, { passive: true });

document.addEventListener('touchmove', e => {
  if (isDraggingProgress) seekTo(e.touches[0]);
  if (isDraggingVolume) setVolume(e.touches[0]);
}, { passive: true });

document.addEventListener('touchend', () => {
  isDraggingProgress = false;
  isDraggingVolume = false;
});

volumeTrack.addEventListener('mousedown', e => {
  isDraggingVolume = true;
  setVolume(e);
});

volumeTrack.addEventListener('click', setVolume);

volumeTrack.addEventListener('touchstart', e => {
  isDraggingVolume = true;
  setVolume(e.touches[0]);
}, { passive: true });

audio.addEventListener('timeupdate', updateProgress);

audio.addEventListener('loadedmetadata', () => {
  durationEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('ended', () => {
  if (!isRepeat) playNext();
});

audio.addEventListener('play', () => setPlaying(true));
audio.addEventListener('pause', () => setPlaying(false));

document.addEventListener('keydown', e => {
  const tag = document.activeElement.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  if (e.code === 'ArrowRight') { audio.currentTime = Math.min(audio.currentTime + 5, audio.duration); }
  if (e.code === 'ArrowLeft') { audio.currentTime = Math.max(audio.currentTime - 5, 0); }
  if (e.code === 'ArrowUp') { audio.volume = Math.min(audio.volume + 0.1, 1); volumeFill.style.width = (audio.volume * 100) + '%'; volumeThumb.style.left = (audio.volume * 100) + '%'; }
  if (e.code === 'ArrowDown') { audio.volume = Math.max(audio.volume - 0.1, 0); volumeFill.style.width = (audio.volume * 100) + '%'; volumeThumb.style.left = (audio.volume * 100) + '%'; }
});

buildPlaylist();
loadTrack(0, false);
audio.volume = 0.75;