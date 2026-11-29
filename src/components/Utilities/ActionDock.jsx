// src/components/Utilities/ActionDock.jsx

/**
 * @file ActionDock.jsx
 * @description A sleek dock component for PDF action buttons (zoom, settings, regenerate, download)
 */

import React from 'react';
import { 
  FiZoomIn, 
  FiZoomOut, 
  FiSettings, 
  FiRefreshCw, 
  FiDownload,
  FiRotateCcw,
  FiFileText
} from 'react-icons/fi';

const ActionDock = ({
  // Zoom controls
  zoomLevel = 1.0,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  
  // Action buttons
  onSettings,
  onRefresh,
  onDownload,
  onWordDownload,
  
  // States
  isLoading = false,
  isVisible = true,
  
  // Customization
  showZoomControls = true,
  showSettings = true,
  showRefresh = true,
  showDownload = true,
  showWordDownload = true,
  
  // Labels
  refreshLabel = "Refresh",
  downloadLabel = "Download",
  wordDownloadLabel = "Word Doc",
  settingsLabel = "Settings"
}) => {
  if (!isVisible) return null;

  return (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-xl p-2 flex items-center gap-2">
        {/* Zoom Controls */}
        {showZoomControls && (
          <>
            <div className="flex items-center gap-1">
              <button
                onClick={onZoomOut}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
              >
                <FiZoomOut className="w-4 h-4 text-gray-600 group-hover:text-gray-800" />
              </button>
              
              <div className="px-3 py-1 bg-gray-100 rounded-lg min-w-[3rem] text-center">
                <span className="text-sm font-medium text-gray-700">
                  {Math.round(zoomLevel * 100)}%
                </span>
              </div>
              
              <button
                onClick={onZoomIn}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
              >
                <FiZoomIn className="w-4 h-4 text-gray-600 group-hover:text-gray-800" />
              </button>
              
              <button
                onClick={onZoomReset}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
              >
                <FiRotateCcw className="w-4 h-4 text-gray-600 group-hover:text-gray-800" />
              </button>
            </div>
            
            <div className="w-px h-6 bg-gray-300" />
          </>
        )}
        
        {/* Action Buttons */}
        <div className="flex items-center gap-1">
          {showSettings && (
            <button
              onClick={onSettings}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
            >
              <FiSettings className="w-4 h-4 text-gray-600 group-hover:text-gray-800" />
            </button>
          )}
          
          {showRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className={`p-2 rounded-lg transition-colors group ${
                isLoading 
                  ? 'bg-gray-100 cursor-not-allowed' 
                  : 'hover:bg-gray-100'
              }`}
            >
              <FiRefreshCw className={`w-4 h-4 ${
                isLoading 
                  ? 'text-gray-400 animate-spin' 
                  : 'text-gray-600 group-hover:text-gray-800'
              }`} />
            </button>
          )}
          
          {showDownload && (
            <button
              onClick={onDownload}
              className="p-2 hover:bg-[#9f76ff]/10 rounded-lg transition-colors group"
              title={downloadLabel}
            >
              <FiDownload className="w-4 h-4 text-[#9f76ff] group-hover:text-[#8b65e6]" />
            </button>
          )}
          
          {showWordDownload && (
            <button
              onClick={onWordDownload}
              className="p-2 hover:bg-[#4CAF50]/10 rounded-lg transition-colors group"
              title={wordDownloadLabel}
            >
              <FiFileText className="w-4 h-4 text-[#4CAF50] group-hover:text-[#45a049]" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActionDock;
