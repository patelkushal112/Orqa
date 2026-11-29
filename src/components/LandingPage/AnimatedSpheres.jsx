// src/components/LandingPage/AnimatedSpheres.jsx

/**
 * @file AnimatedSpheres.jsx
 * @description This component creates a dynamic, animated background for the landing page.
 * It features a subtle gradient animation and several moving, morphing "blobs" (spheres)
 * that float around, adding a modern and engaging visual effect.
 *
 * @highlight This file is responsible for the animated background effect on the landing page.
 */

import React from 'react';

const AnimatedSpheres = () => {
  return (
    // The main container is positioned absolutely to fill the entire background
    // and is placed behind all other content using a negative z-index.
    <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">

      {/* Animated Gradient Background */}
      {/* This div creates a subtle, slow-moving gradient effect.
          The 'animate-gradient-bg' class is defined in the CSS file. */}
      <div className="absolute top-0 left-0 w-full h-full animate-gradient-bg -z-20"></div>

      {/* Animated Blobs Container */}
      {/* This container holds the SVG blobs and applies a blur filter
          to create a soft, out-of-focus look. */}
      <div className="absolute top-0 left-0 w-full h-full filter blur-sm">

        {/* Blob 1 */}
        <svg viewBox="0 0 600 600" className="absolute w-[600px] h-[600px] animate-move-blob-1">
          <path className="animate-morph-blob-1" fill="rgba(109, 40, 217, 0.6)" />
        </svg>

        {/* Blob 2 */}
        <svg viewBox="0 0 600 600" className="absolute w-[700px] h-[700px] animate-move-blob-2">
          <path className="animate-morph-blob-2" fill="rgba(167, 139, 250, 0.6)" />
        </svg>

        {/* Blob 3 */}
        <svg viewBox="0 0 500 500" className="absolute w-[500px] h-[500px] animate-move-blob-3">
          <path className="animate-morph-blob-3" fill="rgba(15, 23, 42, 0.7)" />
        </svg>
        
      </div>
    </div>
  );
};

export default AnimatedSpheres;
