# SoundWave Music Player - API Documentation

## Overview
Complete REST API for the SoundWave music player with Jamendo API integration for automatic MP3 sourcing.

**Base URL:** `http://localhost:5000/api`
**Backend:** Node.js + Express + MongoDB
**Database:** MongoDB Atlas

---

## 🎯 Jamendo Integration Endpoints

### 1. Fetch Songs from Jamendo API
**Endpoint:** `POST /songs/fetch-from-jamendo`

Automatically fetch songs from Jamendo Public API and store them in MongoDB with duplicate prevention.

**Query Parameters:**
- `limit` (optional, default: 50, max: 200) - Songs per page from Jamendo API
- `pages` (optional, default: 1, max: 10) - Number of pages to fetch

**Example Request:**
```bash
# Fetch 50 songs (1 page)
curl -X POST http://localhost:5000/api/songs/fetch-from-jamendo

# Fetch 100 songs (2 pages of 50 each)
curl -X POST http://localhost:5000/api/songs/fetch-from-jamendo?limit=50&pages=2
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "✨ Jamendo integration complete!",
  "data": {
    "inserted": 45,
    "skipped": 5,
    "total": 50,
    "stored_now": 45
  }
}
```

---

## Songs Endpoints

### 🎵 Get All Songs

**Endpoint:** `GET /songs`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Songs per page (default: 20)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "song_id",
      "title": "Midnight Dreams",
      "artist": "The Wanderers",
      "album": "Eclipse",
      "genre": "Electronic",
      "duration": 245,
      "fileUrl": "/uploads/midnight-dreams.mp3",
      "thumbnailUrl": "...",
      "playCount": 523,
      "uploadedBy": {
        "_id": "user_id",
        "name": "John Doe",
        "email": "john@example.com"
      }
    }
  ],
  "pagination": {
    "total": 100,
    "pages": 5,
    "currentPage": 1
  }
}
```

---

### 🎵 Get Song by ID

**Endpoint:** `GET /songs/:id`

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "song_id",
    "title": "Midnight Dreams",
    "artist": "The Wanderers",
    ...
  }
}
```

---

### 🔍 Search Songs

**Endpoint:** `GET /songs/search?query=jazz`

**Query Parameters:**
- `query` (required): Search term (searches title, artist, album, genre)

**Example:**
```
GET /songs/search?query=love%20song
GET /songs/search?query=jazz%20rock
```

**Response:**
```json
{
  "success": true,
  "data": [ /* matching songs */ ],
  "count": 5
}
```

---

### 🏷️ Get Songs by Genre

**Endpoint:** `GET /songs/genre/:genre`

**Parameters:**
- `genre`: Genre name (e.g., "Electronic", "Pop", "Jazz")

**Query Parameters:**
- `limit` (optional): Number of songs (default: 10)

**Example:**
```
GET /songs/genre/Electronic
GET /songs/genre/Jazz?limit=5
```

**Response:**
```json
{
  "success": true,
  "data": [ /* songs in genre */ ],
  "genre": "Electronic",
  "count": 8
}
```

---

### 👤 Get Songs by Artist

**Endpoint:** `GET /songs/artist/:artist`

**Parameters:**
- `artist`: Artist name

**Example:**
```
GET /songs/artist/The%20Wanderers
GET /songs/artist/Luna%20Bay
```

**Response:**
```json
{
  "success": true,
  "data": [ /* all songs by artist */ ]
}
```

---

### 🔥 Get Trending Songs

**Endpoint:** `GET /songs/trending`

**Query Parameters:**
- `limit` (optional): Number of songs (default: 10)

**Example:**
```
GET /songs/trending
GET /songs/trending?limit=5
```

**Response:**
```json
{
  "success": true,
  "data": [ /* top songs by play count */ ]
}
```

---

### ➕ Create Song (Upload)

**Endpoint:** `POST /songs`

**Authentication:** Required (jwt token)

**Request Body:**
```json
{
  "title": "New Song",
  "artist": "Artist Name",
  "album": "Album Name",
  "genre": "Rock",
  "duration": 240,
  "fileUrl": "/uploads/song.mp3",
  "thumbnailUrl": "https://example.com/image.jpg"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "new_song_id",
    "title": "New Song",
    ...
  }
}
```

---

### ✏️ Update Song

**Endpoint:** `PUT /songs/:id`

**Authentication:** Required (owner only)

**Request Body:**
```json
{
  "title": "Updated Title",
  "genre": "Pop"
}
```

---

### 🗑️ Delete Song

**Endpoint:** `DELETE /songs/:id`

**Authentication:** Required (owner only)

**Response:**
```json
{
  "success": true,
  "message": "Song deleted successfully"
}
```

---

### ▶️ Increment Play Count

**Endpoint:** `PUT /songs/:id/increment-plays`

