/**
 * Songs Routes
 * Defines all song-related API endpoints
 * Includes Jamendo API integration
 */

const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const {
  fetchFromJamendo,
  getAllSongs,
  getSongById,
  searchSongs,
  getSongsByGenre,
  getTrendingSongs,
  playSong,
  getRecommendations,
  getStatistics,
  uploadSong,
  deleteSong,
  toggleLikeSong,
  getLikedSongs,
} = require('../controllers/songs');

/**
 * IMPORTANT: Fixed paths must come BEFORE parameterized paths for Express routing to work correctly
 */

/**
 * Jamendo Integration - Fetch and store songs from Jamendo API
 */
router.post('/fetch-from-jamendo', fetchFromJamendo);

/**
 * Fixed Path Routes - Must come before param routes
 */
router.get('/search', searchSongs);                         // Search songs by query
router.get('/trending', getTrendingSongs);                  // Get trending songs
router.get('/stats', getStatistics);                        // Get statistics
router.post('/upload', upload.single('mp3'), uploadSong);   // Upload new song
router.get('/liked', getLikedSongs);                        // Get liked songs

/**
 * Parameterized Routes - Must come after fixed paths
 */
router.get('/', getAllSongs);                               // Get all songs with pagination & sort
router.get('/genre/:genre', getSongsByGenre);              // Get songs by genre
router.get('/recommend/:id', getRecommendations);          // Get recommendations based on song
router.put('/play/:id', playSong);                         // Increment play count
router.post('/like/:id', toggleLikeSong);                  // Toggle like for a song
router.delete('/:id', deleteSong);                         // Delete a song
router.get('/:id', getSongById);                           // Get single song by ID (MUST be LAST)

module.exports = router;
