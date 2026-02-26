const mongoose = require('mongoose');

/**
 * Song Schema
 * Stores song metadata, file references, and engagement metrics
 */
const songSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a song title'],
      trim: true,
      index: true, // Index for fast lookups by title
    },
    artist: {
      type: String,
      required: [true, 'Please provide an artist name'],
      trim: true,
      index: true, // Index for artist filtering
    },
    album: {
      type: String,
      trim: true,
    },
    genre: {
      type: String,
      required: [true, 'Please specify a genre'],
      trim: true,
      index: true, // Index for genre-based filtering and recommendations
    },
    duration: {
      type: Number,
      required: [true, 'Please provide song duration in seconds'],
      min: [0, 'Duration cannot be negative'],
    },
    fileUrl: {
      type: String,
    },
    audioUrl: {
      type: String,
      // Audio stream URL (from Jamendo or uploaded)
    },
    thumbnailUrl: {
      type: String,
      default: 'https://via.placeholder.com/300x300?text=No+Album+Art',
    },
    playCount: {
      type: Number,
      default: 0,
      index: true, // Index for top tracks recommendations
    },
    source: {
      type: String,
      enum: ['jamendo', 'upload', 'other'],
      default: 'jamendo',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

/**
 * Compound index for text search across multiple fields
 */
songSchema.index({ title: 'text', artist: 'text', album: 'text', genre: 'text' });

/**
 * Virtual for formatted duration (MM:SS)
 */
songSchema.virtual('formattedDuration').get(function () {
  const minutes = Math.floor(this.duration / 60);
  const seconds = this.duration % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
});

module.exports = mongoose.model('Song', songSchema);
