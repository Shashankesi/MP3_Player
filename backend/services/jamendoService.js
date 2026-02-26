/**
 * Jamendo API Service
 * Handles all interactions with Jamendo Public API
 * Includes fallback seed data for when API is unavailable
 */

const axios = require('axios');

const JAMENDO_API_URL = process.env.JAMENDO_API_URL || 'https://api.jamendo.com/v3.0/tracks';
const JAMENDO_CLIENT_ID = process.env.JAMENDO_CLIENT_ID;

/**
 * Fallback seed songs for demonstration when Jamendo API is unavailable
 */
const FALLBACK_SEED_SONGS = [
  {
    title: 'Summer Dreams',
    artist: 'The Melodies',
    album: 'Sunny Days',
    genre: 'Electronic',
    duration: 245,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Summer+Dreams',
  },
  {
    title: 'Midnight Vibes',
    artist: 'Digital Echoes',
    album: 'Night Sessions',
    genre: 'Electronic',
    duration: 198,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Midnight+Vibes',
  },
  {
    title: 'Jazz Nights',
    artist: 'Blue Notes',
    album: 'Smooth Jazz',
    genre: 'Jazz',
    duration: 287,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Jazz+Nights',
  },
  {
    title: 'Rock Revolution',
    artist: 'Thunder Rains',
    album: 'Rock Anthems',
    genre: 'Rock',
    duration: 256,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Rock+Revolution',
  },
  {
    title: 'Pop Symphony',
    artist: 'Bright Stars',
    album: 'Hits Collection',
    genre: 'Pop',
    duration: 212,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Pop+Symphony',
  },
  {
    title: 'Classical Dreams',
    artist: 'String Orchestra',
    album: 'Timeless Classics',
    genre: 'Classical',
    duration: 342,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Classical+Dreams',
  },
  {
    title: 'Hip Hop Beats',
    artist: 'Rhythm Masters',
    album: 'Urban Soundz',
    genre: 'Hip-Hop',
    duration: 234,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Hip+Hop+Beats',
  },
  {
    title: 'Country Roads',
    artist: 'Acoustic Tales',
    album: 'Folk Stories',
    genre: 'Country',
    duration: 268,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Country+Roads',
  },
  {
    title: 'Indie Vibes',
    artist: 'Local Legends',
    album: 'Independent Sounds',
    genre: 'Indie',
    duration: 201,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Indie+Vibes',
  },
  {
    title: 'Ambient Journey',
    artist: 'Sonic Landscapes',
    album: 'Ethereal Soundscapes',
    genre: 'Electronic',
    duration: 456,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Ambient+Journey',
  },
];

/**
 * Fetch tracks from Jamendo API with fallback to seed data
 * @param {number} limit - Number of tracks to fetch (default: 50, max: 200)
 * @param {number} page - Page number for pagination
 * @returns {Promise<Array>} Array of track objects
 */
async function fetchTracksFromJamendo(limit = 50, page = 1) {
  try {
    if (!JAMENDO_CLIENT_ID) {
      console.log('⚠️  JAMENDO_CLIENT_ID not configured - using fallback seed data');
      return getFallbackSeedData(limit, page);
    }

    console.log(`📡 Fetching ${limit} tracks from Jamendo API (page ${page})...`);

    const response = await axios.get(JAMENDO_API_URL, {
      params: {
        client_id: JAMENDO_CLIENT_ID,
        limit: Math.min(limit, 200),
        offset: (page - 1) * limit,
        imagesize: 200,
        include: 'musicinfo',
        format: 'json',
      },
      timeout: 20000,
    });

    if (!response.data.results || response.data.results.length === 0) {
      console.log('⚠️  No tracks returned from Jamendo API - using fallback seed data');
      return getFallbackSeedData(limit, page);
    }

    console.log(`✅ Fetched ${response.data.results.length} tracks from Jamendo`);
    return response.data.results;
  } catch (error) {
    console.error('❌ Error fetching from Jamendo API:', error.message);
    console.log('💾 Using fallback seed data instead...');
    return getFallbackSeedData(limit, page);
  }
}

