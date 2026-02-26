import React, { useState, useEffect } from 'react';
import { songService } from '../services/api';
import ProtectedRoute from '../components/ProtectedRoute';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import { FaCloudUploadAlt } from 'react-icons/fa';

/**
 * Upload Page
 * Protected route for uploading new songs
 */
const Upload = () => {
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    album: '',
    genre: '',
    duration: '',
    thumbnailUrl: '',
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'audio/mpeg') {
      setFile(selectedFile);

      // Try to extract audio metadata
      const audio = new Audio(URL.createObjectURL(selectedFile));
      audio.onloadedmetadata = () => {
        setFormData((prev) => ({
          ...prev,
          duration: Math.floor(audio.duration),
        }));
      };
    } else {
      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        { id, message: '❌ Please select a valid MP3 file', type: 'warning' },
      ]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        { id, message: '❌ Please select an MP3 file', type: 'warning' },
      ]);
      return;
    }

    if (!formData.title || !formData.artist || !formData.album || !formData.genre || !formData.duration) {
      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        { id, message: '❌ Please fill in all required fields', type: 'warning' },
      ]);
      return;
    }

    try {
      setLoading(true);
      const form = new FormData();
      form.append('mp3', file);
      form.append('title', formData.title);
      form.append('artist', formData.artist);
      form.append('album', formData.album);
      form.append('genre', formData.genre);
      form.append('duration', formData.duration);
      form.append('thumbnailUrl', formData.thumbnailUrl);

      const response = await songService.uploadSong(form);

      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        { id, message: '✅ Song uploaded successfully!', type: 'success' },
      ]);

      // Reset form
      setFormData({
        title: '',
        artist: '',
        album: '',
        genre: '',
        duration: '',
        thumbnailUrl: '',
      });
      setFile(null);
    } catch (error) {
      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        {
          id,
          message: error.response?.data?.message || '❌ Upload failed',
          type: 'error',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen px-4 py-8 pb-32">
        {/* Toast Notifications */}
        <div className="fixed top-20 right-4 space-y-2 z-50">
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              message={toast.message}
              type={toast.type}
              onClose={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
            />
          ))}
        </div>

        <div className="max-w-2xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-2">Upload Your Song</h1>
          <p className="text-gray-400 mb-8">Share your music with the world</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* File Upload */}
            <div className="bg-gradient-to-br from-dark-card to-dark-hover p-8 rounded-xl border-2 border-dashed border-primary/30 hover:border-primary/60 transition-colors">
              <label className="cursor-pointer flex flex-col items-center gap-4">
                <FaCloudUploadAlt className="text-4xl text-primary" />
                <div className="text-center">
                  <p className="text-white font-bold">Click to upload MP3</p>
                  <p className="text-gray-400 text-sm">or drag and drop</p>
                </div>
                <input
                  type="file"
                  accept=".mp3,audio/mpeg"
                  onChange={handleFileChange}
                  className="hidden"
                  required
                />
              </label>
              {file && <p className="text-green-400 text-center mt-2">✅ {file.name}</p>}
            </div>

            {/* Song Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Title */}
              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Song Title"
                  className="w-full bg-dark-bg hover:bg-dark-hover focus:bg-dark-hover text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                />
              </div>

              {/* Artist */}
              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">Artist *</label>
                <input
                  type="text"
                  name="artist"
                  value={formData.artist}
                  onChange={handleInputChange}
                  placeholder="Artist Name"
                  className="w-full bg-dark-bg hover:bg-dark-hover focus:bg-dark-hover text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                />
              </div>

              {/* Album */}
              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">Album *</label>
                <input
                  type="text"
                  name="album"
                  value={formData.album}
                  onChange={handleInputChange}
                  placeholder="Album Name"
                  className="w-full bg-dark-bg hover:bg-dark-hover focus:bg-dark-hover text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                />
              </div>

              {/* Genre */}
              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">Genre *</label>
                <select
                  name="genre"
                  value={formData.genre}
                  onChange={handleInputChange}
                  className="w-full bg-dark-bg hover:bg-dark-hover focus:bg-dark-hover text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                >
                  <option value="">Select Genre</option>
                  <option value="Pop">Pop</option>
                  <option value="Rock">Rock</option>
                  <option value="Hip Hop">Hip Hop</option>
                  <option value="Jazz">Jazz</option>
                  <option value="Electronic">Electronic</option>
                  <option value="Classical">Classical</option>
                  <option value="R&B">R&B</option>
                  <option value="Country">Country</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Duration */}
              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">Duration (seconds) *</label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  placeholder="0"
                  className="w-full bg-dark-bg hover:bg-dark-hover focus:bg-dark-hover text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                />
              </div>

              {/* Thumbnail URL */}
              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">Thumbnail URL</label>
                <input
                  type="url"
                  name="thumbnailUrl"
                  value={formData.thumbnailUrl}
                  onChange={handleInputChange}
                  placeholder="https://example.com/image.jpg"
                  className="w-full bg-dark-bg hover:bg-dark-hover focus:bg-dark-hover text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/80 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition-all"
            >
              {loading ? 'Uploading...' : 'Upload Song'}
            </button>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default Upload;
