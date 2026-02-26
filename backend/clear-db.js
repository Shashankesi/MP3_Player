require('dotenv').config();
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const Song = require('./models/Song');

const clearDatabase = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await connectDB();
    
    console.log('🗑️  Clearing Song collection...');
    const result = await Song.deleteMany({});
    console.log(`✅ Deleted ${result.deletedCount} songs from database`);
    
    console.log('✅ Database cleared successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing database:', error.message);
    process.exit(1);
  }
};

clearDatabase();