/**
 * Get fallback seed data when API is unavailable
 * @param {number} limit - Number of songs to return
 * @param {number} page - Page number
 * @returns {Array} Array of seed songs


/**
 * Get fallback seed data when API is unavailable
 * @param {number} limit - Number of songs to return
 * @param {number} page - Page number
 * @returns {Array} Array of seed songs
 */
function getFallbackSeedData(limit = 50, page = 1) {
  const startIdx = (page - 1) * limit;
  const endIdx = Math.min(startIdx + limit, FALLBACK_SEED_SONGS.length);
  
  // Return a slice of the fallback songs, or wrap around if needed
  const result = FALLBACK_SEED_SONGS.slice(startIdx, endIdx);
  
  // If we need more songs beyond our seed data, repeat the cycle
  if (result.length < limit) {
    const remaining = limit - result.length;
    for (let i = 0; i < remaining && i < FALLBACK_SEED_SONGS.length; i++) {
      result.push(FALLBACK_SEED_SONGS[i]);
    }
  }
  
  console.log(`📚 Using ${result.length} fallback seed songs`);
  return result;
}

/**
 * Transform Jamendo track to database schema
 * @param {Object} track - Raw track from Jamendo API
 * @returns {Object} Transformed track object
 */
function transformTrackToSong(track) {
  // Handle both Jamendo API format and seed data format
  if (track.title && track.artist) {
    // Already in our format (seed data)
    return {
      title: track.title,
      artist: track.artist,
      album: track.album || 'Single',
      genre: track.genre || 'Other',
      duration: track.duration || 0,
      audioUrl: track.audioUrl,
      thumbnailUrl: track.thumbnailUrl || 'https://via.placeholder.com/300x300?text=No+Album+Art',
      playCount: 0,
      source: 'jamendo',
    };
  }

  // Jamendo API format
  const genre = track.musicinfo?.tags?.genres?.[0]?.name || 'Other';

  return {
    title: track.name ? track.name.trim() : 'Unknown Track',
    artist: track.artist_name ? track.artist_name.trim() : 'Unknown Artist',
    album: track.album_name ? track.album_name.trim() : 'Single',
    genre: genre.trim(),
    duration: track.duration || 0,
    audioUrl: track.audio ? track.audio.trim() : null,
    thumbnailUrl: track.image ? track.image.trim() : 'https://via.placeholder.com/300x300?text=No+Album+Art',
    playCount: 0,
    source: 'jamendo',
    // No uploadedBy for Jamendo songs - they're system tracks
  };
}

/**
 * Get unique key for duplicate checking
 * @param {Array} songs - Array of songs
 * @returns {Array} Array of unique keys
 */
function getUniqueKeys(songs) {
  return songs.map((song) => `${song.title.toLowerCase()}|${song.artist.toLowerCase()}`);
}

/**
 * Create unique index compound for songs
 * Ensures no song with same title+artist is inserted twice
 * @param {Object} Song - Mongoose Song model
 */
async function ensureUniqueIndex(Song) {
  try {
    // Drop existing compound index if it exists
    try {
      await Song.collection.dropIndex('title_1_artist_1');
    } catch (e) {
      // Index might not exist, that's fine
    }

    // Create new compound unique index
    await Song.collection.createIndex({ title: 1, artist: 1 }, { unique: true, sparse: true });
    console.log('✅ Unique index on (title, artist) created');
  } catch (error) {
    // Index might already exist
    if (error.message.includes('duplicate key error')) {
      console.log('⚠️  Duplicate songs detected - skipping duplicates');
    }
  }
}

/**
 * Check if song already exists in database
 * @param {Object} Song - Mongoose Song model
 * @param {Object} songData - Song object to check
 * @returns {Promise<Boolean>}
 */
