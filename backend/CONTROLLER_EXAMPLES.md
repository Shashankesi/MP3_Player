# 📝 Database Controller Examples

Complete controller implementations for API endpoints using the Song and User models.

---

## Songs Controller

```javascript
// controllers/songs.js

const Song = require('../models/Song');
const User = require('../models/User');

/**
 * @route   GET /api/songs
 * @desc    Get all songs with pagination
 * @access  Public
 */
exports.getAllSongs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const songs = await Song.find()
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Song.countDocuments();

    res.json({
      success: true,
      data: songs,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        currentPage: page,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   GET /api/songs/:id
 * @desc    Get single song by ID
 * @access  Public
 */
exports.getSongById = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id)
      .populate('uploadedBy', 'name email');

    if (!song) {
      return res.status(404).json({ success: false, error: 'Song not found' });
    }

    res.json({ success: true, data: song });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   GET /api/songs/search
 * @desc    Search songs by title, artist, album, or genre (text search)
 * @access  Public
 */
exports.searchSongs = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ 
        success: false, 
        error: 'Search query required' 
      });
    }

    const results = await Song.find(
      { $text: { $search: query } },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .limit(20)
      .populate('uploadedBy', 'name');

    res.json({ success: true, data: results, count: results.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   GET /api/songs/genre/:genre
 * @desc    Get songs by genre
 * @access  Public
 */
exports.getSongsByGenre = async (req, res) => {
  try {
    const { genre } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    const songs = await Song.find({ genre })
      .sort({ playCount: -1 })
      .limit(limit)
      .populate('uploadedBy', 'name');

    res.json({ 
      success: true, 
      data: songs, 
      genre,
      count: songs.length 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   GET /api/songs/artist/:artist
 * @desc    Get all songs by artist
 * @access  Public
 */
exports.getSongsByArtist = async (req, res) => {
  try {
    const { artist } = req.params;

    const songs = await Song.find({ artist })
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'name');

    res.json({ success: true, data: songs });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   GET /api/songs/trending
 * @desc    Get top 10 trending songs by play count
 * @access  Public
 */
exports.getTrendingSongs = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const songs = await Song.find()
      .sort({ playCount: -1 })
      .limit(limit)
      .populate('uploadedBy', 'name');

    res.json({ success: true, data: songs });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   POST /api/songs
 * @desc    Create a new song (upload)
 * @access  Private (authenticated users)
 */
exports.createSong = async (req, res) => {
  try {
    const { title, artist, album, genre, duration, fileUrl, thumbnailUrl } = req.body;

    // Validate required fields
    if (!title || !artist || !genre || !duration || !fileUrl) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: title, artist, genre, duration, fileUrl',
      });
    }

    const song = new Song({
      title,
      artist,
      album: album || 'Unknown',
      genre,
      duration,
      fileUrl,
      thumbnailUrl: thumbnailUrl || 'https://via.placeholder.com/300x300',
      uploadedBy: req.user.id,
    });

    await song.save();
    await song.populate('uploadedBy', 'name email');

    res.status(201).json({ success: true, data: song });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   PUT /api/songs/:id
 * @desc    Update song metadata
 * @access  Private (song owner only)
 */
exports.updateSong = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({ success: false, error: 'Song not found' });
    }

    // Check ownership
    if (song.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        error: 'Not authorized to update this song' 
      });
    }

    const { title, artist, album, genre } = req.body;

    if (title) song.title = title;
    if (artist) song.artist = artist;
    if (album) song.album = album;
    if (genre) song.genre = genre;

    await song.save();

    res.json({ success: true, data: song });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   DELETE /api/songs/:id
 * @desc    Delete a song
 * @access  Private (song owner only)
 */
exports.deleteSong = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({ success: false, error: 'Song not found' });
    }

    // Check ownership
    if (song.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        error: 'Not authorized to delete this song' 
      });
    }

    await Song.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Song deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   PUT /api/songs/:id/increment-plays
 * @desc    Increment play count when song is played
 * @access  Private
 */
exports.incrementPlayCount = async (req, res) => {
  try {
    const song = await Song.findByIdAndUpdate(
      req.params.id,
      { $inc: { playCount: 1 } },
      { new: true }
    );

    if (!song) {
      return res.status(404).json({ success: false, error: 'Song not found' });
    }

    res.json({ success: true, data: song });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   GET /api/songs/recommendations/:id
 * @desc    Get recommended songs based on current song
 * @access  Private
 */
exports.getRecommendations = async (req, res) => {
  try {
    const { id } = req.params;
    const limit = parseInt(req.query.limit) || 5;

    // Get current song
    const song = await Song.findById(id);
    if (!song) {
      return res.status(404).json({ success: false, error: 'Song not found' });
    }

    // Get user's liked songs to exclude
    const user = await User.findById(req.user.id);

    // Find similar songs
    const recommendations = await Song.find({
      _id: {
        $ne: id,
        $nin: user.likedSongs || [],
      },
      $or: [
        { genre: song.genre },
        { artist: song.artist },
      ],
    })
      .sort({ playCount: -1 })
      .limit(limit)
      .populate('uploadedBy', 'name');

    res.json({ success: true, data: recommendations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
```

