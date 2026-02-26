# 🚀 SoundWave - How to Extend & Deploy

## 📚 Documentation Index

This folder contains a complete full-stack MP3 music player project. Here's what each file contains:

| File | Purpose |
|------|---------|
| [README.md](README.md) | Main documentation with full API docs |
| [QUICK_START.md](QUICK_START.md) | Get running in 5 minutes |
| [SETUP_GUIDE.md](SETUP_GUIDE.md) | Detailed setup & troubleshooting |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | Project overview & features |
| [REQUIREMENTS_CHECKLIST.md](REQUIREMENTS_CHECKLIST.md) | All requirements validation |
| [UI_GUIDE.md](UI_GUIDE.md) | UI/UX design specifications |
| [EXTEND_AND_DEPLOY.md](EXTEND_AND_DEPLOY.md) | This file - extensions & deployment |

---

## 🎯 How to Add New Features

### 1. Add Song Ratings

**Backend:**
```javascript
// Add to Song model (models/Song.js)
ratings: [{
  userId: ObjectId,
  rating: Number (1-5)
}],
averageRating: Number

// Add controller method
exports.rateSong = async (req, res) => {
  const { id } = req.params;
  const { rating } = req.body;
  
  const song = await Song.findByIdAndUpdate(
    id,
    { $push: { ratings: { userId: req.userId, rating } } },
    { new: true }
  );
  
  res.json({ message: '✅ Song rated', song });
}

// Add route
router.post('/rate/:id', authMiddleware, rateController);
```

**Frontend:**
```javascript
// Add star rating component (components/StarRating.jsx)
const StarRating = ({ rating, onRate }) => {
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(star => (
        <button
          key={star}
          onClick={() => onRate(star)}
          className={star <= rating ? 'text-yellow-400' : 'text-gray-400'}
        >
          ★
        </button>
      ))}
    </div>
  );
}
```

### 2. Add User Playlists

**Backend Model:**
```javascript
// playlist.js
const playlistSchema = new mongoose.Schema({
  name: String,
  createdBy: ObjectId (ref: User),
  songs: [ObjectId] (ref: Song),
  isPublic: Boolean,
  createdAt: Date
});
```

**Controllers:**
```javascript
exports.createPlaylist = async (req, res) => {
  const { name } = req.body;
  const playlist = await Playlist.create({
    name,
    createdBy: req.userId
  });
  res.json({ message: '✅ Playlist created', playlist });
}

exports.addSongToPlaylist = async (req, res) => {
  const { playlistId, songId } = req.params;
  await Playlist.findByIdAndUpdate(
    playlistId,
    { $push: { songs: songId } }
  );
  res.json({ message: '✅ Song added to playlist' });
}
```

### 3. Add Comments & Social Features

**Backend Model:**
```javascript
const commentSchema = new mongoose.Schema({
  songId: ObjectId,
  userId: ObjectId,
  text: String,
  createdAt: Date
});
```

**API Endpoint:**
```javascript
router.post('/songs/:id/comments', authMiddleware, (req, res) => {
  // Create comment
});

router.get('/songs/:id/comments', (req, res) => {
  // Get comments for song
});
```

### 4. Add Real-time Notifications (Socket.io)

```javascript
// server.js
const io = require('socket.io')(5001, {
  cors: { origin: process.env.CORS_ORIGIN }
});

io.on('connection', (socket) => {
  socket.on('song-uploaded', (data) => {
    io.emit('new-song', data);
  });
  
  socket.on('user-liked', (data) => {
    io.emit('song-liked', data);
  });
});
```

### 5. Add Admin Dashboard

**New Route:**
```javascript
// routes/admin.js
router.get('/stats', authMiddleware, adminMiddleware, async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalSongs = await Song.countDocuments();
  const totalPlays = await Song.aggregate([
    { $group: { _id: null, total: { $sum: '$playCount' } } }
  ]);
  
  res.json({ totalUsers, totalSongs, totalPlays });
});
```

**Frontend Page:**
```javascript
// pages/Admin.jsx
const Admin = () => {
  const [stats, setStats] = useState(null);
  
  useEffect(() => {
    api.get('/admin/stats').then(res => setStats(res.data));
  }, []);
  
  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p>Total Users: {stats?.totalUsers}</p>
      <p>Total Songs: {stats?.totalSongs}</p>
    </div>
  );
}
```

---

## 🌐 Deployment Guide

