import React from 'react';

/**
 * LoadingSpinner Component
 * Shows loading animation while data is being fetched
 */
const LoadingSpinner = ({ fullScreen = false }) => {
  const baseClass =
    'w-12 h-12 border-4 border-dark-card border-t-primary rounded-full animate-spin';

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className={baseClass} />
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center p-8">
      <div className={baseClass} />
    </div>
  );
};

export default LoadingSpinner;
