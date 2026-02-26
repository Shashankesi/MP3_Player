import React, { useState, useRef, useEffect } from 'react';
import {
  FaPlay,
  FaPause,
  FaStepBackward,
  FaStepForward,
  FaVolumeUp,
  FaHeart,
  FaRegHeart,
  FaSpinner,
} from 'react-icons/fa';
import { usePlayer } from '../hooks/usePlayer';

/**
 * PlayerBar Component
 * Fixed bottom music player with controls
 */
const PlayerBar = ({ onToggleLike, isLiked }) => {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    playSong,
    pauseSong,
    resumeSong,
    nextSong,
    previousSong,
    setCurrentTime,
    setDuration,
    setVolume,
  } = usePlayer();

  const audioRef = useRef(null);
  const [isDraggingProgress, setIsDraggingProgress] = useState(false);
  const [isDraggingVolume, setIsDraggingVolume] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  // Sync audio element with player state
  useEffect(() => {
    if (audioRef.current && currentSong) {
      // Use audioUrl from Jamendo or fileUrl from uploads
      let audioUrl = currentSong.audioUrl || currentSong.fileUrl;
      if (!audioUrl) {
        console.warn('❌ No audio URL found for song:', currentSong);
        return;
      }
      
      console.log('🎵 Setting up audio for:', currentSong.title, 'URL:', audioUrl);
      
      // Convert relative paths to absolute URLs for local uploads
      if (audioUrl.startsWith('/uploads/')) {
        const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        // Remove /api from the end to get the base server URL
        const baseUrl = apiBaseUrl.replace('/api', '');
        audioUrl = baseUrl + audioUrl;
        console.log('🔗 Resolved local URL to:', audioUrl);
      }
      
      // Reset audio element
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.src = '';
      
      // Set audio properties
      audioRef.current.src = audioUrl;
      audioRef.current.preload = 'metadata'; // Changed from 'auto' to avoid preloading entire file
      
      // Only set crossOrigin for local URLs, not for external URLs which may not support it
      if (audioUrl.startsWith('http://localhost')) {
        audioRef.current.crossOrigin = 'anonymous';
      } else if (audioUrl.startsWith('/uploads/')) {
        audioRef.current.crossOrigin = 'anonymous';
      } else {
        // For external URLs, don't set crossOrigin to avoid CORS issues
        audioRef.current.removeAttribute('crossOrigin');
      }
      
      if (isPlaying) {
        // Add small delay to ensure audio is ready
        setTimeout(() => {
          const playPromise = audioRef.current?.play();
          if (playPromise !== undefined) {
            playPromise
              .then(() => {
                console.log('✅ Playing:', currentSong.title);
                setIsBuffering(false);
              })
              .catch(err => {
                console.error('❌ Play error:', err.message);
                console.warn('Audio URL:', audioUrl);
                console.warn('Song source:', currentSong.source);
              });
          }
        }, 100);
      } else {
        audioRef.current.pause();
      }
    }
  }, [currentSong, isPlaying]);

  // Update volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Seek to position
  useEffect(() => {
    if (audioRef.current && !isDraggingProgress) {
      audioRef.current.currentTime = currentTime;
    }
  }, [currentTime, isDraggingProgress]);

  const handleProgressChange = (e) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
  };

  const handleProgressMouseDown = () => {
    setIsDraggingProgress(true);
  };

  const handleProgressMouseUp = () => {
    setIsDraggingProgress(false);
  };

  const handleVolumeChange = (e) => {
    setVolume(parseFloat(e.target.value));
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      pauseSong();
    } else {
      resumeSong();
    }
  };

  if (!currentSong) {
    return (
      <div className="fixed bottom-0 left-0 right-0 bg-dark-card border-t border-dark-hover p-4 text-center text-gray-400">
        <audio ref={audioRef} onTimeUpdate={() => {}} onLoadedMetadata={() => {}} />
        Select a song to play
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-dark-card to-dark-hover border-t border-dark-hover p-4 z-50">
      <audio
        ref={audioRef}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => {
          setDuration(audioRef.current?.duration || 0);
          setCurrentTime(0);
        }}
        onEnded={nextSong}
        onError={(e) => {
          console.error('❌ Audio Error:', e);
          console.error('Error details:', audioRef.current?.error);
        }}
        onCanPlay={() => {
          setIsBuffering(false);
          console.log('✅ Audio can play:', currentSong?.title);
        }}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => setIsBuffering(false)}
      />

      {/* Progress Bar */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs text-gray-400 w-10 text-right">
          {formatTime(currentTime)}
        </span>
        <input
          type="range"
          min="0"
          max={duration || 0}
          value={currentTime}
          onChange={handleProgressChange}
          onMouseDown={handleProgressMouseDown}
          onMouseUp={handleProgressMouseUp}
          onTouchStart={handleProgressMouseDown}
          onTouchEnd={handleProgressMouseUp}
          className="flex-1 h-1 bg-dark-bg rounded-full appearance-none cursor-pointer accent-primary"
        />
        <span className="text-xs text-gray-400 w-10">
          {formatTime(duration)}
        </span>
      </div>

      {/* Main Controls */}
      <div className="flex items-center justify-between">
        {/* Song Info */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <img
            src={currentSong.thumbnailUrl || 'https://via.placeholder.com/60x60?text=No+Image'}
            alt={currentSong.title}
            className="w-14 h-14 rounded object-cover"
          />
          <div className="flex-1 min-w-0">
            <p className="text-white font-bold truncate">{currentSong.title}</p>
            <p className="text-gray-400 text-sm truncate">{currentSong.artist}</p>
          </div>
        </div>

        {/* Player Controls */}
        <div className="flex items-center gap-6 mx-8">
          <button
            onClick={previousSong}
            className="text-gray-400 hover:text-primary transition-colors text-lg"
          >
            <FaStepBackward />
          </button>

          <button
            onClick={handlePlayPause}
            className="bg-primary hover:bg-primary/80 text-white p-3 rounded-full transition-colors disabled:opacity-75"
            disabled={isBuffering}
          >
            {isBuffering ? (
              <FaSpinner className="animate-spin" />
            ) : isPlaying ? (
              <FaPause />
            ) : (
              <FaPlay className="ml-0.5" />
            )}
          </button>

          <button
            onClick={nextSong}
            className="text-gray-400 hover:text-primary transition-colors text-lg"
          >
            <FaStepForward />
          </button>
        </div>

        {/* Volume and Like */}
        <div className="flex items-center gap-4 flex-1 justify-end">
          <button
            onClick={onToggleLike}
            className="text-gray-400 hover:text-primary transition-colors"
          >
            {isLiked ? <FaHeart className="text-primary" /> : <FaRegHeart />}
          </button>

          <div className="flex items-center gap-2 w-24">
            <FaVolumeUp className="text-gray-400 text-sm" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={handleVolumeChange}
              onMouseDown={() => setIsDraggingVolume(true)}
              onMouseUp={() => setIsDraggingVolume(false)}
              onTouchStart={() => setIsDraggingVolume(true)}
              onTouchEnd={() => setIsDraggingVolume(false)}
              className="flex-1 h-1 bg-dark-bg rounded-full appearance-none cursor-pointer accent-primary"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerBar;
