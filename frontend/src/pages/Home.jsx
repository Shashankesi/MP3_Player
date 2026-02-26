import React, { useState, useEffect } from 'react';
import { songService } from '../services/api';
import SongCard from '../components/SongCard';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import { usePlayer } from '../hooks/usePlayer';
import { useAuth } from '../hooks/useAuth';

/**
 * Home Page
 * Displays all songs and recommended section
 */
const Home = () => {
  const [songs, setSongs] = useState([]);
  const [filteredSongs, setFilteredSongs] = useState([]);
  const [recommendedSongs, setRecommendedSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const { likedSongs, toggleLikeSong } = usePlayer();
  const { isAuthenticated } = useAuth();

  // Fetch all songs
  useEffect(() => {
    const fetchSongs = async () => {
      try {
        setLoading(true);
        const response = await songService.getAllSongs();
        setSongs(response.data.data);
        setFilteredSongs(response.data.data);

        // Fetch recommended songs if available
        if (response.data.data.length > 0) {
          try {
            const recResponse = await songService.getRecommendedSongs(response.data.data[0]._id);
            setRecommendedSongs(recResponse.data.data);
          } catch (err) {
            // Silently fail for recommended songs
          }
        }
      } catch (error) {
        const id = Date.now();
        setToasts((prev) => [
          ...prev,
          { id, message: '❌ Failed to fetch songs', type: 'error' },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchSongs();
  }, []);

  // Search songs
  const handleSearch = (query) => {
    if (!query.trim()) {
      setFilteredSongs(songs);
      return;
    }

    const filtered = songs.filter(
      (song) =>
        song.title.toLowerCase().includes(query.toLowerCase()) ||
        song.artist.toLowerCase().includes(query.toLowerCase()) ||
        song.album.toLowerCase().includes(query.toLowerCase())
    );

    setFilteredSongs(filtered);
  };

  // Handle like toggle
  const handleLike = (songId) => {
    toggleLikeSong(songId);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="pb-32">
      {/* Toast Notifications */}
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

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Welcome to <span className="text-primary">SoundWave</span>
          </h1>
          <p className="text-gray-400 text-lg">Discover and enjoy your favorite music</p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <SearchBar onSearch={handleSearch} />
        </div>

        {/* All Songs Section */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">All Songs {filteredSongs.length > 0 && `(${filteredSongs.length})`}</h2>

          {filteredSongs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400">No songs found. Upload some songs to get started!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredSongs.map((song) => (
                <SongCard
                  key={song._id}
                  song={song}
                  isLiked={likedSongs.includes(song._id)}
                  onLike={() => handleLike(song._id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Recommended Songs Section */}
        {recommendedSongs.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-white mb-6">✨ Recommended for You</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendedSongs.map((song) => (
                <SongCard
                  key={song._id}
                  song={song}
                  isLiked={likedSongs.includes(song._id)}
                  onLike={() => handleLike(song._id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
