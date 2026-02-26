# 📊 SoundWave Database Setup Guide

Complete database design documentation for the SoundWave MP3 Music Player.

---

## Table of Contents
1. [Database Schema](#database-schema)
2. [Indexes Explanation](#indexes-explanation)
3. [Recommendations Logic](#recommendations-logic)
4. [Running the Seed Script](#running-the-seed-script)
5. [Example Queries](#example-queries)
6. [Best Practices](#best-practices)

---

## Database Schema

### User Model

```
User
├── _id: ObjectId (auto)
├── name: String (required, trimmed)
├── email: String (required, unique, lowercase)
├── password: String (required, hashed, minlength: 6)
├── likedSongs: [ObjectId] (references Song)
├── recentlyPlayed: [ObjectId] (references Song)
├── createdAt: Date (auto)
└── updatedAt: Date (auto)
```

**Key Features:**
- Email is indexed for uniqueness
- Password is automatically hashed using bcryptjs with salt rounds = 10
- `likedSongs` stores user's favorite songs
- `recentlyPlayed` stores song playback history
- `select: false` on password ensures it's never returned in queries by default

---

### Song Model

```
Song
├── _id: ObjectId (auto)
├── title: String (required, trimmed, indexed)
├── artist: String (required, trimmed, indexed)
├── album: String (trimmed)
├── genre: String (required, trimmed, indexed)
├── duration: Number (required, seconds)
├── fileUrl: String (required, MP3 file path)
├── thumbnailUrl: String (default: placeholder URL)
├── playCount: Number (default: 0, indexed)
├── uploadedBy: ObjectId (references User)
├── createdAt: Date (auto)
└── updatedAt: Date (auto)
```

**Virtual Fields:**
- `formattedDuration`: Returns duration in MM:SS format

---

## Indexes Explanation

### Individual Field Indexes

| Field | Index Type | Purpose | Performance Gain |
|-------|-----------|---------|------------------|
| `title` | Single | Fast song lookup by title | ~10x faster for `.find({ title: ... })` |
| `artist` | Single | Artist filtering & browsing | ~10x faster for artist-based queries |
| `genre` | Single | Genre-based recommendations | ~10x faster for genre filtering |
| `playCount` | Single | Top tracks sorting & ranking | ~8x faster for `.sort({ playCount: -1 })` |

### Compound Text Index

```javascript
{ title: 'text', artist: 'text', album: 'text', genre: 'text' }
```

**Purpose:** Enable full-text search across multiple fields
```javascript
// Example: Search for "love song jazz"
Song.find({ $text: { $search: "love song jazz" } })
```

### Email Unique Index

```javascript
{ email: 1 } + unique: true
```

**Purpose:** Ensure no duplicate accounts & prevent multiple users with same email

---

## Recommendations Logic

### 1. Songs by Same Genre

```javascript
async function recommendByGenre(currentSongId, userId, limit = 5) {
  const currentSong = await Song.findById(currentSongId);
  
  const recommendations = await Song.find({
    genre: currentSong.genre,
    _id: { $ne: currentSongId }, // Exclude current song
  })
    .limit(limit)
    .exec();
  
  return recommendations;
}
```

**Use Case:** "Discover more songs in this genre"

---

### 2. Songs by Same Artist

```javascript
async function recommendByArtist(currentSongId, limit = 5) {
  const currentSong = await Song.findById(currentSongId);
  
  const recommendations = await Song.find({
    artist: currentSong.artist,
    _id: { $ne: currentSongId },
  })
    .limit(limit)
    .exec();
  
  return recommendations;
}
```

**Use Case:** "Explore other songs by this artist"

---

### 3. Top 5 Trending Songs

```javascript
async function getTopTrendingSongs(limit = 5) {
  return await Song.find()
    .sort({ playCount: -1 })
    .limit(limit)
    .exec();
}
```

**Use Case:** "What's trending now?"

---

### 4. Personalized Recommendations (Advanced)

```javascript
async function getPersonalizedRecommendations(userId, limit = 5) {
  // Get user's liked songs to understand preferences
  const user = await User.findById(userId).populate('likedSongs');
  
  if (!user.likedSongs.length) {
    // No preference data, return trending
    return await Song.find()
      .sort({ playCount: -1 })
      .limit(limit);
  }
  
  // Get genres from liked songs
  const likedGenres = user.likedSongs.map((song) => song.genre);
  
  // Recommend songs from liked genres
  return await Song.find({
    genre: { $in: likedGenres },
    _id: { $nin: user.likedSongs.map((s) => s._id) }, // Exclude already liked
  })
    .sort({ playCount: -1 })
    .limit(limit);
}
```

---

### 5. Similar Songs Algorithm

```javascript
async function getSimilarSongs(songId, userId = null, limit = 5) {
  const song = await Song.findById(songId);
  
  let query = {
    _id: { $ne: songId },
    $or: [
      { genre: song.genre },
      { artist: song.artist },
    ]
  };
  
  // Exclude user's liked songs if provided
  if (userId) {
    const user = await User.findById(userId);
    query._id = {
      ...query._id,
      $nin: user.likedSongs,
    };
  }
  
  return await Song.find(query)
    .sort({ playCount: -1 })
    .limit(limit);
}
```

---

## Running the Seed Script

### Prerequisites
- ✅ MongoDB connection configured in `.env`
- ✅ All npm dependencies installed
- ✅ Models folder with User.js and Song.js

### Steps

1. **Ensure MongoDB is running**
   ```bash
   # For local MongoDB
   mongod --dbpath="C:\data\db"
   
   # Or use MongoDB Atlas (cloud)
   ```

2. **Run the seed script**
   ```bash
   node seed.js
   ```

3. **Expected Output**
   ```
   ✅ MongoDB Connected
   🗑️  Cleared existing data
   👤 Sample user created: john@example.com
   🎵 10 songs seeded successfully
   ❤️  User playlist updated

   📊 Database Statistics:
      Users: 1
      Songs: 10
      Total Plays: 3,847

   ✨ Seed process completed successfully!
   🔌 Database connection closed
   ```

### What Gets Created

| Type | Count | Details |
|------|-------|---------|
| Users | 1 | Email: john@example.com, Password: password123 |
| Songs | 10 | Various genres (Electronic, Pop, Jazz, etc.) |
| Sample Data | Random | Each song has random playCount (50-550) |

---

## Example Queries

### Backend Controller Examples

```javascript
// ===== GET: All Songs =====
async getAllSongs(req, res) {
  try {
    const songs = await Song.find()
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(songs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ===== GET: Search Songs =====
async searchSongs(req, res) {
  try {
    const { query } = req.query;
    
    const results = await Song.find({
      $text: { $search: query }
    })
      .sort({ score: { $meta: 'textScore' } })
      .limit(20);
    
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ===== GET: Top Songs by Genre =====
async getSongsByGenre(req, res) {
  try {
    const { genre } = req.params;
    
    const songs = await Song.find({ genre })
      .sort({ playCount: -1 })
      .limit(10);
    
    res.json(songs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ===== GET: Top Songs by Artist =====
async getSongsByArtist(req, res) {
  try {
    const { artist } = req.params;
    
    const songs = await Song.find({ artist })
      .sort({ createdAt: -1 })
      .limit(20);
    
    res.json(songs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ===== GET: Trending Songs (Top 10) =====
async getTrendingSongs(req, res) {
  try {
    const songs = await Song.find()
      .sort({ playCount: -1 })
      .limit(10)
      .populate('uploadedBy', 'name');
    
    res.json(songs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ===== POST: Add Song to Liked =====
async likeSong(req, res) {
  try {
    const userId = req.user.id;
    const { songId } = req.body;
    
    // Validate song exists
    const song = await Song.findById(songId);
    if (!song) {
      return res.status(404).json({ error: 'Song not found' });
    }
    
    // Add to likedSongs if not already there
    const user = await User.findByIdAndUpdate(
      userId,
      { $addToSet: { likedSongs: songId } },
      { new: true }
    );
    
    res.json({ message: 'Song added to liked', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ===== POST: Add to Recently Played =====
async addToRecentlyPlayed(req, res) {
  try {
    const userId = req.user.id;
    const { songId } = req.body;
    
    const user = await User.findById(userId);
    
    // Remove if already in list and add to beginning
    user.recentlyPlayed = user.recentlyPlayed.filter(
      (id) => id.toString() !== songId
    );
    user.recentlyPlayed.unshift(songId);
    
    // Keep only last 50 songs
    if (user.recentlyPlayed.length > 50) {
      user.recentlyPlayed = user.recentlyPlayed.slice(0, 50);
    }
    
    await user.save();
    res.json({ message: 'Added to recently played' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ===== GET: Recommendations =====
async getRecommendations(req, res) {
  try {
    const userId = req.user.id;
    const { songId } = req.query;
    
    // Get the current song
    const song = await Song.findById(songId);
    if (!song) {
      return res.status(404).json({ error: 'Song not found' });
    }
    
    // Get user's liked songs
    const user = await User.findById(userId);
    
    // Find similar songs not in liked
    const recommendations = await Song.find({
      _id: {
        $ne: songId,
        $nin: user.likedSongs
      },
      $or: [
        { genre: song.genre },
        { artist: song.artist }
      ]
    })
      .sort({ playCount: -1 })
      .limit(5);
    
    res.json(recommendations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ===== GET: User's Liked Songs =====
async getUserLikedSongs(req, res) {
  try {
    const userId = req.user.id;
    
    const user = await User.findById(userId)
      .populate({
        path: 'likedSongs',
        select: 'title artist album genre duration fileUrl playCount'
      });
    
    res.json(user.likedSongs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ===== GET: User's Recently Played =====
async getUserRecentlyPlayed(req, res) {
  try {
    const userId = req.user.id;
    
    const user = await User.findById(userId)
      .populate({
        path: 'recentlyPlayed',
        select: 'title artist album genre duration fileUrl',
        options: { limit: 20 }
      });
    
    res.json(user.recentlyPlayed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ===== PUT: Update Play Count =====
async updatePlayCount(req, res) {
  try {
    const { songId } = req.params;
    
    const song = await Song.findByIdAndUpdate(
      songId,
      { $inc: { playCount: 1 } },
      { new: true }
    );
    
    res.json(song);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
```

---

## Best Practices

### 1. Always Populate References
```javascript
// ❌ Bad - returns only user ID
const song = await Song.findById(id);

// ✅ Good - includes user details
const song = await Song.findById(id)
  .populate('uploadedBy', 'name email');
```

### 2. Use Indexing for Large Datasets
```javascript
// Indexes are created on: title, artist, genre, playCount
// These fields should be filtered/sorted frequently
```

### 3. Pagination for Large Result Sets
```javascript
async getAllSongs(page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  
  return await Song.find()
    .skip(skip)
    .limit(limit)
    .exec();
}
```

### 4. Security: Never Return Password
```javascript
// The User model has select: false on password
// But explicitly exclude if querying with select():
const users = await User.find().select('-password');
```

### 5. Validation Before Operations
```javascript
// Always validate ObjectIds
const mongoose = require('mongoose');

if (!mongoose.Types.ObjectId.isValid(id)) {
  return res.status(400).json({ error: 'Invalid ID' });
}
```

### 6. Use Lean for Read-Only Queries
```javascript
// Lean queries return plain JavaScript objects (faster)
const songs = await Song.find().lean();

// Use when you don't need Mongoose methods
```

### 7. Batch Operations
```javascript
// ❌ Slow - multiple queries
for (const id of ids) {
  await Song.findByIdAndUpdate(id, { playCount: 1 });
}

// ✅ Fast - single operation
await Song.updateMany(
  { _id: { $in: ids } },
  { $inc: { playCount: 1 } }
);
```

---

## Troubleshooting

### Seed script fails with "ENOTFOUND"
**Solution:** Ensure MongoDB is running and MONGO_URI is correct in .env

### Duplicate email error
**Solution:** Email has unique index. Clear collection and reseed: `await User.deleteMany({})`

### Slow queries on large datasets
**Solution:** Check if indexes are created. View with: `db.songs.getIndexes()`

### Popular searches failing
**Solution:** Rebuild text index: `db.collection('songs').createIndex({ title: 'text', artist: 'text' })`

---

## Next Steps

1. ✅ Models ready with validation
2. ✅ Seed script ready (run: `node seed.js`)
3. 📝 Implement API routes in controllers
4. 🔐 Add access control (JWT middleware)
5. 🎯 Frontend integration with recommendations

