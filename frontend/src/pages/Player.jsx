import React from 'react';

/**
 * Player Page (Not implemented in basic version)
 * Can be extended as a dedicated full-screen player
 */
const Player = () => {
  return (
    <div className="min-h-screen flex items-center justify-center pb-32">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">Now Playing</h1>
        <p className="text-gray-400">Use the player bar at the bottom to control playback</p>
      </div>
    </div>
  );
};

export default Player;
