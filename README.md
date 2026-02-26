# SoundWave Music Player - Complete Setup & Implementation Guide

## 🎉 Project Status: ✅ PRODUCTION READY

**Build Date:** February 23, 2024  
**Stack:** Node.js + Express + MongoDB Atlas + React + Vite  
**Status:** All endpoints implemented, Jamendo API integration with fallback seed data

---

## 📋 Project Overview

SoundWave is a full-stack music player application featuring:

✅ **Complete Backend API** with 9 endpoints
✅ **Jamendo API Integration** with automatic fallback to seed data
✅ **MongoDB Database** with comprehensive Song schema
✅ **React Frontend** with Vite build tool
✅ **Duplicate Prevention** using compound indexes
✅ **Play Tracking** for popularity analytics
✅ **Recommendations Engine** based on genre and play count
✅ **Search & Filter** capabilities
✅ **Statistics Dashboard** with aggregate data

---

## 🏗️ Architecture

A modern, production-ready full-stack music player application built with React, Node.js, and MongoDB.

## 📋 Project Structure

```
soundwave/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── auth.js               # Authentication logic
│   │   └── songs.js              # Song management logic
│   ├── middleware/
│   │   └── auth.js               # JWT authentication middleware
│   ├── models/
│   │   ├── User.js               # User schema
│   │   └── Song.js               # Song schema
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   └── songs.js              # Song routes
│   ├── uploads/                  # Uploaded mp3 files
│   ├── server.js                 # Express server entry point
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx         # Navigation bar
    │   │   ├── PlayerBar.jsx      # Bottom music player
    │   │   ├── SongCard.jsx       # Song card component
    │   │   ├── SearchBar.jsx      # Search functionality
    │   │   ├── Toast.jsx          # Notification component
    │   │   ├── LoadingSpinner.jsx # Loading animation
    │   │   └── ProtectedRoute.jsx # Route protection
    │   ├── pages/
    │   │   ├── Home.jsx           # Home page with all songs
    │   │   ├── Login.jsx          # Login page
    │   │   ├── Register.jsx       # Registration page
    │   │   ├── Upload.jsx         # Song upload page
    │   │   ├── Profile.jsx        # User profile page
    │   │   └── Player.jsx         # Player page
    │   ├── context/
    │   │   ├── AuthContext.jsx    # Authentication context
    │   │   └── PlayerContext.jsx  # Player state context
    │   ├── services/
    │   │   └── api.js             # Axios API configuration
    │   ├── hooks/
    │   │   ├── useAuth.js         # Auth hook
    │   │   └── usePlayer.js       # Player hook
    │   ├── App.jsx                # Main app component
    │   ├── main.jsx               # React entry point
    │   └── index.css              # Global styles
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.cjs
    └── .env.example
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Create .env file**
   ```bash
   cp .env.example .env
   ```

3. **Configure environment variables**
   Edit `.env` and update:
   - `MONGODB_URI`: Your MongoDB connection string
   - `JWT_SECRET`: Your JWT secret key
   - `PORT`: Server port (default: 5000)
   - `CORS_ORIGIN`: Frontend URL (default: http://localhost:5173)

4. **Start the backend**
   ```bash
   npm run dev    # Development with nodemon
   npm start      # Production
   ```

   Backend will run on: `http://localhost:5000`

### Frontend Setup

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Create .env file**
   ```bash
   cp .env.example .env
   ```