---

## User Controller (Song Interactions)

```javascript
// controllers/user.js

const User = require('../models/User');
const Song = require('../models/Song');

/**
 * @route   POST /api/users/like-song
 * @desc    Add song to user's liked list
 * @access  Private
 */
exports.likeSong = async (req, res) => {
  try {
    const { songId } = req.body;
    const userId = req.user.id;

    // Validate song exists
    const song = await Song.findById(songId);
    if (!song) {
      return res.status(404).json({ success: false, error: 'Song not found' });
    }

    // Add to liked songs if not already there
    const user = await User.findByIdAndUpdate(
      userId,
      { $addToSet: { likedSongs: songId } },
      { new: true }
    ).populate('likedSongs', 'title artist duration playCount');

    res.json({ 
      success: true, 
      message: 'Song added to liked', 
      likedCount: user.likedSongs.length 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   DELETE /api/users/unlike-song/:id
 * @desc    Remove song from user's liked list
 * @access  Private
 */
exports.unlikeSong = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const user = await User.findByIdAndUpdate(
      userId,
      { $pull: { likedSongs: id } },
      { new: true }
    ).populate('likedSongs', 'title artist duration');

    res.json({ 
      success: true, 
      message: 'Song removed from liked', 
      likedCount: user.likedSongs.length 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   GET /api/users/liked-songs
 * @desc    Get all liked songs for current user
 * @access  Private
 */
exports.getLikedSongs = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: 'likedSongs',
      select: 'title artist album genre duration fileUrl playCount uploadedBy',
      populate: { path: 'uploadedBy', select: 'name' },
    });

    res.json({ success: true, data: user.likedSongs });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   POST /api/users/recently-played
 * @desc    Add song to recently played list
 * @access  Private
 */
exports.addToRecentlyPlayed = async (req, res) => {
  try {
    const { songId } = req.body;
    const userId = req.user.id;

    // Validate song exists
    const song = await Song.findById(songId);
    if (!song) {
      return res.status(404).json({ success: false, error: 'Song not found' });
    }

    const user = await User.findById(userId);

    // Remove if already exists, add to beginning
    user.recentlyPlayed = user.recentlyPlayed.filter(
      (id) => id.toString() !== songId
    );
    user.recentlyPlayed.unshift(songId);

    // Keep only last 100 songs
    if (user.recentlyPlayed.length > 100) {
      user.recentlyPlayed = user.recentlyPlayed.slice(0, 100);
    }

    await user.save();
    await user.populate('recentlyPlayed', 'title artist duration');

    res.json({ success: true, data: user.recentlyPlayed });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   GET /api/users/recently-played
 * @desc    Get user's recently played songs
 * @access  Private
 */
exports.getRecentlyPlayed = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;

    const user = await User.findById(req.user.id).populate({
      path: 'recentlyPlayed',
      select: 'title artist album genre duration fileUrl playCount uploadedBy',
      populate: { path: 'uploadedBy', select: 'name' },
      options: { limit },
    });

    res.json({ success: true, data: user.recentlyPlayed });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   GET /api/users/profile
 * @desc    Get user profile with liked and recently played stats
 * @access  Private
 */
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password')
      .populate({
        path: 'likedSongs',
        select: 'title artist',
        options: { limit: 5 },
      })
      .populate({
        path: 'recentlyPlayed',
        select: 'title artist',
        options: { limit: 5 },
      });

    res.json({
      success: true,
      data: {
        ...user.toObject(),
        stats: {
          likedCount: user.likedSongs.length,
          recentlyPlayedCount: user.recentlyPlayed.length,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   GET /api/users/recommendations
 * @desc    Get personalized recommendations for user
 * @access  Private
 */
exports.getPersonalizedRecommendations = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const user = await User.findById(req.user.id).populate('likedSongs');

    if (!user.likedSongs.length) {
      // No preference data, return trending
      const trending = await Song.find()
        .sort({ playCount: -1 })
        .limit(limit);

      return res.json({ 
        success: true, 
        data: trending, 
        message: 'Based on trending' 
      });
    }

    // Get genres from liked songs
    const likedGenres = user.likedSongs.map((song) => song.genre);

    // Recommend songs from liked genres
    const recommendations = await Song.find({
      genre: { $in: likedGenres },
      _id: { $nin: user.likedSongs.map((s) => s._id) },
    })
      .sort({ playCount: -1 })
      .limit(limit)
      .populate('uploadedBy', 'name');

    res.json({ 
      success: true, 
      data: recommendations,
      message: 'Based on your preferences' 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @route   GET /api/users/stats
 * @desc    Get user listening statistics
 * @access  Private
 */
exports.getUserStats = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    // Get most played genres
    const likedSongs = await Song.find({
      _id: { $in: user.likedSongs }
    });

    const genreCount = {};
    likedSongs.forEach((song) => {
      genreCount[song.genre] = (genreCount[song.genre] || 0) + 1;
    });

    // Get favorite artists
    const artistCount = {};
    likedSongs.forEach((song) => {
      artistCount[song.artist] = (artistCount[song.artist] || 0) + 1;
    });

    res.json({
      success: true,
      data: {
        totalLiked: user.likedSongs.length,
        totalRecentlyPlayed: user.recentlyPlayed.length,
        favoriteGenres: Object.entries(genreCount)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5),
        favoriteArtists: Object.entries(artistCount)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
```

