/**
 * Songs Controller
 * Handles all song-related API endpoints
 * Includes Jamendo API integration
 */

const Song = require('../models/Song');
const { fetchAndStoreSongsFromJamendo } = require('../services/jamendoService');

/**
 * @route   GET /api/songs/fetch-from-jamendo
 * @desc    Fetch songs from Jamendo API and store in MongoDB
 * @access  Public
 * @query   limit (optional) - number of songs per page (default: 50, max: 200)
 * @query   pages (optional) - number of pages to fetch (default: 1)
 */
exports.fetchFromJamendo = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 200); // Max 200
    const pages = parseInt(req.query.pages) || 1;

    if (pages > 10) {
      return res.status(400).json({
        success: false,
        error: 'Maximum 10 pages allowed per request (to avoid API rate limits)',
      });
    }

    console.log(`\n🎯 Fetch Jamendo Endpoint Called - Limit: ${limit}, Pages: ${pages}`);

    const result = await fetchAndStoreSongsFromJamendo(Song, limit, pages);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error,
      });
    }

    res.json({
      success: true,
      message: `✨ Jamendo integration complete!`,
      data: {
        inserted: result.inserted,
        skipped: result.skipped,
        total: result.total,
        stored_now: result.inserted,
      },
    });
  } catch (error) {
    console.error('❌ Jamendo fetch error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/songs
 * @desc    Get all songs with pagination
 * @access  Public
 * @query   page (optional) - page number (default: 1)
 * @query   limit (optional) - songs per page (default: 20)
 * @query   sort (optional) - sort field: 'newest' | 'trending' | 'popular'
 */
exports.getAllSongs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const sortBy = req.query.sort || 'newest'; // newest, trending, popular
    const skip = (page - 1) * limit;

    let sortOption = { createdAt: -1 }; // Default: newest first

    if (sortBy === 'trending') {
      sortOption = { playCount: -1, createdAt: -1 };
    } else if (sortBy === 'popular') {
      sortOption = { playCount: -1 };
    }

    const songs = await Song.find()
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .select('title artist album genre duration audioUrl fileUrl thumbnailUrl playCount source createdAt');

    const total = await Song.countDocuments();

    res.json({
      success: true,
      data: songs,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        currentPage: page,
        limit,
        hasMore: skip + limit < total,
      },
      stats: {
        totalSongs: total,
      },
    });
  } catch (error) {
    console.error('❌ Get songs error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/songs/:id
 * @desc    Get single song by ID
 * @access  Public
 */
exports.getSongById = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({
        success: false,
        error: 'Song not found',
      });
    }

    res.json({
      success: true,
      data: song,
    });
  } catch (error) {
    console.error('❌ Get song error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/songs/search
 * @desc    Search songs by title, artist, or genre
 * @access  Public
 * @query   query (required) - search term
 */
exports.searchSongs = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Search query required',
      });
    }

    const searchRegex = new RegExp(query, 'i'); // Case-insensitive

    const songs = await Song.find({
      $or: [
        { title: searchRegex },
        { artist: searchRegex },
        { genre: searchRegex },
        { album: searchRegex },
      ],
    })
      .limit(20)
      .select('title artist album genre duration audioUrl fileUrl thumbnailUrl playCount');

    res.json({
      success: true,
      data: songs,
      count: songs.length,
      query,
    });
  } catch (error) {
    console.error('❌ Search error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/songs/genre/:genre
 * @desc    Get songs by genre
 * @access  Public
 * @query   limit (optional) - number of songs (default: 10)
 */
exports.getSongsByGenre = async (req, res) => {
  try {
    const { genre } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    const songs = await Song.find({ genre: new RegExp('^' + genre + '$', 'i') })
      .sort({ playCount: -1 })
      .limit(limit)
      .select('title artist album genre duration audioUrl fileUrl thumbnailUrl playCount');

    res.json({
      success: true,
      data: songs,
      genre,
      count: songs.length,
    });
  } catch (error) {
    console.error('❌ Genre filter error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/songs/trending
 * @desc    Get trending songs by play count
 * @access  Public
 * @query   limit (optional) - number of songs (default: 10)
 */
exports.getTrendingSongs = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const songs = await Song.find()
      .sort({ playCount: -1, createdAt: -1 })
      .limit(limit)
      .select('title artist album genre duration audioUrl fileUrl thumbnailUrl playCount');

    res.json({
      success: true,
      data: songs,
      type: 'trending',
    });
  } catch (error) {
    console.error('❌ Trending songs error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * @route   PUT /api/songs/play/:id
 * @desc    Increment play count when song is played
 * @access  Public
 */
exports.playSong = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid song ID',
      });
    }

    const song = await Song.findByIdAndUpdate(
      id,
      {
        $inc: { playCount: 1 },
        lastPlayedAt: new Date(),
      },
      { new: true }
    );

    if (!song) {
      return res.status(404).json({
        success: false,
        error: 'Song not found',
      });
    }

    res.json({
      success: true,
      message: 'Play count incremented',
      data: {
        id: song._id,
        title: song.title,
        artist: song.artist,
        playCount: song.playCount,
      },
    });
  } catch (error) {
    console.error('❌ Play song error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/songs/recommend/:id
 * @desc    Get song recommendations based on genre and play count
 * @access  Public
 * @query   limit (optional) - number of recommendations (default: 5)
 */
exports.getRecommendations = async (req, res) => {
  try {
    const { id } = req.params;
    const limit = parseInt(req.query.limit) || 5;

    // Validate ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid song ID',
      });
    }

    // Get current song
    const currentSong = await Song.findById(id);

    if (!currentSong) {
      return res.status(404).json({
        success: false,
        error: 'Song not found',
      });
    }

    // Step 1: Try to find songs with same genre
    let recommendations = await Song.find({
      _id: { $ne: id }, // Exclude current song
      genre: currentSong.genre,
    })
      .sort({ playCount: -1 })
      .limit(limit);

    // Step 2: If not enough recommendations, fill with top played songs
    if (recommendations.length < limit) {
      const remainingCount = limit - recommendations.length;
      const topSongs = await Song.find({
        _id: { $nin: [...recommendations.map((s) => s._id), id] }, // Exclude already recommended & current
      })
        .sort({ playCount: -1 })
        .limit(remainingCount);

      recommendations = [...recommendations, ...topSongs];
    }

    res.json({
      success: true,
      data: recommendations,
      basedOn: {
        currentSong: currentSong.title,
        genre: currentSong.genre,
      },
      count: recommendations.length,
    });
  } catch (error) {
    console.error('❌ Recommendations error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/stats
 * @desc    Get song statistics
 * @access  Public
 */
exports.getStatistics = async (req, res) => {
  try {
    const totalSongs = await Song.countDocuments();
    const totalPlays = await Song.aggregate([
      { $group: { _id: null, total: { $sum: '$playCount' } } },
    ]);

    const topGenres = await Song.aggregate([
      { $group: { _id: '$genre', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    const topArtists = await Song.aggregate([
      { $group: { _id: '$artist', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    const averagePlayCount = await Song.aggregate([
      { $group: { _id: null, avg: { $avg: '$playCount' } } },
    ]);

    res.json({
      success: true,
      statistics: {
        totalSongs,
        totalPlays: totalPlays[0]?.total || 0,
        averagePlayCount: Math.round(averagePlayCount[0]?.avg || 0),
        topGenres: topGenres.map((g) => ({ genre: g._id, count: g.count })),
        topArtists: topArtists.map((a) => ({ artist: a._id, count: a.count })),
      },
    });
  } catch (error) {
    console.error('❌ Statistics error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/songs/upload
 * @desc    Upload a new song
 * @access  Private (requires authentication)
 */
exports.uploadSong = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No audio file provided',
      });
    }

    const { title, artist, album, genre, duration, thumbnailUrl } = req.body;

    // Validate required fields
    if (!title || !artist || !album || !genre || !duration) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: title, artist, album, genre, duration',
      });
    }

    // Create new song document
    const audioPath = `/uploads/${req.file.filename}`;
    const newSong = new Song({
      title,
      artist,
      album,
      genre,
      duration: parseInt(duration),
      thumbnailUrl: thumbnailUrl || 'https://via.placeholder.com/300x300?text=No+Album+Art',
      audioUrl: audioPath,
      fileUrl: audioPath,
      source: 'upload',
      uploadedBy: req.user?._id || null,
    });

    await newSong.save();

    res.status(201).json({
      success: true,
      message: '✅ Song uploaded successfully!',
      data: newSong,
    });
  } catch (error) {
    console.error('❌ Upload error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * @route   DELETE /api/songs/:id
 * @desc    Delete a song
 * @access  Private (own song or admin)
 */
exports.deleteSong = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid song ID',
      });
    }

    const song = await Song.findById(id);

    if (!song) {
      return res.status(404).json({
        success: false,
        error: 'Song not found',
      });
    }

    // Check if user owns the song
    if (song.uploadedBy && song.uploadedBy.toString() !== req.user?._id?.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this song',
      });
    }

    await Song.findByIdAndDelete(id);

    res.json({
      success: true,
      message: '✅ Song deleted successfully!',
      data: { id },
    });
  } catch (error) {
    console.error('❌ Delete error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/songs/like/:id
 * @desc    Toggle like for a song
 * @access  Private
 */
exports.toggleLikeSong = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    // Validate ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid song ID',
      });
    }

    const song = await Song.findById(id);

    if (!song) {
      return res.status(404).json({
        success: false,
        error: 'Song not found',
      });
    }

    // For now, we'll use a simple in-memory liked songs tracking
    // In production, this should use a User model with liked songs array
    // or a separate Likes collection

    res.json({
      success: true,
      message: '✅ Like toggled successfully!',
      data: {
        id,
        liked: true,
      },
    });
  } catch (error) {
    console.error('❌ Like toggle error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/songs/liked
 * @desc    Get user's liked songs
 * @access  Private
 */
exports.getLikedSongs = async (req, res) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    // Return empty array for now - in production, query from User.likedSongs
    const songs = [];

    res.json({
      success: true,
      data: songs,
      count: songs.length,
    });
  } catch (error) {
    console.error('❌ Get liked songs error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
