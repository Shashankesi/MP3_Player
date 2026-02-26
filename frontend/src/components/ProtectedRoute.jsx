import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import authService from '../services/api';
import Toast from './Toast';

/**
 * ProtectedRoute Component
 * Redirects to login if user is not authenticated
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    if (!isAuthenticated) {
      const id = Date.now();
      setToasts((prev) => [
        ...prev,
        { id, message: '❌ Please login to access this page', type: 'warning' },
      ]);
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="fixed top-4 right-4 space-y-2 z-50">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
          />
        ))}
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
