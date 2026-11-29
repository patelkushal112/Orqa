// src/components/LandingPage/Features.jsx

/**
 * @file Features.jsx
 * @description Renders the features section of the landing page, showcasing key benefits of the Orqa platform.
 * @highlight This component uses GSAP ScrollTrigger to create a horizontal scrolling animation for the feature cards on desktop and tablet views.
 *
 * This component includes:
 * - A responsive design that adapts to three different screen sizes:
 *   1. Large Desktop (≥ 1024px): A horizontal scroll effect with the section title positioned to the side.
 *   2. Tablet/Small Laptop (768px - 1023px): A horizontal scroll effect with the section title positioned above the cards.
 *   3. Mobile (< 768px): A standard vertical layout where feature cards are stacked.
 * - GSAP (GreenSock Animation Platform) and ScrollTrigger for the horizontal scrolling animation.
 * - A dynamic geometric background created with CSS.
 * - Fade effects on the sides of the horizontal scroll area to indicate more content.
 */

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import FeatureCard from './FeatureCard';

// Register the GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

export default function Features() {
  const containerRef = useRef(null);
  const desktopCardsRef = useRef(null);
  const tabletCardsRef = useRef(null);

  // ----------------------------------------------------------------
  // Styling
  // ----------------------------------------------------------------

  // CSS for the geometric background and fade effects
  const geometricBackgroundStyles = `
    .features-section {
      --s: 1000px; /* control the size */
      --c1: #fafbfc;
      --c2: #f5f7f8;
      --c3: #ffffff;
      
      position: relative;
      isolation: isolate;
    }
    
    .features-section::before {
      content: '';
      position: absolute;
      inset: 0;
      background: conic-gradient(from 75deg,var(--c1)   15deg ,var(--c2) 0 30deg ,#0000 0 180deg,
                                  var(--c2) 0 195deg,var(--c1) 0 210deg,#0000 0) 
           calc(var(--s)/2) calc(.5*var(--s)/tan(30deg)),
        conic-gradient(var(--c1)   30deg ,var(--c3) 0 75deg ,var(--c1) 0 90deg, var(--c2) 0 105deg,
                       var(--c3) 0 150deg,var(--c2) 0 180deg,var(--c3) 0 210deg,var(--c1) 0 256deg,
                       var(--c2) 0 270deg,var(--c1) 0 286deg,var(--c2) 0 331deg,var(--c3) 0);
      background-size: var(--s) calc(var(--s)/tan(30deg));
      background-attachment: fixed;
      z-index: -1;
    }
    
    .features-blur-top, .features-blur-bottom {
      position: absolute;
      left: 0;
      right: 0;
      height: 200px;
      backdrop-filter: blur(10px);
      z-index: 0;
      pointer-events: none;
    }
    
    .features-blur-top {
      top: 0;
      background: linear-gradient(to bottom, white 0%, rgba(255,255,255,0.8) 50%, transparent 100%);
    }
    
    .features-blur-bottom {
      bottom: 0;
      background: linear-gradient(to top, white 0%, rgba(255,255,255,0.8) 50%, transparent 100%);
    }

    .horizontal-scroll-fade::before, .horizontal-scroll-fade::after {
        content: '';
        position: absolute;
        top: calc(50% - 15rem);
        height: 30rem;
        width: 120px;
        z-index: 2;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.3s ease-in-out;
    }

    .horizontal-scroll-fade::before {
        left: 0;
        background: linear-gradient(to right, white, rgba(255,255,255,0));
    }

    .horizontal-scroll-fade::after {
        right: 0;
        background: linear-gradient(to left, white, rgba(255,255,255,0));
    }

    .horizontal-scroll-fade.fade-left::before {
      opacity: 1;
    }
    
    .horizontal-scroll-fade.fade-right::after {
      opacity: 1;
    }
  `;
  
  // ----------------------------------------------------------------
  // Data for Feature Cards
  // ----------------------------------------------------------------
  
  const featureCards = [
    { 
      title: "AI Chatbot",
      type: "conversation",
      subtext: "Get instant help with math questions and explanations"
    },
    { 
      title: "Interactive Graphing",
      type: "graph",
      subtext: "Visualize functions and mathematical concepts"
    },
    { 
      title: "PDF Export",
      type: "pdf",
      subtext: "Generate professional documents instantly"
    },
    { 
      title: "Solution Keys",
      type: "solution",
      subtext: "Detailed step-by-step solutions for every problem"
    },
    { 
      title: "Automatic Marking",
      type: "grading",
      subtext: "Save time with AI-powered grading and feedback"
    },
    { 
      title: "Share Q-Cards",
      type: "share",
      subtext: "Collaborate and share question sets with other teachers"
    },
  ];

  // ----------------------------------------------------------------
  // GSAP Animation Setup
  // ----------------------------------------------------------------

  useEffect(() => {
    const container = containerRef.current;
    const desktopCards = desktopCardsRef.current;
    const tabletCards = tabletCardsRef.current;
    
    if (!container) return;

    // Only apply GSAP animations on screens 768px and larger
    const isLargeScreen = window.innerWidth >= 768;
    if (!isLargeScreen) return;

    let ctx = gsap.context(() => {
      /**
       * Creates a horizontal scroll animation for a given set of cards.
       * @param {HTMLElement} cards - The element containing the cards to scroll.
       * @param {HTMLElement} scrollContainer - The parent container that will have the fade effect.
       */
      const createAnimation = (cards, scrollContainer) => {
        if (!cards || !scrollContainer) return;

        const totalWidth = cards.scrollWidth;
        const viewportWidth = scrollContainer.clientWidth;

        const startPosition = 100;
        const endPosition = -(totalWidth - viewportWidth + startPosition);
        
        scrollContainer.classList.add('fade-right');

        gsap.fromTo(cards, 
          { x: startPosition },
          {
            x: endPosition,
            ease: "none",
            scrollTrigger: {
              trigger: container,
              start: "top top",
              end: "bottom bottom",
              scrub: 1,
              invalidateOnRefresh: true,
              // Update fade classes based on scroll progress
              onUpdate: self => {
                const progress = self.progress;
                const tolerance = 0.01;
                
                scrollContainer.classList.toggle('fade-left', progress > tolerance);
                scrollContainer.classList.toggle('fade-right', progress < 1 - tolerance);
              }
            }
          }
        );
      };

      // Create animations for both desktop and tablet layouts
      if (desktopCards) {
        createAnimation(desktopCards, desktopCards.parentElement);
      }

      if (tabletCards) {
        createAnimation(tabletCards, tabletCards.parentElement);
      }
    }, container);

    // Cleanup function to revert animations and remove classes
    return () => {
      ctx.revert();
      const desktopScrollContainer = desktopCardsRef.current?.parentElement;
      const tabletScrollContainer = tabletCardsRef.current?.parentElement;
      if (desktopScrollContainer) {
        desktopScrollContainer.classList.remove('fade-left', 'fade-right');
      }
      if (tabletScrollContainer) {
        tabletScrollContainer.classList.remove('fade-left', 'fade-right');
      }
    };
  }, [featureCards.length]);

  // ----------------------------------------------------------------
  // Component Render
  // ----------------------------------------------------------------

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: geometricBackgroundStyles }} />
      <div id="features">
        
        {/* Main section container with a large height to allow for scrolling */}
        <div ref={containerRef} className="features-section h-auto md:h-[300vh] lg:h-[300vh]">
          
          {/* Blur effects for the top and bottom of the viewport on larger screens */}
          <div className="hidden md:block">
            <div className="features-blur-top"></div>
            <div className="features-blur-bottom"></div>
          </div>
          
          {/* ------------------------------------------ */}
          {/* Large Desktop Layout (≥ 1024px)         */}
          {/* ------------------------------------------ */}
          <div className="hidden lg:block lg:sticky lg:top-0 lg:h-screen overflow-hidden">
            <div className="container mx-auto max-w-[1400px] lg:h-full px-4">
              <div className="flex flex-row h-full">
                
                {/* Left Panel: Title */}
                <div className="w-1/3 flex flex-col justify-center items-start">
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4 font-sansation">FEATURES</p>
                  <h2 className="text-4xl xl:text-5xl font-bold text-gray-900 leading-tight font-sansation">
                    Discover how Orqa can <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">revolutionize</span> your teaching
                  </h2>
                </div>
                  
                {/* Right Panel: Horizontally Scrolling Cards */}
                <div className="w-2/3 h-full flex items-center overflow-x-hidden relative horizontal-scroll-fade">
                  <div 
                    ref={desktopCardsRef}
                    className="flex gap-8"
                    style={{ width: 'max-content' }}
                  >
                    {featureCards.map((card, index) => (
                      <FeatureCard
                        key={index}
                        card={card}
                        index={index}
                        className="flex-shrink-0 w-96 max-w-[400px]"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ------------------------------------------ */}
          {/* Tablet/Small Laptop Layout (768px-1023px) */}
          {/* ------------------------------------------ */}
          <div className="hidden md:block lg:hidden md:sticky md:top-0 md:h-screen overflow-hidden">
            <div className="container mx-auto max-w-[1400px] md:h-full px-4">
              <div className="flex flex-col h-full">
                
                {/* Top Section: Title */}
                <div className="flex flex-col justify-center items-center mb-8 md:mb-6">
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4 font-sansation">FEATURES</p>
                  <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight font-sansation text-center">
                    Discover how Orqa can <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">revolutionize</span> your teaching
                  </h2>
                </div>
                  
                {/* Bottom Section: Horizontally Scrolling Cards */}
                <div className="flex-1 flex items-center overflow-x-hidden relative horizontal-scroll-fade">
                  <div 
                    ref={tabletCardsRef}
                    className="flex gap-8"
                    style={{ width: 'max-content' }}
                  >
                    {featureCards.map((card, index) => (
                      <FeatureCard
                        key={index}
                        card={card}
                        index={index}
                        className="flex-shrink-0 w-96 max-w-[400px]"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ------------------------------------------ */}
          {/* Mobile Layout (< 768px)                  */}
          {/* ------------------------------------------ */}
          <div className="md:hidden">
            <div className="container mx-auto max-w-[1400px] px-4 py-12">
              {/* Title Section */}
              <div className="text-center mb-12">
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4 font-sansation">FEATURES</p>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight font-sansation">
                  Discover how Orqa can <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">revolutionize</span> your teaching
                </h2>
              </div>

              {/* Vertically Stacked Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {featureCards.map((card, index) => (
                  <FeatureCard
                    key={index}
                    card={card}
                    index={index}
                    className="w-full max-w-[400px] mx-auto"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