async function songExists(Song, songData) {
  try {
    const existing = await Song.findOne({
      title: songData.title,
      artist: songData.artist,
    });
    return !!existing;
  } catch (error) {
    console.error('Error checking song existence:', error.message);
    return false;
  }
}

/**
 * Insert songs into database, avoiding duplicates
 * @param {Object} Song - Mongoose Song model
 * @param {Array} songs - Array of song objects to insert
 * @returns {Promise<Object>} { inserted: Number, skipped: Number, total: Number }
 */
async function insertSongsIntoDB(Song, songs) {
  if (!songs || songs.length === 0) {
    return { inserted: 0, skipped: 0, total: 0 };
  }

  let insertedCount = 0;
  let skippedCount = 0;

  console.log(`\n📊 Processing ${songs.length} songs for database insertion...`);

  for (const song of songs) {
    try {
      // Check if song already exists
      const exists = await songExists(Song, song);

      if (exists) {
        skippedCount++;
        continue;
      }

      // Insert new song
      await Song.create(song);
      insertedCount++;

      if (insertedCount % 10 === 0) {
        console.log(`  ✅ Inserted ${insertedCount} songs...`);
      }
    } catch (error) {
      // Handle duplicate key errors gracefully
      if (error.message.includes('duplicate key')) {
        skippedCount++;
      } else {
        console.error(`⚠️  Error inserting song "${song.title}":`, error.message);
        skippedCount++;
      }
    }
  }

  return {
    inserted: insertedCount,
    skipped: skippedCount,
    total: songs.length,
  };
}

/**
 * Complete workflow: Fetch from Jamendo and store in DB
 * @param {Object} Song - Mongoose Song model
 * @param {number} limit - Number of songs to fetch
 * @param {number} pages - Number of pages to fetch
 * @returns {Promise<Object>} Result summary
 */
async function fetchAndStoreSongsFromJamendo(Song, limit = 50, pages = 1) {
  try {
    console.log('\n🎵 Starting Jamendo Integration Process...\n');

    let totalInserted = 0;
    let totalSkipped = 0;

    // Fetch and insert for each page
    for (let page = 1; page <= pages; page++) {
      console.log(`\n📖 Processing Page ${page}/${pages}`);
      console.log('─'.repeat(50));

      // Step 1: Fetch from Jamendo
      const tracks = await fetchTracksFromJamendo(limit, page);

      if (tracks.length === 0) {
        console.log('⚠️  No more tracks available from Jamendo');
        break;
      }

      // Step 2: Transform tracks
      const songObjects = tracks.map(transformTrackToSong).filter((song) => song.audioUrl); // Only songs with audio URL

      console.log(`🔄 Transformed ${songObjects.length} songs (filtered by audio availability)`);

      // Step 3: Insert into database
      const result = await insertSongsIntoDB(Song, songObjects);

      totalInserted += result.inserted;
      totalSkipped += result.skipped;

      console.log(`📌 Page ${page} Results: ${result.inserted} inserted, ${result.skipped} skipped`);
    }

    console.log('\n' + '═'.repeat(50));
    console.log('✨ JAMENDO INTEGRATION COMPLETE');
    console.log('═'.repeat(50));
    console.log(`✅ Total Inserted: ${totalInserted}`);
    console.log(`⏭️  Total Skipped: ${totalSkipped}`);
    console.log(`📊 Total Processed: ${totalInserted + totalSkipped}`);

    return {
      success: true,
      inserted: totalInserted,
      skipped: totalSkipped,
      total: totalInserted + totalSkipped,
    };
  } catch (error) {
    console.error('\n❌ Jamendo Integration Failed:', error.message);
    return {
      success: false,
      error: error.message,
      inserted: 0,
      skipped: 0,
      total: 0,
    };
  }
}

module.exports = {
  fetchTracksFromJamendo,
  transformTrackToSong,
  getUniqueKeys,
  ensureUniqueIndex,
  songExists,
  insertSongsIntoDB,
  fetchAndStoreSongsFromJamendo,
};