---

## Route Setup Example

```javascript
// routes/songs.js

const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const songsController = require('../controllers/songs');
const userController = require('../controllers/user');

// Public routes
router.get('/', songsController.getAllSongs);
router.get('/search', songsController.searchSongs);
router.get('/genre/:genre', songsController.getSongsByGenre);
router.get('/artist/:artist', songsController.getSongsByArtist);
router.get('/trending', songsController.getTrendingSongs);
router.get('/:id', songsController.getSongById);

// Private routes (authenticated)
router.post('/', authenticate, songsController.createSong);
router.put('/:id', authenticate, songsController.updateSong);
router.delete('/:id', authenticate, songsController.deleteSong);
router.put('/:id/increment-plays', authenticate, songsController.incrementPlayCount);
router.get('/:id/recommendations', authenticate, songsController.getRecommendations);

// User interactions
router.post('/like', authenticate, userController.likeSong);
router.delete('/like/:id', authenticate, userController.unlikeSong);
router.get('/user/liked-songs', authenticate, userController.getLikedSongs);
router.post('/user/recently-played', authenticate, userController.addToRecentlyPlayed);
router.get('/user/recently-played', authenticate, userController.getRecentlyPlayed);
router.get('/user/profile', authenticate, userController.getProfile);
router.get('/user/recommendations', authenticate, userController.getPersonalizedRecommendations);
router.get('/user/stats', authenticate, userController.getUserStats);

module.exports = router;
```

---

## Common Patterns

### Pagination
```javascript
const page = parseInt(req.query.page) || 1;
const limit = parseInt(req.query.limit) || 20;
const skip = (page - 1) * limit;

const items = await Song.find().skip(skip).limit(limit);
const total = await Song.countDocuments();

res.json({
  data: items,
  pagination: {
    total,
    pages: Math.ceil(total / limit),
    currentPage: page,
  },
});
```

### Population (Relationships)
```javascript
// Get song with user details
await Song.findById(id).populate('uploadedBy', 'name email');

// Nested population
await User.findById(userId)
  .populate({
    path: 'likedSongs',
    populate: { path: 'uploadedBy', select: 'name' },
  });
```

### Array Operations
```javascript
// Add to array (avoid duplicates)
await User.updateOne(
  { _id: userId },
  { $addToSet: { likedSongs: songId } }
);

// Remove from array
await User.updateOne(
  { _id: userId },
  { $pull: { likedSongs: songId } }
);

// Add to beginning and limit size
user.recentlyPlayed.unshift(songId);
user.recentlyPlayed = user.recentlyPlayed.slice(0, 50);
```

### Text Search
```javascript
await Song.find(
  { $text: { $search: "query" } },
  { score: { $meta: 'textScore' } }
).sort({ score: { $meta: 'textScore' } });
```

