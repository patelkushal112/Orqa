// src/components/LandingPage/Home.jsx

/**
 * @file Home.jsx
 * @description Renders the hero section of the landing page.
 * @highlight This component is the main entry point for the landing page, featuring a headline, a call-to-action, and an animated video preview.
 *
 * This component includes:
 * - A clean, centered design with a large, impactful headline and a descriptive subtitle.
 * - A "Start Creating" call-to-action button that navigates to the registration page.
 * - An app preview video that automatically plays and then transitions to a static image with the company logo and tagline.
 * - A looping effect where the video replays after the image has been displayed for a few seconds.
 * - A partnership section at the bottom of the viewport to display logos of partners.
 *
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { transparentLightLogo } from "../../assets";
import DesmosCPLogo from "../../assets/Logo/Desmos_logo.svg.png";
import AnimatedSpheres from './AnimatedSpheres';

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

export default function Home() {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const imageRef = useRef(null);
  const [isVideoVisible, setIsVideoVisible] = useState(true);
  const [isImageVisible, setIsImageVisible] = useState(false);

  // ----------------------------------------------------------------
  // Video and Image Transition Logic
  // ----------------------------------------------------------------

  /**
   * Handles the video load event by playing the video.
   */
  const handleVideoLoad = () => {
    if (videoRef.current) {
      videoRef.current.play();
    }
  };

  /**
   * Handles the video end event by fading out the video, showing an image,
   * and then restarting the video in a loop.
   */
  const handleVideoEnd = () => {
    // Fade out the video
    setIsVideoVisible(false);
    
    // After a delay, fade in the image
    setTimeout(() => {
      setIsImageVisible(true);
      
      // After another delay, fade out the image and restart the video
      setTimeout(() => {
        setIsImageVisible(false);
        
        setTimeout(() => {
          setIsVideoVisible(true);
          if (videoRef.current) {
            videoRef.current.currentTime = 0;
            videoRef.current.play();
          }
        }, 1000); // Wait for image to fade out
      }, 3000); // Show image for 3 seconds
    }, 1000); // Wait for video to fade out
  };

  // ----------------------------------------------------------------
  // Component Render
  // ----------------------------------------------------------------

  return (
    <section className="relative min-h-screen bg-white">
      {/* Main Container */}
      <div className="container mx-auto px-4 sm:px-6 pt-20 sm:pt-32 md:pt-40 pb-20 md:pb-12">
        
        {/* Centered Content */}
        <div className="text-center">
          
          <div className="max-w-6xl mx-auto">
            {/* Hero Headline */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-6 animate-fade-in-up-1 font-sansation">
              Transform Teaching. Ignite Active Learning.
            </h1>

            {/* Hero Description */}
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto mb-10 font-light animate-fade-in-up-2 font-sansation-light">
              The all-in-one platform for reliable and curriculum-aligned education with AI
            </p>

            {/* Call-to-Action Button */}
            <div className="mb-40 animate-fade-in-up-3">
              <button
                onClick={() => navigate('/register')}  
                className="px-6 py-3 bg-gray-900 text-white text-base font-semibold rounded-lg hover:bg-gray-800 transition-colors duration-200 shadow-lg hover:shadow-xl flex items-center gap-2 mx-auto font-sansation"
              >
                Start Creating
                <FaArrowRight className="text-sm" />
              </button>
            </div>
          </div>

          {/* App Preview Section */}
          <div className="mb-40 animate-fade-in-up-4 relative mx-4 sm:mx-8 md:mx-12 lg:mx-16 xl:mx-20">
            {/* Animated background behind the video */}
            <div className="absolute -inset-x-4 sm:-inset-x-8 md:-inset-x-12 lg:-inset-x-16 xl:-inset-x-20 -inset-y-16 z-0 rounded-2xl overflow-hidden">
              <AnimatedSpheres />
            </div>
            
            <div className="relative max-w-7xl mx-auto rounded-2xl overflow-hidden z-10" style={{aspectRatio: '1856/962'}}>
              {/* Video Player */}
              <video 
                ref={videoRef}
                className={`w-full h-full object-cover rounded-2xl relative z-10 transition-opacity duration-1000 ${
                  isVideoVisible ? 'opacity-100' : 'opacity-0'
                }`}
                muted 
                playsInline
                onLoadedMetadata={handleVideoLoad}
                onEnded={handleVideoEnd}
              >
                <source src="/videos/Orqa_intro.mp4" type="video/mp4" />
                {/* Fallback content if the video fails to load */}
                <div className="flex items-center justify-center h-full text-gray-400 text-center">
                  <div>
                    <div className="w-24 h-24 bg-gray-300 rounded-2xl mx-auto mb-6"></div>
                    <p className="text-xl">App Preview</p>
                    <p className="text-lg">Loading...</p>
                  </div>
                </div>
              </video>
              
              {/* Centered Image Overlay that appears after the video ends */}
              <div 
                ref={imageRef}
                className={`absolute inset-0 flex items-center justify-center bg-transparent rounded-2xl transition-opacity duration-1000 z-20 ${
                  isImageVisible ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <div className="flex flex-col items-center space-y-4">
                  <img 
                    src={transparentLightLogo} 
                    alt="Orqa Logo" 
                    className="max-w-[200px] sm:max-w-xs md:max-w-sm lg:max-w-md w-full h-auto"
                  />
                  <p className="text-white text-center text-base sm:text-lg md:text-xl font-light leading-relaxed max-w-xs sm:max-w-sm md:max-w-lg font-sansation-light px-4">
                    "Applying Artificial Intelligence to Simplify Education"
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Partnership Section */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 md:pb-8">
        <div className="flex items-center justify-center gap-3 whitespace-nowrap">
          <p className="text-sm font-medium text-gray-700 font-sansation">Partnered with</p>
          {/* Desmos Logo */}
          <div className="flex items-center">
            <img 
              src={DesmosCPLogo} 
              alt="Desmos" 
              className="h-6 w-auto opacity-80 object-contain"
            />
          </div>
        </div>
      </div>
      
    </section>
  );
}