### Option 1: Deploy on Heroku

**Backend Deployment:**
```bash
# Create Procfile
echo "web: node server.js" > Procfile

# Add buildpack for Node.js
heroku buildpacks:set heroku/nodejs

# Login and create app
heroku login
heroku create soundwave-api

# Set environment variables
heroku config:set MONGODB_URI=<your_mongodb_atlas_uri>
heroku config:set JWT_SECRET=<strong_secret>
heroku config:set CORS_ORIGIN=https://soundwave-frontend.vercel.app
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# Check logs
heroku logs --tail
```

**Frontend Deployment (Vercel):**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy from frontend folder
cd frontend
vercel

# Set environment variables in Vercel dashboard
# VITE_API_URL=https://soundwave-api.herokuapp.com/api
```

### Option 2: Deploy on AWS

**EC2 Backend:**
```bash
# SSH into instance
ssh -i key.pem ubuntu@your-instance-ip

# Install Node and MongoDB
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone repository
git clone <your-repo>
cd backend

# Install dependencies
npm install

# Create .env file
nano .env

# Use PM2 for process management
npm install -g pm2
pm2 start server.js
pm2 startup
pm2 save

# Configure Nginx as reverse proxy
sudo apt-get install nginx

# Update Nginx config
sudo nano /etc/nginx/sites-available/default
# Add proxy_pass to localhost:5000

# Start Nginx
sudo systemctl start nginx
```

**S3 Frontend:**
```bash
# Build frontend
cd frontend
npm run build

# Install AWS CLI
pip install awscli

# Upload to S3
aws s3 sync dist/ s3://your-bucket-name

# Invalidate CloudFront (if using)
aws cloudfront create-invalidation --distribution-id <ID> --paths "/*"
```

### Option 3: Deploy with Docker

**Backend Dockerfile:**
```dockerfile
FROM node:18

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

**Docker Compose:**
```yaml
version: '3.8'
services:
  mongodb:
    image: mongo
    volumes:
      - mongo_data:/data/db
    ports:
      - "27017:27017"

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      MONGODB_URI: mongodb://mongodb:27017/soundwave
    depends_on:
      - mongodb

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"

volumes:
  mongo_data:
```

**Deploy:**
```bash
docker-compose up -d
```

---

## 🔒 Security Hardening

### Backend Security

1. **Rate Limiting:**
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

app.use('/api/', limiter);
```

2. **Input Validation:**
```javascript
const { body, validationResult } = require('express-validator');

router.post('/register', [
  body('email').isEmail(),
  body('password').isLength({ min: 6 })
]);
```

3. **Helmet.js:**
```javascript
const helmet = require('helmet');
app.use(helmet());
```

4. **MongoDB Injection Prevention:**
```javascript
const mongoSanitize = require('express-mongo-sanitize');
app.use(mongoSanitize());
```

### Frontend Security

1. **HTTPS Only:**
```javascript
// In production vite.config.js
server: {
  https: true
}
```

2. **CSP Headers:**
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'
```

3. **XSS Protection:**
```javascript
// Use DOMPurify
import DOMPurify from 'dompurify';
const clean = DOMPurify.sanitize(userInput);
```

---

## 📊 Performance Optimization

### Backend Optimization

1. **Database Indexing:**
```javascript
songSchema.index({ title: 'text', artist: 'text' });
songSchema.index({ uploadedBy: 1 });
songSchema.index({ createdAt: -1 });
```

2. **Caching with Redis:**
```javascript
const redis = require('redis');
const client = redis.createClient();

exports.getAllSongs = async (req, res) => {
  const cached = await client.get('all_songs');
  if (cached) return res.json(JSON.parse(cached));
  
  const songs = await Song.find();
  await client.setex('all_songs', 3600, JSON.stringify(songs));
  res.json(songs);
}
```

3. **Pagination:**
```javascript
exports.getAllSongs = async (req, res) => {
  const page = req.query.page || 1;
  const limit = 20;
  const skip = (page - 1) * limit;
  
  const songs = await Song.find()
    .limit(limit)
    .skip(skip);
  
  res.json(songs);
}
```

### Frontend Optimization

1. **Code Splitting:**
```javascript
import { lazy, Suspense } from 'react';

const Upload = lazy(() => import('./pages/Upload'));

<Suspense fallback={<LoadingSpinner />}>
  <Route path="/upload" element={<Upload />} />
</Suspense>
```

