import React, { useState, useRef, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import PlayerBar from './components/PlayerBar';
import Toast from './components/Toast';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Upload from './pages/Upload';
import Profile from './pages/Profile';
import Player from './pages/Player';

// Context & Services
import { AuthProvider } from './context/AuthContext';
import { PlayerProvider } from './context/PlayerContext';
import { usePlayer } from './hooks/usePlayer';
import { songService } from './services/api';

/**
 * Main App Component
 */
function AppContent() {
  const { currentSong, likedSongs, toggleLikeSong } = usePlayer();
  const [toasts, setToasts] = useState([]);

  const handleToggleLike = async () => {
    try {
      await songService.toggleLikeSong(currentSong._id);
      toggleLikeSong(currentSong._id);
      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        {
          id,
          message: likedSongs.includes(currentSong._id) ? '💔 Removed from liked' : '❤️ Added to liked',
          type: 'info',
        },
      ]);
    } catch (error) {
      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        { id, message: '❌ Failed to update like status', type: 'error' },
      ]);
    }
  };

  return (
    <Router>
      <div className="bg-dark-bg text-white min-h-screen">
        {/* Toast Container */}
        <div className="fixed top-20 right-4 space-y-2 z-50">
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              message={toast.message}
              type={toast.type}
              onClose={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
            />
          ))}
        </div>

        {/* Navigation */}
        <Navbar />

        {/* Routes */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/player" element={<Player />} />
        </Routes>

        {/* Bottom Player Bar */}
        <PlayerBar
          onToggleLike={handleToggleLike}
          isLiked={currentSong ? likedSongs.includes(currentSong._id) : false}
        />
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <AppContent />
      </PlayerProvider>
    </AuthProvider>
  );
}

export default App;
