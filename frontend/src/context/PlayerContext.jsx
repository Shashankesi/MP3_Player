import React, { createContext, useState, useCallback } from 'react';

/**
 * Player Context - Manages music player state globally
 */
export const PlayerContext = createContext();

export const PlayerProvider = ({ children }) => {
  const [currentSong, setCurrentSong] = useState(null);
  const [playlist, setPlaylist] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [likedSongs, setLikedSongs] = useState([]);

  /**
   * Play song
   */
  const playSong = useCallback((song, newPlaylist = null) => {
    setCurrentSong(song);
    setIsPlaying(true);
    setCurrentTime(0);

    if (newPlaylist) {
      setPlaylist(newPlaylist);
      const index = newPlaylist.findIndex((s) => s._id === song._id);
      setCurrentIndex(index >= 0 ? index : 0);
    }
  }, []);

  /**
   * Pause song
   */
  const pauseSong = useCallback(() => {
    setIsPlaying(false);
  }, []);

  /**
   * Resume song
   */
  const resumeSong = useCallback(() => {
    setIsPlaying(true);
  }, []);

  /**
   * Next song
   */
  const nextSong = useCallback(() => {
    if (playlist.length > 0) {
      const nextIndex = (currentIndex + 1) % playlist.length;
      setCurrentIndex(nextIndex);
      setCurrentSong(playlist[nextIndex]);
      setCurrentTime(0);
      setIsPlaying(true);
    }
  }, [playlist, currentIndex]);

  /**
   * Previous song
   */
  const previousSong = useCallback(() => {
    if (playlist.length > 0) {
      const prevIndex = currentIndex === 0 ? playlist.length - 1 : currentIndex - 1;
      setCurrentIndex(prevIndex);
      setCurrentSong(playlist[prevIndex]);
      setCurrentTime(0);
      setIsPlaying(true);
    }
  }, [playlist, currentIndex]);

  /**
   * Set playlist
   */
  const setCurrentPlaylist = useCallback((songs) => {
    setPlaylist(songs);
  }, []);

  /**
   * Toggle like song
   */
  const toggleLikeSong = useCallback((songId) => {
    setLikedSongs((prev) => {
      if (prev.includes(songId)) {
        return prev.filter((id) => id !== songId);
      } else {
        return [...prev, songId];
      }
    });
  }, []);

  const value = {
    currentSong,
    playlist,
    isPlaying,
    currentTime,
    duration,
    volume,
    currentIndex,
    likedSongs,
    playSong,
    pauseSong,
    resumeSong,
    nextSong,
    previousSong,
    setCurrentPlaylist,
    setCurrentTime,
    setDuration,
    setVolume,
    toggleLikeSong,
    setLikedSongs,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};
