import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Toast from '../components/Toast';

/**
 * Register Page
 */
const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword) {
      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        { id, message: '❌ Please fill in all fields', type: 'warning' },
      ]);
      return;
    }

    if (password !== confirmPassword) {
      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        { id, message: '❌ Passwords do not match', type: 'warning' },
      ]);
      return;
    }

    if (password.length < 6) {
      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        { id, message: '❌ Password must be at least 6 characters', type: 'warning' },
      ]);
      return;
    }

    try {
      setLoading(true);
      const response = await authService.register(name, email, password);
      register(response.data.user, response.data.token);

      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        { id, message: '✅ Registration successful!', type: 'success' },
      ]);

      setTimeout(() => navigate('/'), 1500);
    } catch (error) {
      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        {
          id,
          message: error.response?.data?.message || '❌ Registration failed',
          type: 'error',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pb-32">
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

      <div className="w-full max-w-md">
        <div className="bg-gradient-to-br from-dark-card to-dark-hover p-8 rounded-xl backdrop-blur-md border border-dark-hover">
          <h1 className="text-3xl font-bold text-white mb-2 text-center">
            Create Account
          </h1>
          <p className="text-gray-400 text-center mb-8">Join SoundWave today</p>

          <form onSubmit={handleRegister} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-gray-300 text-sm font-bold mb-2">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full bg-dark-bg hover:bg-dark-hover focus:bg-dark-hover text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-gray-300 text-sm font-bold mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full bg-dark-bg hover:bg-dark-hover focus:bg-dark-hover text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-gray-300 text-sm font-bold mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-dark-bg hover:bg-dark-hover focus:bg-dark-hover text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all"
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-gray-300 text-sm font-bold mb-2">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-dark-bg hover:bg-dark-hover focus:bg-dark-hover text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all"
              />
            </div>

            {/* Register Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/80 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition-all mt-6"
            >
              {loading ? 'Creating Account...' : 'Register'}
            </button>
          </form>

          {/* Login Link */}
          <p className="text-gray-400 text-center mt-6">
            Already have an account?{' '}
            <a href="/login" className="text-primary hover:text-white transition-colors">
              Login
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
