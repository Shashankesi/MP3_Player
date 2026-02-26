# SoundWave - Complete Setup & Run Guide

## ✨ What is SoundWave?

SoundWave is a full-stack music player application that allows users to:
- Register and authenticate with JWT
- Upload MP3 files with metadata
- Browse and search songs
- Play music with an interactive player
- Like/unlike songs
- Get personalized recommendations
- View profile and liked songs

**Perfect for your internship portfolio!** 🎵

---

## 🔧 Prerequisites

Before starting, make sure you have installed:

### Required
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** - Choose one:
  - Local installation: [Download](https://www.mongodb.com/try/download/community)
  - Cloud: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (Free tier available)

### Optional (but recommended)
- **Git** - [Download](https://git-scm.com/)
- **Postman** - For API testing
- **VS Code** - Code editor

---

## 📥 Installation Steps

### Step 1: Backend Setup

1. **Open terminal in the backend folder**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env file**
   ```bash
   # Copy the example file
   cp .env.example .env
   ```

4. **Edit .env with your configuration**
   ```
   # For local MongoDB
   MONGODB_URI=mongodb://localhost:27017/soundwave
   
   # For MongoDB Atlas (cloud)
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/soundwave?retryWrites=true&w=majority
   
   JWT_SECRET=your_secret_key_here_min_32_chars
   PORT=5000
   CORS_ORIGIN=http://localhost:5173
   NODE_ENV=development
   ```

### Step 2: Frontend Setup

1. **Open terminal in the frontend folder** (in a new terminal tab)
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env file** (usually not needed, but for custom API URL)
   ```bash
   cp .env.example .env
   ```

---

## 🚀 Running the Project

### Start MongoDB (if using local)

**Windows:**
```bash
# If MongoDB is installed as a service, it runs automatically
# Or start it manually:
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe"
```

**macOS/Linux:**
```bash
mongod
```

### Start Backend Server

From the `backend` folder:
```bash
npm run dev
```

You should see:
```
✅ MongoDB Connected: localhost:27017
🎵 SoundWave Backend running on http://localhost:5000
```

### Start Frontend Development Server

From the `frontend` folder (in another terminal):
```bash
npm run dev
```

You should see:
```
  VITE v5.0.2  ready in 231 ms

  ➜  Local:   http://localhost:5173/
```

### Open in Browser

Visit: **http://localhost:5173**

---

## 📝 First Time Usage

1. **Create an account** - Click "Register" and fill in your details
2. **Login** - Sign in with your credentials
3. **Upload a song** - Go to "Upload" page and add an MP3 file
4. **Play music** - Click play button on a song card
5. **Explore** - Use search, like songs, and view recommendations

---

## 🧪 Testing the API

### Using Postman

1. **Register User**
   ```
   POST http://localhost:5000/api/auth/register
   Body (JSON):
   {
     "name": "John Doe",
     "email": "john@example.com",
     "password": "password123"
   }
   ```

2. **Login**
   ```
   POST http://localhost:5000/api/auth/login
   Body (JSON):
   {
     "email": "john@example.com",
     "password": "password123"
   }
   ```
   Copy the token from response

3. **Get All Songs**
   ```
   GET http://localhost:5000/api/songs
   ```

4. **Upload Song** (Protected - requires token)
   ```
   POST http://localhost:5000/api/songs/upload
   Headers: Authorization: Bearer <your_token>
   Body: Form-data
     - mp3: (select audio file)
     - title: Song Title
     - artist: Artist Name
     - album: Album Name
     - genre: Pop
     - duration: 180
     - thumbnailUrl: https://...
   ```

### Using cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"123456"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"123456"}'

# Get all songs
curl -X GET http://localhost:5000/api/songs
```

---

## 🐛 Troubleshooting

### Backend Issues

**MongoDB connection fails**
- Check if MongoDB is running
- Verify `MONGODB_URI` in `.env`
- For Atlas: check network access and IP whitelist

**PORT already in use**
```bash
# Change PORT in .env to 3001 or another port
# Or kill the process using the port
```

**Module not found errors**
```bash
npm install
npm cache clean --force
npm install
```

### Frontend Issues

**Blank page or errors**
1. Check browser console (F12)
2. Ensure backend is running
3. Check `VITE_API_URL` in `.env`
4. Clear browser cache and refresh

**API not connecting**
- Verify backend is running on http://localhost:5000
- Check CORS is configured correctly
- Ensure token is being sent with requests

### File Upload Issues

**"Only mp3 files are allowed"**
- Make sure file is actually MP3 format
- Check file size is under 50MB
- Try with a different MP3 file

---

## 📦 Build for Production

### Backend

```bash
cd backend
npm start
```

### Frontend

```bash
cd frontend
npm run build
npm run preview
```

---

## 🔐 Security Checklist

Before deploying to production:

- [ ] Change `JWT_SECRET` to a strong secret
- [ ] Set `NODE_ENV=production`
- [ ] Update `CORS_ORIGIN` to your domain
- [ ] Enable HTTPS
- [ ] Add rate limiting
- [ ] Validate all file uploads
- [ ] Use environment variables for secrets
- [ ] Add error logging
- [ ] Set up database backups

---

## 📚 Project Structure Quick Reference

```
backend/
├── server.js              - Main entry point
├── config/db.js           - Database connection
├── models/                - Mongoose schemas
├── controllers/           - Business logic
├── routes/                - API endpoints
├── middleware/            - Auth middleware
└── uploads/               - Uploaded MP3 files

frontend/
├── src/
│   ├── pages/             - Page components
│   ├── components/        - Reusable components
│   ├── context/           - Global state
│   ├── services/          - API calls
│   └── hooks/             - Custom hooks
└── public/                - Static assets
```

---

## 🎯 Key Files to Understand

1. **backend/server.js** - Express app setup and routes
2. **backend/middleware/auth.js** - JWT verification
3. **frontend/src/App.jsx** - Main app component
4. **frontend/src/context/PlayerContext.jsx** - Music player state
5. **frontend/src/components/PlayerBar.jsx** - Audio player UI

---

## 📞 Common Commands

```bash
# Backend
npm install              # Install dependencies
npm run dev             # Start with hot reload
npm start               # Start production server

# Frontend
npm install             # Install dependencies
npm run dev             # Start dev server
npm run build           # Build for production
npm run preview         # Preview production build
```

---

## 🌟 Next Steps

After getting the app running:

1. **Customize** - Change colors, fonts, and branding
2. **Add Features** - Song ratings, comments, playlists
3. **Deploy** - Use Heroku, Vercel, or AWS
4. **Database** - Use MongoDB Atlas for production
5. **CDN** - Host static files on AWS S3 or Cloudinary

---

## 💡 Tips for Internship/Portfolio

- **Document your code** with comments
- **Use meaningful commit messages** in Git
- **Add error handling** for edge cases
- **Test thoroughly** before showing to others
- **Deploy it** - Live projects impress employers
- **Write a good README** - Shows professionalism
- **Follow best practices** - Use ESLint, Prettier
- **Performance optimize** - Lazy load, compress images

---

## 📖 Additional Resources

- [Express.js Docs](https://expressjs.com/)
- [MongoDB Docs](https://docs.mongodb.com/)
- [React Docs](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [JWT Docs](https://jwt.io/)

---

## ✅ You're All Set!

Your SoundWave application is now ready to run! 

Start both servers and visit http://localhost:5173 to begin using the app.

**Created for Internship Portfolio - Full Stack Development**

🎵 Happy Coding! 🎵
