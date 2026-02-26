import React, { useState, useEffect } from 'react';
import { songService } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import ProtectedRoute from '../components/ProtectedRoute';
import SongCard from '../components/SongCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import { usePlayer } from '../hooks/usePlayer';

/**
 * Profile Page
 * Shows user profile and liked songs
 */
const Profile = () => {
  const { user } = useAuth();
  const { likedSongs, toggleLikeSong } = usePlayer();
  const [userLikedSongs, setUserLikedSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const fetchLikedSongs = async () => {
      try {
        setLoading(true);
        const response = await songService.getLikedSongs();
        setUserLikedSongs(response.data.data);
      } catch (error) {
        const id = Date.now();
        setToasts((prev) => [
          ...prev,
          {
            id,
            message: error.response?.data?.message || '❌ Failed to fetch liked songs',
            type: 'error',
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchLikedSongs();
  }, []);

  const handleLike = (songId) => {
    toggleLikeSong(songId);
    setUserLikedSongs((prev) => prev.filter((s) => s._id !== songId));
  };

  return (
    <ProtectedRoute>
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
          {/* Profile Section */}
          <div className="bg-gradient-to-r from-primary/20 to-transparent p-8 rounded-xl mb-12">
            <h1 className="text-4xl font-bold text-white mb-2">{user?.name}</h1>
            <p className="text-gray-400">{user?.email}</p>
            <p className="text-gray-500 mt-2">Member since {user?.createdAt && new Date(user.createdAt).toLocaleDateString()}</p>
          </div>

          {/* Liked Songs Section */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">❤️ Your Liked Songs {userLikedSongs.length > 0 && `(${userLikedSongs.length})`}</h2>

            {loading ? (
              <LoadingSpinner />
            ) : userLikedSongs.length === 0 ? (
              <div className="text-center py-12 bg-dark-card/50 rounded-lg">
                <p className="text-gray-400">No liked songs yet. Start liking songs to build your collection!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {userLikedSongs.map((song) => (
                  <SongCard
                    key={song._id}
                    song={song}
                    isLiked={true}
                    onLike={() => handleLike(song._id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default Profile;
