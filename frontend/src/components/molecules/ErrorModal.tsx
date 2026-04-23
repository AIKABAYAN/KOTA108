'use client';

import React from 'react';

interface ErrorModalProps {
  title?: string;
  message: string;
  onClose: () => void;
}

/**
 * Shared Error Modal Component
 * Displays error messages in a centered modal with backdrop
 */
const ErrorModal: React.FC<ErrorModalProps> = ({
  title = 'Error',
  message,
  onClose
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md animate-fade-in rounded-2xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="error-modal-title"
      aria-describedby="error-modal-description"
    >
      <div
        className="bg-white rounded-3xl shadow-2xl p-8 max-w-md mx-4 animate-fade-in-scale"
        role="document"
      >
        <div className="flex items-start gap-4 mb-6">
          <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center flex-shrink-0">
            <svg
              className="w-7 h-7 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div className="flex-1">
            <h3
              id="error-modal-title"
              className="text-xl font-bold text-primary-dark mb-2"
            >
              {title}
            </h3>
            <p
              id="error-modal-description"
              className="text-sm text-gray-600 leading-relaxed"
            >
              {message}
            </p>
          </div>
        </div>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="bg-primary-dark hover:bg-primary text-white font-semibold px-8 py-3 rounded-full transition-all duration-300 hover:shadow-xl transform hover:scale-105 active:scale-95"
            aria-label="Close error message"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorModal;
