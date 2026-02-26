# Frontend Integration Guide - SoundWave Music Player

## 🎵 Complete Frontend Setup & Integration

This guide explains how to integrate the React frontend with the Jamendo API-powered backend.

---

## 📦 Backend Requirements

Before starting the frontend, ensure:
- ✅ Backend running on `http://localhost:5000`
- ✅ MongoDB connected
- ✅ Songs imported from Jamendo (via POST `/api/songs/fetch-from-jamendo`)
- ✅ Environment variables configured

```bash
# Terminal 1: Start backend
cd backend
npm install axios  # If not already installed
npm run dev
# Server running on http://localhost:5000 ✅
```

---

## 🚀 Frontend Startup

```bash
# Terminal 2: Start frontend
cd frontend
npm install  # If needed
npm run dev
# Vite server running on http://localhost:5173 ✅
```

---

## 🛠️ Frontend Axios Setup

Create `src/utils/api.js` for centralized API calls:

```javascript
// src/utils/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Song endpoints
export const songAPI = {
  // Jamendo Integration
  fetchFromJamendo: (limit = 50, pages = 1) =>
    apiClient.post('/songs/fetch-from-jamendo', null, {
      params: { limit, pages },
    }),

  // Get songs
  getAllSongs: (page = 1, limit = 20, sort = 'newest') =>
    apiClient.get('/songs', { params: { page, limit, sort } }),

  getSongById: (id) => apiClient.get(`/songs/${id}`),

  // Search
  searchSongs: (query) =>
    apiClient.get('/songs/search', { params: { query } }),

  // Filter
  getSongsByGenre: (genre, limit = 10) =>
    apiClient.get(`/songs/genre/${genre}`, { params: { limit } }),

  getTrendingSongs: (limit = 10) =>
    apiClient.get('/songs/trending', { params: { limit } }),

  // Playback
  playSong: (id) => apiClient.put(`/songs/play/${id}`),

  // Recommendations
  getRecommendations: (id, limit = 5) =>
    apiClient.get(`/songs/recommend/${id}`, { params: { limit } }),

  // Statistics
  getStatistics: () => apiClient.get('/stats'),
};

export default apiClient;
```

---

## 📱 Component Examples

### 1. App.js - Initialize Jamendo Songs on Load

```javascript
// src/App.js
import { useEffect, useState } from 'react';
import { songAPI } from './utils/api';
import SongLibrary from './components/SongLibrary';
import Player from './components/Player';

function App() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [songsImported, setSongsImported] = useState(false);

  useEffect(() => {
    // Check if we need to import songs on first load
    const importJamendoSongs = async () => {
      try {
        // Try to fetch existing songs first
        const response = await songAPI.getAllSongs(1, 1);
        
        if (response.data.pagination.total === 0) {
          // No songs, import from Jamendo
          console.log('📥 Importing songs from Jamendo...');
          const importResult = await songAPI.fetchFromJamendo(100, 1);
          console.log(`✅ Imported ${importResult.data.data.inserted} songs!`);
          setSongsImported(true);
        }

        // Load all songs
        loadSongs();
      } catch (error) {
        console.error('Error loading songs:', error);
      } finally {
        setLoading(false);
      }
    };

    importJamendoSongs();
  }, []);

  const loadSongs = async () => {
    try {
      const response = await songAPI.getAllSongs(1, 50, 'trending');
      setSongs(response.data.data);
    } catch (error) {
      console.error('Error fetching songs:', error);
    }
  };

  if (loading) {
    return <div>Loading music library...</div>;
  }

  return (
    <div className="app">
      <header>
        <h1>🎵 SoundWave Music Player</h1>
        {songsImported && <p>📥 Songs imported from Jamendo!</p>}
      </header>
      <SongLibrary songs={songs} onLoadMore={loadSongs} />
      <Player />
    </div>
  );
}

export default App;
```

---

### 2. SongLibrary Component - Display All Songs

