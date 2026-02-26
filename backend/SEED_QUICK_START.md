# 🚀 Quick Start: Seed Database

## Current Issue: MongoDB Atlas IP Whitelist

Your MongoDB Atlas cluster requires your IP address to be whitelisted for security.

### ✅ Solution 1: Add Your IP to Whitelist (Recommended)

1. **Go to MongoDB Atlas Console:**
   - Visit: https://www.mongodb.com/cloud/atlas
   - Login with your credentials
   - Click on "Clusters"

2. **Navigate to Network Access:**
   - Click the cluster name
   - Go to "Security" → "Network Access"

3. **Add Your Current IP:**
   - Click "Add IP Address"
   - Your current IP will be auto-detected
   - Add with description: "Development Machine"
   - Click "Confirm"

4. **Wait 2-3 minutes** for the whitelist to update

5. **Then run the seed script:**
   ```bash
   node seed.js
   ```

### ✅ Solution 2: Use "Allow Access from Anywhere"

⚠️ **Not recommended for production** - only for development

1. Go to MongoDB Atlas → Network Access
2. Click "Add IP Address"
3. Enter: `0.0.0.0/0` (allows any IP)
4. Click "Confirm"
5. Run: `node seed.js`

### ✅ Solution 3: Use Local MongoDB (Alternative)

If you prefer local development:

1. **Stop your seed attempt** (already started)

2. **Update `.env` to use local MongoDB:**
   ```
   MONGO_URI=mongodb://localhost:27017/soundwave
   ```

3. **Start local MongoDB:**
   ```bash
   mongod --dbpath="C:\data\db"
   ```

4. **Run seed script:**
   ```bash
   node seed.js
   ```

---

## Expected Success Output

When the seed script runs successfully, you'll see:

```
🌱 Starting seed process...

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

---

## After Seeding Successfully

### 1. Test Backend Server

```bash
npm run dev
```

Expected output:
```
Server running on port 5000 🚀
MongoDB Connected 🚀
```

### 2. Test Frontend

In a new terminal:
```bash
cd frontend
npm install
npm run dev
```

### 3. Test API Endpoints

**Get all songs:**
```bash
curl http://localhost:5000/api/songs
```

**Search songs:**
```bash
curl "http://localhost:5000/api/songs/search?query=jazz"
```

**Register user:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane","email":"jane@test.com","password":"pass123"}'
```

---

## Seed Script Features ✨

- ✅ **Creates 10 sample songs** with various genres
- ✅ **Creates 1 sample user** (john@example.com / password123)
- ✅ **Adds random playCount** to each song (50-550 plays)
- ✅ **Sets up relationships** (User → Liked Songs → Recently Played)
- ✅ **Clears old data** before seeding
- ✅ **Verifies database** with statistics
- ✅ **Handles errors gracefully** with clear messages

---

## Data Seeded

### Sample User
- **Email:** john@example.com
- **Password:** password123
- **Liked Songs:** First 5 songs
- **Recently Played:** All 10 songs

### Sample Songs (10 total)

| # | Title | Artist | Genre | Duration |
|---|-------|--------|-------|----------|
| 1 | Midnight Dreams | The Wanderers | Electronic | 4:05 |
| 2 | Summer Vibes | Luna Bay | Pop | 3:18 |
| 3 | Blues for You | Jazz Collective | Jazz | 5:15 |
| 4 | Rock Anthem | Thunder Road | Rock | 4:38 |
| 5 | Smooth Groove | Luna Bay | R&B | 3:43 |
| 6 | Electric Pulse | The Wanderers | Electronic | 4:27 |
| 7 | Mountain Echo | Acoustic Dreams | Folk | 4:49 |
| 8 | City Lights | Urban Beats | Hip-Hop | 3:54 |
| 9 | Starry Night | Indie Vibes | Indie | 4:16 |
| 10 | Classical Elegance | Symphony Orchestra | Classical | 6:52 |

---

## Troubleshooting

### Q: Seed script hangs/times out
**A:** Either:
1. MongoDB Atlas cluster is offline (check Atlas console)
2. IP not whitelisted (follow Solution 1 above)
3. Network connectivity issue (check internet connection)

### Q: "Email already exists" error
**A:** Database already has john@example.com. Run again - script clears data first.

### Q: "Database connection failed"
**A:** Check:
1. MONGO_URI in `.env` is correct
2. MongoDB credentials are valid
3. Database exists in MongoDB Atlas
4. Your IP is whitelisted

### Q: Want to run seed script again?
**A:** Just run: `node seed.js` - it automatically clears old data first

---

## Next: Database Queries

See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for:
- ✅ Complete schema documentation
- ✅ Index explanations
- ✅ Recommendation logic examples
- ✅ Advanced query patterns