**Authentication:** Required

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "song_id",
    "playCount": 524,
    ...
  }
}
```

---

### 🎯 Get Recommendations

**Endpoint:** `GET /songs/:id/recommendations`

**Authentication:** Required

**Query Parameters:**
- `limit` (optional): Number of recommendations (default: 5)

**Example:**
```
GET /songs/song_id/recommendations
GET /songs/song_id/recommendations?limit=10
```

**Response:**
```json
{
  "success": true,
  "data": [ /* similar songs */ ]
}
```

---

## User Interactions

### ❤️ Like Song

**Endpoint:** `POST /users/like-song`

**Authentication:** Required

**Request Body:**
```json
{
  "songId": "song_id"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Song added to liked",
  "likedCount": 42
}
```

---

### 💔 Unlike Song

**Endpoint:** `DELETE /users/unlike-song/:id`

**Authentication:** Required

**Parameters:**
- `id`: Song ID

**Response:**
```json
{
  "success": true,
  "message": "Song removed from liked",
  "likedCount": 41
}
```

---

### 📋 Get Liked Songs

**Endpoint:** `GET /users/liked-songs`

**Authentication:** Required

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "song_id",
      "title": "Favorite Song",
      "artist": "Artist",
      "duration": 240,
      "uploadedBy": {
        "name": "Uploader",
        "_id": "user_id"
      }
    }
  ]
}
```

---

### ⏱️ Add to Recently Played

**Endpoint:** `POST /users/recently-played`

**Authentication:** Required

**Request Body:**
```json
{
  "songId": "song_id"
}
```

**Response:**
```json
{
  "success": true,
  "data": [ /* user's recently played songs */ ]
}
```

---

### 🕐 Get Recently Played Songs

**Endpoint:** `GET /users/recently-played`

**Authentication:** Required

**Query Parameters:**
- `limit` (optional): Number of songs (default: 20)

**Example:**
```
GET /users/recently-played
GET /users/recently-played?limit=10
```

**Response:**
```json
{
  "success": true,
  "data": [ /* recently played songs */ ]
}
```

---

### 👥 Get User Profile

**Endpoint:** `GET /users/profile`

**Authentication:** Required

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2024-02-23T10:00:00Z",
    "stats": {
      "likedCount": 42,
      "recentlyPlayedCount": 85
    },
    "likedSongs": [ /* top 5 liked */ ],
    "recentlyPlayed": [ /* top 5 */ ]
  }
}
```

---

### 🎁 Get Personalized Recommendations

**Endpoint:** `GET /users/recommendations`

**Authentication:** Required

**Query Parameters:**
- `limit` (optional): Number of recommendations (default: 10)

**Example:**
```
GET /users/recommendations
GET /users/recommendations?limit=20
```

**Response:**
```json
{
  "success": true,
  "data": [ /* recommended songs based on likes */ ],
  "message": "Based on your preferences"
}
```

---

### 📊 Get User Statistics

**Endpoint:** `GET /users/stats`

**Authentication:** Required

**Response:**
```json
{
  "success": true,
  "data": {
    "totalLiked": 42,
    "totalRecentlyPlayed": 85,
    "favoriteGenres": [
      ["Electronic", 15],
      ["Jazz", 12],
      ["Pop", 10]
    ],
    "favoriteArtists": [
      ["The Wanderers", 8],
      ["Luna Bay", 7],
      ["Jazz Collective", 6]
    ]
  }
}
```

---

## Error Responses

### Bad Request
```json
{
  "success": false,
  "error": "Missing required fields: title, artist, genre"
}
```

**HTTP Status:** 400

---

### Not Found
```json
{
  "success": false,
  "error": "Song not found"
}
```

**HTTP Status:** 404

---

### Unauthorized
```json
{
  "success": false,
  "error": "Not authorized to update this song"
}
```

**HTTP Status:** 403

---

### Server Error
```json
{
  "success": false,
  "error": "Internal server error message"
}
```

**HTTP Status:** 500

---

## cURL Examples

### Search Songs
```bash
curl "http://localhost:5000/api/songs/search?query=jazz"
```

### Get Trending (Top 5)
```bash
curl "http://localhost:5000/api/songs/trending?limit=5"
```

### Get Songs by Genre
```bash
curl "http://localhost:5000/api/songs/genre/Electronic"
```

### Like a Song (Requires JWT)
```bash
curl -X POST http://localhost:5000/api/users/like-song \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"songId":"song_id"}'
```

### Upload New Song
```bash
curl -X POST http://localhost:5000/api/songs \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title":"New Song",
    "artist":"Artist",
    "genre":"Rock",
    "duration":240,
    "fileUrl":"/uploads/song.mp3"
  }'
```

### Increment Play Count
```bash
curl -X PUT http://localhost:5000/api/songs/song_id/increment-plays \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Testing with Postman

1. **Create Collection:** "SoundWave API"
2. **Create Environment Variable:** `base_url` = `http://localhost:5000/api`
3. **Create Auth Variable:** `token` = (your JWT token)
4. **Create Requests:**
   - GET {{base_url}}/songs
   - GET {{base_url}}/songs/trending
   - POST {{base_url}}/users/like-song
   - Headers: Authorization: Bearer {{token}}

---

## Rate Limiting

No rate limiting implemented yet. Consider adding for production:
- 100 requests per minute per IP
- 50 write requests per minute per user

---

## Pagination Best Practices

```javascript
// Recommended: Use cursor-based pagination for large datasets
// But page-based works for small datasets

// Get page 2 with 25 items per page
GET /songs?page=2&limit=25

// Always include pagination info in response
{
  total: 250,
  pages: 10,
  currentPage: 2,
  hasMore: true
}
```

