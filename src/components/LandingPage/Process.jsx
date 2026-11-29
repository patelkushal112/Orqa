// src/components/LandingPage/Process.jsx

/**
 * @file Process.jsx
 * @description Renders the "Process" section of the landing page, showcasing the workflow with an interactive video demonstration.
 * @highlight This component synchronizes a video playback with clickable workflow steps, allowing users to jump to different parts of the demo.
 *
 * This component features:
 * - A clear, step-by-step representation of the app's workflow.
 * - An embedded video that demonstrates each step.
 * - Interactive steps that, when clicked, jump to the corresponding time in the video.
 * - The currently active step is highlighted and synchronized with the video's playback time.
 * - A responsive layout that works well on different screen sizes.
 *
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import React, { useEffect, useRef, useState } from "react";
import { FaFileAlt, FaDownload, FaCog, FaCheckCircle } from "react-icons/fa";

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

export default function Process() {
  const videoRef = useRef(null);
  const [currentStep, setCurrentStep] = useState(0);

  // ----------------------------------------------------------------
  // Workflow Steps Data
  // ----------------------------------------------------------------

  const workflowSteps = [
    {
      title: "1. Create a Quiz",
      icon: FaFileAlt,
      timeRange: [0, 10] // 0-10 seconds
    },
    {
      title: "2. Export to PDF",
      icon: FaDownload,
      timeRange: [11, 17] // 11-17 seconds
    },
    {
      title: "3. Generate Solutions",
      icon: FaCog,
      timeRange: [18, 23] // 18-23 seconds
    },
    {
      title: "4. Mark Submissions",
      icon: FaCheckCircle,
      timeRange: [24, 999] // 24 seconds to end of video
    }
  ];

  // ----------------------------------------------------------------
  // Video Synchronization Logic
  // ----------------------------------------------------------------

  /**
   * This effect listens to the video's time updates and synchronizes the
   * currently active workflow step based on the video's playback position.
   */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const currentTime = video.currentTime;
      
      // Find which step corresponds to the current video time
      const activeStep = workflowSteps.findIndex(step => 
        currentTime >= step.timeRange[0] && currentTime < step.timeRange[1]
      );
      
      // Update the current step if it has changed
      if (activeStep !== -1 && activeStep !== currentStep) {
        setCurrentStep(activeStep);
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    // Cleanup the event listener when the component unmounts
    return () => video.removeEventListener('timeupdate', handleTimeUpdate);
  }, [currentStep, workflowSteps]);

  // ----------------------------------------------------------------
  // Component Render
  // ----------------------------------------------------------------

  return (
    <div id="process" className="py-12 px-4 bg-white">
      <div className="container mx-auto max-w-7xl">
        
        {/* Section Header */}
        <div className="text-center mb-0">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2 font-sansation">PROCESS</p>
          <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 font-sansation">
            Simplify your workflows
          </h3>
        </div>
        
        {/* Workflow Section */}
        <div className="mx-auto mb-8">
          <div className="flex flex-col gap-4">
            
            {/* Workflow Steps */}
            <div className="flex justify-center">
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                {workflowSteps.map((step, index) => {
                  const IconComponent = step.icon;
                  return (
                    <div key={index} className="text-center">
                      <div 
                        className={`transition-all duration-500 ease-in-out cursor-pointer hover:scale-105 ${
                          currentStep === index 
                            ? 'transform scale-105' 
                            : 'transform scale-100 opacity-60'
                        }`}
                        // On click, jump the video to the start of the selected step's time range
                        onClick={() => {
                          if (videoRef.current) {
                            videoRef.current.currentTime = step.timeRange[0];
                            setCurrentStep(index);
                          }
                        }}
                      >
                        <div className={`px-4 py-3 rounded-xl transition-all duration-500 backdrop-blur-sm ${
                          currentStep === index 
                            ? 'bg-white shadow-xl' 
                            : 'bg-white/80'
                        }`}>
                          <div className="flex flex-col items-center space-y-2">
                            <IconComponent className={`text-lg transition-colors duration-500 ${
                              currentStep === index 
                                ? 'text-gray-900' 
                                : 'text-gray-600'
                            }`} />
                            <h4 className={`text-sm font-normal font-sansation transition-colors duration-500 ${
                              currentStep === index 
                                ? 'text-gray-900' 
                                : 'text-gray-700'
                            }`}>{step.title}</h4>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Video Player */}
            <div className="p-6">
              <video 
                ref={videoRef}
                className="w-full h-full object-cover rounded-2xl shadow-purple-glow-lg max-w-6xl mx-auto"
                autoPlay 
                loop 
                muted 
                playsInline
                style={{aspectRatio: '16/9'}}
              >
                <source src="/videos/Orqa_steps.mp4" type="video/mp4" />
                {/* Fallback content if the video fails to load */}
                <div className="flex items-center justify-center h-full text-gray-500 text-center">
                  <div>
                    <div className="w-24 h-24 bg-white/60 rounded-2xl mx-auto mb-6 flex items-center justify-center backdrop-blur-sm">
                      <div className="w-12 h-12 bg-white/80 rounded-xl"></div>
                    </div>
                    <p className="text-xl font-medium">Orqa Demo Video</p>
                  </div>
                </div>
              </video>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
