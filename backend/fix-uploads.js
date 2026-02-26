require('dotenv').config();
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const Song = require('./models/Song');

const fixUploadedSongs = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await connectDB();
    
    console.log('🔧 Fixing uploaded songs audioUrl...');
    
    // Find all uploaded songs and set audioUrl = fileUrl
    const uploadedSongs = await Song.find({ source: 'upload' });
    
    let fixed = 0;
    for (let song of uploadedSongs) {
      if (song.fileUrl && (!song.audioUrl || song.audioUrl === '')) {
        song.audioUrl = song.fileUrl;
        await song.save();
        fixed++;
        console.log(`  ✅ Fixed: ${song.title}`);
      }
    }
    
    console.log(`✅ Fixed ${fixed} uploaded songs`);
    console.log('✅ Database fixed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fixing database:', error.message);
    process.exit(1);
  }
};

fixUploadedSongs();
