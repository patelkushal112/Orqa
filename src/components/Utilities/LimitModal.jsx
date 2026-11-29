import React from 'react';
import { FiArrowRight } from 'react-icons/fi';
import { TfiCrown } from 'react-icons/tfi';

/**
 * Modal component for displaying usage limit exceeded messages
 * @param {Object} props - Component props
 * @param {boolean} props.isOpen - Whether the modal is open
 * @param {Function} props.onClose - Function to call when closing the modal
 * @param {string} props.title - Modal title
 * @param {string} props.message - Main message to display
 * @param {string} props.featureName - Name of the feature that's limited
 * @param {Object} props.usageInfo - Usage information object
 * @param {string} props.upgradeUrl - URL to upgrade (optional)
 */
const LimitModal = ({ 
  isOpen, 
  onClose, 
  title, 
  message, 
  featureName, 
  usageInfo, 
  upgradeUrl = '/settings' 
}) => {
  const handleUpgrade = () => {
    window.location.href = upgradeUrl;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/50 to-black/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div 
        className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl transform transition-all duration-300 ease-out animate-scale-in border border-white/20 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500 to-red-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-white text-lg">⚠️</span>
            <h2 className="text-lg font-semibold text-white">{title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white/30"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6">
      <div className="text-center">
        {/* Icon */}
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-br from-red-100 to-red-200 mb-4">
          <span className="text-2xl">⚠️</span>
        </div>

        {/* Message */}
        <p className="text-gray-600 mb-6 leading-relaxed">
          {message}
        </p>

        {/* Usage Info */}
        {usageInfo && (
          <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-xl p-5 mb-6 border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-3 text-left">Current Usage</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Used:</span>
                <span className="font-semibold text-gray-900">
                  {usageInfo.current} / {usageInfo.limit === -1 ? '∞' : usageInfo.limit}
                </span>
              </div>
              {usageInfo.remaining !== null && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Remaining:</span>
                  <span className="font-semibold text-gray-900">{usageInfo.remaining}</span>
                </div>
              )}
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-gradient-to-r from-red-500 to-red-600 h-2.5 rounded-full transition-all duration-300 shadow-sm"
                  style={{ width: `${Math.min(usageInfo.percentage || 0, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 text-left">
                {usageInfo.percentage?.toFixed(1)}% of limit used
              </p>
            </div>
          </div>
        )}

        {/* Reset Info */}
        {usageInfo?.resetDate && (
          <div className="text-sm text-gray-500 mb-6 bg-blue-50 rounded-lg p-3 border border-blue-100">
            <p>
              Your usage will reset on{' '}
              <span className="font-medium text-blue-700">
                {new Date(usageInfo.resetDate).toLocaleDateString()}
              </span>
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 justify-center">
          <button
            onClick={onClose}
            className="
              px-6 py-2.5 text-gray-600 hover:text-gray-800 
              hover:bg-gray-100 rounded-xl font-medium
              transition-all duration-200 ease-out
              focus:outline-none focus:ring-2 focus:ring-gray-200 focus:ring-offset-2
            "
          >
            Close
          </button>
          <button
            onClick={handleUpgrade}
            className="
              px-6 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 
              hover:from-purple-700 hover:to-purple-800 text-white font-medium rounded-xl
              transition-all duration-200 ease-out transform hover:scale-105 active:scale-95
              focus:outline-none focus:ring-2 focus:ring-purple-300 focus:ring-offset-2
              shadow-lg hover:shadow-xl
              flex items-center justify-center gap-2
            "
          >
            <TfiCrown className="w-4 h-4" />
            Upgrade Plan
            <FiArrowRight className="w-4 h-4" />
          </button>
        </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default LimitModal;