```javascript
// src/components/SongLibrary.js
import { useEffect, useState } from 'react';
import { songAPI } from '../utils/api';
import SongCard from './SongCard';

function SongLibrary() {
  const [songs, setSongs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSongs();
  }, [page, sortBy]);

  const fetchSongs = async () => {
    setLoading(true);
    try {
      const response = await songAPI.getAllSongs(page, 20, sortBy);
      setSongs(response.data.data);
      setTotalPages(response.data.pagination.pages);
    } catch (error) {
      console.error('Error fetching songs:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="song-library">
      <div className="controls">
        <h2>🎵 Music Library</h2>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="newest">Newest First</option>
          <option value="trending">Most Trending</option>
          <option value="popular">Most Popular</option>
        </select>
      </div>

      {loading ? (
        <div>Loading songs...</div>
      ) : (
        <>
          <div className="song-grid">
            {songs.map((song) => (
              <SongCard key={song._id} song={song} />
            ))}
          </div>

          <div className="pagination">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
            >
              ← Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
            >
              Next →
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default SongLibrary;
```

---

### 3. Player Component - Play & Track Songs

```javascript
// src/components/Player.js
import { useState, useRef, useEffect } from 'react';
import { songAPI } from '../utils/api';

function Player({ song }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [recommendations, setRecommendations] = useState([]);
  const audioRef = useRef(null);

  useEffect(() => {
    if (!song) return;

    // Load recommendations when song changes
    loadRecommendations();
  }, [song]);

  const playSong = async () => {
    if (!song) return;

    try {
      // Increment play count in database
      await songAPI.playSong(song._id);
      
      // Start playing
      if (audioRef.current) {
        audioRef.current.src = song.audioUrl;
        audioRef.current.play();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error playing song:', error);
    }
  };

  const pauseSong = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const loadRecommendations = async () => {
    try {
      const response = await songAPI.getRecommendations(song._id, 5);
      setRecommendations(response.data.data);
    } catch (error) {
      console.error('Error loading recommendations:', error);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!song) {
    return <div className="player">Select a song to play</div>;
  }

  return (
    <div className="player">
      <div className="now-playing">
        <img src={song.thumbnailUrl} alt={song.title} />
        <div className="song-info">
          <h3>{song.title}</h3>
          <p>{song.artist}</p>
          <small>{song.album}</small>
        </div>
      </div>

      <div className="player-controls">
        <button onClick={isPlaying ? pauseSong : playSong}>
          {isPlaying ? '⏸️ Pause' : '▶️ Play'}
        </button>
      </div>

      <div className="progress-bar">
        <span>{formatTime(currentTime)}</span>
        <input
          type="range"
          min="0"
          max={song.duration}
          value={currentTime}
          onChange={(e) => {
            const time = e.target.value;
            audioRef.current.currentTime = time;
            setCurrentTime(time);
          }}
        />
        <span>{formatTime(song.duration)}</span>
      </div>

      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="recommendations">
        <h4>🎎 Recommended</h4>
        <div className="recommendations-list">
          {recommendations.map((rec) => (
            <div key={rec._id} className="recommendation-card">
              <img src={rec.thumbnailUrl} alt={rec.title} />
              <p>{rec.title}</p>
              <small>{rec.artist}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Player;
```

---

### 4. Search Component

```javascript
// src/components/SearchBar.js
import { useState } from 'react';
import { songAPI } from '../utils/api';

function SearchBar({ onResults }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    try {
      const response = await songAPI.searchSongs(query);
      setResults(response.data.data);
      onResults(response.data.data);
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  return (
    <div className="search-bar">
      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search songs, artists, genres..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit">🔍 Search</button>
      </form>
      {results.length > 0 && (
        <div className="search-results">
          Found {results.length} results
        </div>
      )}
    </div>
  );
}

export default SearchBar;
```

---

### 5. Genre Browser Component

