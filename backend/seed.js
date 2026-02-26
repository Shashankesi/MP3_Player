/**
 * Seed Script for SoundWave Database
 * Populates the database with sample songs and users
 * 
 * Usage: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Song = require('./models/Song');

// Sample data
const SAMPLE_SONGS = [
  {
    title: 'Midnight Dreams',
    artist: 'The Wanderers',
    album: 'Eclipse',
    genre: 'Electronic',
    duration: 245,
    fileUrl: '/uploads/midnight-dreams.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Midnight+Dreams',
    playCount: Math.floor(Math.random() * 500) + 50,
  },
  {
    title: 'Summer Vibes',
    artist: 'Luna Bay',
    album: 'Sunsets',
    genre: 'Pop',
    duration: 198,
    fileUrl: '/uploads/summer-vibes.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Summer+Vibes',
    playCount: Math.floor(Math.random() * 500) + 50,
  },
  {
    title: 'Blues for You',
    artist: 'Jazz Collective',
    album: 'Night Sessions',
    genre: 'Jazz',
    duration: 315,
    fileUrl: '/uploads/blues-for-you.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Blues+For+You',
    playCount: Math.floor(Math.random() * 500) + 50,
  },
  {
    title: 'Rock Anthem',
    artist: 'Thunder Road',
    album: 'Highway',
    genre: 'Rock',
    duration: 278,
    fileUrl: '/uploads/rock-anthem.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Rock+Anthem',
    playCount: Math.floor(Math.random() * 500) + 50,
  },
  {
    title: 'Smooth Groove',
    artist: 'Luna Bay',
    album: 'Rhythms',
    genre: 'R&B',
    duration: 223,
    fileUrl: '/uploads/smooth-groove.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Smooth+Groove',
    playCount: Math.floor(Math.random() * 500) + 50,
  },
  {
    title: 'Electric Pulse',
    artist: 'The Wanderers',
    album: 'Neon Lights',
    genre: 'Electronic',
    duration: 267,
    fileUrl: '/uploads/electric-pulse.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Electric+Pulse',
    playCount: Math.floor(Math.random() * 500) + 50,
  },
  {
    title: 'Mountain Echo',
    artist: 'Acoustic Dreams',
    album: 'Folk Tales',
    genre: 'Folk',
    duration: 289,
    fileUrl: '/uploads/mountain-echo.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Mountain+Echo',
    playCount: Math.floor(Math.random() * 500) + 50,
  },
  {
    title: 'City Lights',
    artist: 'Urban Beats',
    album: 'Street Stories',
    genre: 'Hip-Hop',
    duration: 234,
    fileUrl: '/uploads/city-lights.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=City+Lights',
    playCount: Math.floor(Math.random() * 500) + 50,
  },
  {
    title: 'Starry Night',
    artist: 'Indie Vibes',
    album: 'Cosmic Journey',
    genre: 'Indie',
    duration: 256,
    fileUrl: '/uploads/starry-night.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Starry+Night',
    playCount: Math.floor(Math.random() * 500) + 50,
  },
  {
    title: 'Classical Elegance',
    artist: 'Symphony Orchestra',
    album: 'Timeless Pieces',
    genre: 'Classical',
    duration: 412,
    fileUrl: '/uploads/classical-elegance.mp3',
    thumbnailUrl: 'https://via.placeholder.com/300x300?text=Classical+Elegance',
    playCount: Math.floor(Math.random() * 500) + 50,
  },
];

/**
 * Connect to MongoDB
 */
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('   Make sure MongoDB Atlas is accessible and credentials are correct');
    process.exit(1);
  }
}

/**
 * Clear existing data
 */
async function clearData() {
  try {
    await User.deleteMany({});
    await Song.deleteMany({});
    console.log('🗑️  Cleared existing data');
  } catch (error) {
    console.error('❌ Error clearing data:', error.message);
    throw error;
  }
}

/**
 * Create sample user
 */
async function createSampleUser() {
  try {
    const user = new User({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123', // Will be hashed automatically
    });
    await user.save();
    console.log('👤 Sample user created:', user.email);
    return user._id;
  } catch (error) {
    console.error('❌ Error creating user:', error.message);
    throw error;
  }
}

/**
 * Seed songs to database
 */
async function seedSongs(userId) {
  try {
    const songsWithUser = SAMPLE_SONGS.map((song) => ({
      ...song,
      uploadedBy: userId,
    }));

    const createdSongs = await Song.insertMany(songsWithUser);
    console.log(`🎵 ${createdSongs.length} songs seeded successfully`);
    return createdSongs;
  } catch (error) {
    console.error('❌ Error seeding songs:', error.message);
    throw error;
  }
}

/**
 * Add songs to user's liked and recently played
 */
async function updateUserPlaylist(userId, songs) {
  try {
    const user = await User.findById(userId);
    
    // Add first 5 songs to liked
    user.likedSongs = songs.slice(0, 5).map((song) => song._id);
    
    // Add all songs to recently played
    user.recentlyPlayed = songs.map((song) => song._id);
    
    await user.save();
    console.log('❤️  User playlist updated');
  } catch (error) {
    console.error('❌ Error updating user playlist:', error.message);
    throw error;
  }
}

/**
 * Display database statistics
 */
async function displayStats() {
  try {
    const userCount = await User.countDocuments();
    const songCount = await Song.countDocuments();
    const totalPlayCount = await Song.aggregate([
      { $group: { _id: null, total: { $sum: '$playCount' } } },
    ]);

    console.log('\n📊 Database Statistics:');
    console.log(`   Users: ${userCount}`);
    console.log(`   Songs: ${songCount}`);
    console.log(
      `   Total Plays: ${
        totalPlayCount[0]?.total || 0
      }`
    );
  } catch (error) {
    console.error('❌ Error displaying stats:', error.message);
  }
}

/**
 * Main seed function
 */
async function seed() {
  try {
    console.log('\n🌱 Starting seed process...\n');

    await connectDB();
    await clearData();
    const userId = await createSampleUser();
    const songs = await seedSongs(userId);
    await updateUserPlaylist(userId, songs);
    await displayStats();

    console.log('\n✨ Seed process completed successfully!\n');
  } catch (error) {
    console.error('\n❌ Seed process failed:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed\n');
    process.exit(0);
  }
}

// Run seed
seed();