2. **Image Optimization:**
```javascript
// Use next-image-like approach
const Image = ({ src, alt }) => (
  <img
    src={src}
    alt={alt}
    loading="lazy"
    decoding="async"
  />
);
```

3. **Bundle Analysis:**
```bash
npm install -D rollup-plugin-visualizer
```

---

## 📈 Monitoring & Logging

### Backend Logging

```javascript
const logger = require('winston');

const loggerInstance = logger.createLogger({
  level: 'info',
  format: logger.format.json(),
  transports: [
    new logger.transports.File({ filename: 'error.log', level: 'error' }),
    new logger.transports.File({ filename: 'combined.log' })
  ]
});

// Use in routes
loggerInstance.info('Song uploaded by user', { userId });
```

### Error Tracking with Sentry

```javascript
const Sentry = require("@sentry/node");

Sentry.init({ dsn: process.env.SENTRY_DSN });
app.use(Sentry.Handlers.errorHandler());
```

---

## 🧪 Testing

### Backend Unit Tests

```javascript
// test/auth.test.js
const request = require('supertest');
const app = require('../server');

describe('Auth', () => {
  test('User can register', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test',
        email: 'test@example.com',
        password: 'password123'
      });
    
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
  });
});
```

**Run tests:**
```bash
npm install --save-dev jest supertest
npm test
```

### Frontend Component Tests

```javascript
// test/SongCard.test.jsx
import { render, screen } from '@testing-library/react';
import SongCard from '../components/SongCard';

test('renders song card', () => {
  render(<SongCard song={{ title: 'Test' }} />);
  expect(screen.getByText('Test')).toBeInTheDocument();
});
```

---

## 📱 Mobile App (React Native)

You can extend this to mobile using React Native:

```javascript
// App.native.js
import React from 'react';
import { View, FlatList } from 'react-native';
import { usePlayer } from './src/hooks/usePlayer';

export default function App() {
  const { currentSong, playSong } = usePlayer();
  
  return (
    <View style={styles.container}>
      {/* Mobile components */}
    </View>
  );
}
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - run: npm install
      - run: npm run test
      - run: npm run build
      
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{ secrets.HEROKU_API_KEY }}
          heroku_app_name: soundwave-api
          heroku_email: ${{ secrets.HEROKU_EMAIL }}
```

---

## 🎯 Cost Optimization

### Budget Estimates (Monthly)

| Service | Cost | Notes |
|---------|------|-------|
| Heroku Dyno | $7-50 | Starts free |
| MongoDB Atlas | $0-200 | 512MB free tier |
| Vercel | $0-50 | Depends on usage |
| AWS S3 (storage) | $0-5 | For MP3 files |
| Cloudflare CDN | Free | Recommended |
| **Total** | **$0-50** | Very affordable |

### Cost-Saving Tips

1. Use free tier services during development
2. Consider Aws Lightsail instead of EC2
3. Use Cloudinary for image optimization
4. Compress MP3 files before upload
5. Implement caching strategy

---

## 📞 Getting Help

- Check the [SETUP_GUIDE.md](SETUP_GUIDE.md) for troubleshooting
- Review [REQUIREMENTS_CHECKLIST.md](REQUIREMENTS_CHECKLIST.md)
- Check [README.md](README.md) for API documentation
- Test endpoints with Postman

---

## 🎓 Next Learning Steps

After mastering this project:

1. **Advanced Topics:**
   - WebSockets for real-time features
   - GraphQL as alternative to REST
   - Machine Learning for recommendations
   - Kubernetes for deployment

2. **Related Technologies:**
   - Next.js for better React performance
   - TypeScript for type safety
   - PostgreSQL for relational data
   - Redis for caching

3. **Professional Practice:**
   - Write comprehensive tests
   - Set up CI/CD pipelines
   - Implement monitoring
   - Document API thoroughly

---

## 📦 Version Control

Initialize Git:
```bash
git init
git add .
git commit -m "Initial commit: Complete SoundWave music player"
git branch -M main
git remote add origin https://github.com/yourusername/soundwave.git
git push -u origin main
```

---

## 🎉 You're Ready!

Your SoundWave application is now ready to:
- ✅ Extend with new features
- ✅ Deploy to production
- ✅ Scale to handle more users
- ✅ Showcase in interviews
- ✅ Monetize if desired

**Next Step:** Choose an extension from above and implement it!

---

**Happy Building! 🚀**