```javascript
// src/components/GenreBrowser.js
import { useState, useEffect } from 'react';
import { songAPI } from '../utils/api';

function GenreBrowser() {
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [genreSongs, setGenreSongs] = useState([]);

  const GENRES = [
    'Electronic',
    'Rock',
    'Pop',
    'Jazz',
    'Classical',
    'Hip-Hop',
    'Country',
    'Indie'
  ];

  const handleGenreClick = async (genre) => {
    setSelectedGenre(genre);
    try {
      const response = await songAPI.getSongsByGenre(genre, 10);
      setGenreSongs(response.data.data);
    } catch (error) {
      console.error('Error fetching genre songs:', error);
    }
  };

  return (
    <div className="genre-browser">
      <h2>🎸 Browse by Genre</h2>
      
      <div className="genre-buttons">
        {GENRES.map((genre) => (
          <button
            key={genre}
            className={selectedGenre === genre ? 'active' : ''}
            onClick={() => handleGenreClick(genre)}
          >
            {genre}
          </button>
        ))}
      </div>

      {selectedGenre && (
        <div className="genre-results">
          <h3>Top {selectedGenre} Songs</h3>
          <div className="song-list">
            {genreSongs.map((song) => (
              <div key={song._id} className="song-item">
                <span>{song.title}</span>
                <small>{song.artist}</small>
                <span>🔄 {song.playCount} plays</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default GenreBrowser;
```

---

### 6. Trending & Statistics Component

```javascript
// src/components/Dashboard.js
import { useEffect, useState } from 'react';
import { songAPI } from '../utils/api';

function Dashboard() {
  const [trending, setTrending] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [trendingRes, statsRes] = await Promise.all([
        songAPI.getTrendingSongs(10),
        songAPI.getStatistics(),
      ]);

      setTrending(trendingRes.data.data);
      setStats(statsRes.data.statistics);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  if (!stats) return <div>Loading dashboard...</div>;

  return (
    <div className="dashboard">
      <div className="stats-overview">
        <div className="stat-card">
          <h4>📚 Total Songs</h4>
          <p className="stat-value">{stats.totalSongs}</p>
        </div>
        <div className="stat-card">
          <h4>▶️ Total Plays</h4>
          <p className="stat-value">{stats.totalPlays}</p>
        </div>
        <div className="stat-card">
          <h4>📊 Avg Play Count</h4>
          <p className="stat-value">{stats.averagePlayCount}</p>
        </div>
      </div>

      <div className="trending-section">
        <h3>🔥 Trending Now</h3>
        <div className="trending-list">
          {trending.map((song, idx) => (
            <div key={song._id} className="trending-item">
              <span className="rank">#{idx + 1}</span>
              <img src={song.thumbnailUrl} alt={song.title} />
              <div>
                <p>{song.title}</p>
                <small>{song.artist}</small>
              </div>
              <span className="plays">🔄 {song.playCount}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="genres-section">
        <h3>🎵 Top Genres</h3>
        {stats.topGenres.map((g) => (
          <div key={g.genre} className="genre-bar">
            <span>{g.genre}</span>
            <div className="bar">
              <div
                className="fill"
                style={{ width: `${(g.count / stats.topGenres[0].count) * 100}%` }}
              />
            </div>
            <span>{g.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
```

---

## 🎨 CSS Example - Tailwind Classes

Add to your Tailwind configuration or component styles:

```jsx
// Example with Tailwind
<div className="flex items-center justify-between gap-4 p-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
  <img className="w-16 h-16 rounded-lg shadow-lg" src={song.thumbnailUrl} />
  <div className="flex-1">
    <h3 className="text-lg font-bold text-white">{song.title}</h3>
    <p className="text-sm text-purple-100">{song.artist}</p>
  </div>
  <button
    onClick={() => playSong(song._id)}
    className="bg-white text-purple-600 px-4 py-2 rounded-lg font-bold hover:bg-purple-50"
  >
    ▶️ Play
  </button>
</div>
```