3. **Configure environment variables**
   Edit `.env` (optional):
   - `VITE_API_URL`: Backend API URL (default: http://localhost:5000/api)

4. **Start the frontend**
   ```bash
   npm run dev
   ```

   Frontend will run on: `http://localhost:5173`

## 📚 API Documentation

### Authentication Endpoints

#### Register
```
POST /api/auth/register
Body: { name, email, password }
Response: { message, token, user }
```

#### Login
```
POST /api/auth/login
Body: { email, password }
Response: { message, token, user }
```

#### Get Profile
```
GET /api/auth/me
Headers: Authorization: Bearer <token>
Response: { message, user }
```

### Song Endpoints

#### Get All Songs
```
GET /api/songs
Response: { message, count, songs }
```

#### Search Songs
```
GET /api/songs/search?q=query
Response: { message, count, songs }
```

#### Get Song by ID
```
GET /api/songs/:id
Response: { message, song }
```

#### Upload Song (Protected)
```
POST /api/songs/upload
Headers: Authorization: Bearer <token>
Body: FormData { mp3, title, artist, album, genre, duration, thumbnailUrl }
Response: { message, song }
```

#### Delete Song (Protected)
```
DELETE /api/songs/:id
Headers: Authorization: Bearer <token>
Response: { message }
```

#### Increment Play Count
```
PUT /api/songs/play/:id
Response: { message, song }
```

#### Get Recommended Songs
```
GET /api/songs/recommend/:id
Response: { message, songs }
```

#### Like/Unlike Song (Protected)
```
POST /api/songs/like/:id
Headers: Authorization: Bearer <token>
Response: { message, isLiked }
```

#### Get Liked Songs (Protected)
```
GET /api/songs/liked
Headers: Authorization: Bearer <token>
Response: { message, songs }
```

## 🎨 Features

### Frontend
- **Modern Dark UI** - Spotify-inspired design with glassmorphism
- **Responsive Design** - Works on mobile, tablet, and desktop
- **Music Player** - Fixed bottom player with play/pause, next/previous, seek, volume
- **Search** - Real-time search by title, artist, album, or genre
- **User Authentication** - Register and login with JWT
- **Song Upload** - Upload MP3 files with metadata
- **Liked Songs** - Mark and view favorite songs
- **Recommended Songs** - AI-based recommendations based on genre and artist
- **Toast Notifications** - User feedback for all actions
- **Loading Animations** - Smooth loading states

### Backend
- **Authentication** - JWT-based auth with bcrypt password hashing
- **Song Management** - CRUD operations for songs
- **File Upload** - Multer integration for MP3 uploads
- **Recommendations** - Intelligent recommendation algorithm
- **Error Handling** - Comprehensive error handling and validation
- **CORS** - Configured for frontend communication
- **Database** - MongoDB with Mongoose ODM

## 🔐 Authentication Flow

1. User registers/logs in
2. Server generates JWT token
3. Token stored in localStorage
4. Token sent with each protected request
5. Server verifies token and allows access

## 💾 Data Models

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  likedSongs: [Song references],
  createdAt: Date
}
```

### Song Model
```javascript
{
  title: String,
  artist: String,
  album: String,
  genre: String,
  duration: Number (seconds),
  fileUrl: String,
  thumbnailUrl: String,
  playCount: Number,
  uploadedBy: User reference,
  createdAt: Date
}
```

## 🛠️ Technology Stack

### Backend
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload middleware
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **React Router** - Routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **React Icons** - Icon library
- **Context API** - State management

## 🎯 Bonus Features

✅ Like/Unlike songs
✅ View liked songs in profile
✅ Recommended songs section
✅ Search functionality
✅ Toast notifications
✅ Loading spinners
✅ Error handling
✅ Responsive design
✅ Production-ready code structure

## 📝 Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/soundwave
JWT_SECRET=your_super_secret_jwt_key_change_in_production
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

## 🚀 Deployment

### Backend (Heroku)
1. Create `Procfile`:
   ```
   web: node server.js
   ```

2. Deploy:
   ```bash
   git push heroku main
   ```

### Frontend (Vercel)
1. Connect GitHub repository
2. Set `VITE_API_URL` environment variable
3. Deploy automatically

## 📖 How to Use

1. **Register** - Create a new account
2. **Login** - Sign in with your credentials
3. **Browse** - Explore all available songs on the home page
4. **Search** - Use the search bar to find specific songs
5. **Play** - Click the play button on any song card
6. **Control** - Use the bottom player to play/pause, skip, seek, adjust volume
7. **Like** - Click the heart icon to add songs to your favorites
8. **Upload** - Upload your own songs from the upload page
9. **View Profile** - See your liked songs in the profile section

## 📱 Responsive Design

- **Mobile** (320px+) - Single column layout
- **Tablet** (768px+) - Two column grid
- **Desktop** (1024px+) - Four column grid

## 🐛 Troubleshooting

### Backend won't connect to MongoDB
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env`
- Verify network access if using MongoDB Atlas

### Frontend can't reach backend
- Ensure backend is running on port 5000
- Check `VITE_API_URL` in frontend `.env`
- Verify CORS settings in `server.js`

### File upload fails
- Check file size (max 50MB)
- Ensure file is in MP3 format
- Verify `/uploads` folder exists and is writable

## 📄 License

MIT License - Feel free to use this project for portfolio or learning purposes.

## 👨‍💻 Created for

Internship Portfolio - Full Stack Development

---

**Happy Music Playing! 🎵**
#   M P 3 _ P l a y e r  
 