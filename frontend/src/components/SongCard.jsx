import React, { useState } from 'react';
import { FaPlay, FaHeart, FaRegHeart } from 'react-icons/fa';
import { usePlayer } from '../hooks/usePlayer';

/**
 * SongCard Component
 * Displays individual song with metadata and play button
 */
const SongCard = ({ song, isLiked, onLike }) => {
  const { playSong } = usePlayer();
  const [isHovered, setIsHovered] = useState(false);

  const handlePlay = () => {
    playSong(song, [song]);
  };

  return (
    <div
      className="group relative p-4 rounded-lg bg-gradient-to-br from-dark-card to-dark-hover hover:from-dark-hover hover:to-dark-card transition-all duration-300 cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Thumbnail */}
      <div className="relative w-full aspect-square rounded-md overflow-hidden mb-4 bg-dark-bg">
        <img
          src={song.thumbnailUrl || 'https://via.placeholder.com/300x300?text=No+Image'}
          alt={song.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />

        {/* Play Button */}
        {isHovered && (
          <button
            onClick={handlePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/60 transition-colors"
          >
            <FaPlay className="text-primary text-3xl" />
          </button>
        )}

        {/* Like Button */}
        <button
          onClick={onLike}
          className="absolute top-2 right-2 bg-dark-bg/80 hover:bg-primary/80 p-2 rounded-full transition-colors"
        >
          {isLiked ? (
            <FaHeart className="text-primary" />
          ) : (
            <FaRegHeart className="text-white" />
          )}
        </button>
      </div>

      {/* Song Info */}
      <h3 className="text-white font-bold truncate hover:text-primary transition-colors">
        {song.title}
      </h3>
      <p className="text-gray-400 text-sm truncate">{song.artist}</p>
      <p className="text-gray-500 text-xs">{song.album}</p>
      <p className="text-gray-600 text-xs mt-1">
        {song.playCount} plays • {song.genre}
      </p>
    </div>
  );
};

export default SongCard;
