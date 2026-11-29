// src/components/LandingPage/Bottom.jsx

/**
 * @file Bottom.jsx
 * @description Renders the final Call-To-Action (CTA) and footer section at the bottom of the landing page.
 * @highlight This component serves as the footer and final user engagement section of the landing page.
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React from "react";
import { FaArrowRight } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

export default function Bottom() {
  const navigate = useNavigate();

  return (
    <>
      {/* ---------------------------------------------------------------- */}
      {/* Main Call-To-Action (CTA) Section                           */}
      {/* ---------------------------------------------------------------- */}
      <section className="px-4 py-20 bg-gradient-to-b from-white via-slate-200 to-slate-400 relative overflow-hidden">
        
        {/* Subtle grid pattern overlay for a textured background effect */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(139, 92, 246, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(139, 92, 246, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '20px 20px'
          }}></div>
        </div>

        {/* Content Container to center and constrain width */}
        <div className="container mx-auto max-w-4xl relative z-10">
          
          <div className="text-center space-y-8">
            
            {/* Animated Orqa Image */}
            <div className="flex justify-center">
              <div className="relative group">
                {/* Left drops image */}
                <div className="absolute -left-6 top-3/4 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-in-out">
                  <img 
                    src="/drops-removebg-preview.png" 
                    alt="Drops" 
                    className="h-8 w-8 object-contain transform rotate-45 scale-x-[-1]"
                  />
                </div>
                
                {/* Right drops image */}
                <div className="absolute -right-6 top-3/4 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-in-out">
                  <img 
                    src="/drops-removebg-preview.png" 
                    alt="Drops" 
                    className="h-12 w-12 object-contain transform -rotate-45]"
                  />
                </div>
                
                {/* Main image container */}
                <div className="relative h-32 w-32 flex items-center justify-center transform transition-all duration-500 ease-in-out group-hover:rotate-6 group-hover:scale-105">
                  <img 
                    src="/orqa-transparent.png" 
                    alt="Animated Orqa" 
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Engaging Tagline */}
            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 font-sansation">
                Ready to transform your teaching?
              </h2>
            </div>

            {/* "Start for free" Button */}
            <div className="pt-4">
              <button
                onClick={() => navigate('/login')} 
                className="inline-flex items-center gap-3 px-12 py-4 bg-black text-white rounded-xl text-lg font-semibold hover:bg-gray-800 transition-all duration-200 shadow-lg hover:shadow-xl font-sansation"
              >
                Start for free <FaArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
        
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Footer Section                                              */}
      {/* ---------------------------------------------------------------- */}
      <footer className="px-4 py-8 bg-gradient-to-b from-slate-400 via-slate-400 to-slate-400">
        <div className="container mx-auto max-w-7xl">
          
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            
            {/* Copyright Information */}
            <div className="text-black">
              <div className="text-sm text-black font-sansation">© 2025 Orqa. All Rights Reserved.</div>
            </div>

            {/* Legal Links */}
            <div className="flex items-center gap-6">
              <a href="#" className="text-sm text-black hover:text-purple-700 transition-colors duration-200 font-sansation">
                Terms of Use
              </a>
              <a href="#" className="text-sm text-black hover:text-purple-700 transition-colors duration-200 font-sansation">
                Privacy Policy
              </a>
            </div>

          </div>
        </div>
      </footer>
    </>
  );
}