---

## 🔄 Complete User Flow

```javascript
// src/App.js - Complete flow example
import { useEffect, useState } from 'react';
import { songAPI } from './utils/api';

function App() {
  const [appState, setAppState] = useState({
    page: 'library', // 'library', 'search', 'genre', 'trending', 'player'
    currentSong: null,
    songs: [],
    query: '',
  });

  useEffect(() => {
    // Initialize on app load
    const init = async () => {
      const songsRes = await songAPI.getAllSongs(1, 50);
      setAppState(prev => ({ ...prev, songs: songsRes.data.data }));
    };
    init();
  }, []);

  const handlePlaySong = async (song) => {
    await songAPI.playSong(song._id);
    setAppState(prev => ({ ...prev, currentSong: song, page: 'player' }));
  };

  const handleSearch = async (query) => {
    const results = await songAPI.searchSongs(query);
    setAppState(prev => ({ ...prev, songs: results.data.data, page: 'search' }));
  };

  return (
    <div className="app">
      {/* Navigation */}
      <nav className="flex gap-4 p-4 bg-gray-900 text-white">
        <button onClick={() => setAppState(prev => ({ ...prev, page: 'library' }))}>
          📚 Library
        </button>
        <button onClick={() => setAppState(prev => ({ ...prev, page: 'trending' }))}>
          🔥 Trending
        </button>
        <button onClick={() => setAppState(prev => ({ ...prev, page: 'genre' }))}>
          🎸 Genres
        </button>
        <input
          type="text"
          placeholder="Search..."
          onChange={(e) => handleSearch(e.target.value)}
          className="ml-auto px-3 py-1 rounded text-black"
        />
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        {appState.page === 'library' && <SongLibrary songs={appState.songs} onPlay={handlePlaySong} />}
        {appState.page === 'search' && <SearchResults songs={appState.songs} onPlay={handlePlaySong} />}
        {appState.page === 'trending' && <TrendingPage onPlay={handlePlaySong} />}
        {appState.page === 'genre' && <GenreBrowser onPlay={handlePlaySong} />}
        {appState.page === 'player' && <Player song={appState.currentSong} />}
      </main>
    </div>
  );
}

export default App;
```

---

## 🧪 Testing the Integration

```bash
# Terminal 1: Check backend is running
curl http://localhost:5000

# Terminal 2: Check if songs exist
curl http://localhost:5000/api/songs

# Terminal 3: If no songs, import from Jamendo
curl -X POST http://localhost:5000/api/songs/fetch-from-jamendo?limit=50&pages=1

# Terminal 4: Import more songs if needed
curl -X POST "http://localhost:5000/api/songs/fetch-from-jamendo?limit=100&pages=2"

# Terminal 5: Verify frontend can fetch
curl http://localhost:5000/api/songs?sort=trending&limit=10
```

---

## ✅ Integration Checklist

- [ ] Backend server running on port 5000
- [ ] MongoDB connected successfully
- [ ] Jamendo songs imported (at least 50 songs)
- [ ] Frontend running on port 5173
- [ ] Axios configured and imported
- [ ] API endpoints tested with curl
- [ ] React components created for:
  - [ ] Song Library display
  - [ ] Player with play count tracking
  - [ ] Search functionality
  - [ ] Genre browser
  - [ ] Recommendations
  - [ ] Statistics/Dashboard
- [ ] Tailwind CSS configured
- [ ] Testing complete

---

## 🐛 Common Issues

| Issue | Solution |
|-------|----------|
| CORS errors | Backend running? Check PORT=5000 in .env |
| 404 on /api/songs | Routes not registered in server.js |
| Empty song list | Run fetch-from-jamendo endpoint |
| Audio not playing | Check audioUrl is valid Jamendo stream |
| Recommendations empty | Make sure song has genre assigned |
| Search not working | Check database has text index |

---

**Updated:** February 23, 2024  
**Status:** ✅ Ready to Integrate
