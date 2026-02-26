import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

/**
 * Add token to request headers
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Auth Services
 */
export const authService = {
  register: (name, email, password) =>
    api.post('/auth/register', { name, email, password }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  getProfile: () =>
    api.get('/auth/me'),
};

/**
 * Song Services
 */
export const songService = {
  getAllSongs: () =>
    api.get('/songs'),
  getSongById: (id) =>
    api.get(`/songs/${id}`),
  searchSongs: (query) =>
    api.get('/songs/search', { params: { q: query } }),
  getRecommendedSongs: (id) =>
    api.get(`/songs/recommend/${id}`),
  uploadSong: (formData) =>
    api.post('/songs/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteSong: (id) =>
    api.delete(`/songs/${id}`),
  incrementPlayCount: (id) =>
    api.put(`/songs/play/${id}`),
  toggleLikeSong: (id) =>
    api.post(`/songs/like/${id}`),
  getLikedSongs: () =>
    api.get('/songs/liked'),
};

export default api;
