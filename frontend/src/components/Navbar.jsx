import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaMusic, FaHome, FaUpload, FaUser, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../hooks/useAuth';

/**
 * Navbar Component
 * Navigation bar with links and auth buttons
 */
const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'text-primary' : 'text-gray-400';

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <nav className="bg-dark-card border-b border-dark-hover sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 text-primary text-2xl font-bold hover:text-white transition-colors">
          <FaMusic />
          SoundWave
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-6">
          <Link to="/" className={`${isActive('/')} hover:text-primary transition-colors flex items-center gap-2`}>
            <FaHome />
            Home
          </Link>

          {isAuthenticated && (
            <>
              <Link
                to="/upload"
                className={`${isActive('/upload')} hover:text-primary transition-colors flex items-center gap-2`}
              >
                <FaUpload />
                Upload
              </Link>

              <Link
                to="/profile"
                className={`${isActive('/profile')} hover:text-primary transition-colors flex items-center gap-2`}
              >
                <FaUser />
                Profile
              </Link>
            </>
          )}
        </div>

        {/* Auth Section */}
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <span className="text-gray-400">Welcome, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="bg-primary hover:bg-primary/80 text-white px-4 py-2 rounded-full transition-colors flex items-center gap-2"
              >
                <FaSignOutAlt />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-gray-400 hover:text-primary transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-primary hover:bg-primary/80 text-white px-4 py-2 rounded-full transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
