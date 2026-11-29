// src/components/LandingPage/LandingPage.jsx

/**
 * @file LandingPage.jsx
 * @description This component serves as the main layout for the entire landing page.
 * @highlight This file assembles all the different sections of the landing page into a single, cohesive view.
 *
 * It imports and renders the key sections of the page in order, including:
 * - Navbar (fixed at the top)
 * - Home (hero section)
 * - Features
 * - Process
 * - Pricing
 * - FAQ
 * - Bottom (final call-to-action)
 *
 * This component also includes logic to handle smooth scrolling to a specific section
 * when a user navigates from another page (e.g., by clicking a link in the footer).
 *
 */

// ----------------------------------------------------------------
// Import Dependencies and Components
// ----------------------------------------------------------------

import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Home from "./Home";
import Features from "./Features";
import Process from "./Process";
import Pricing from "./Pricing";
import FAQ from "./FAQ";
import Bottom from "./Bottom";
import Navbar from "./Navbar";

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

export default function LandingPage() {
  const location = useLocation();

  /**
   * This effect handles smooth scrolling to a specific section of the page.
   * It checks the navigation `state` for a `scrollTo` property, which contains
   * the ID of the element to scroll to. This is useful for linking to sections
   * from other pages.
   */
  useEffect(() => {
    if (location.state?.scrollTo) {
      const element = document.getElementById(location.state.scrollTo);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
      // Clear the navigation state to prevent re-scrolling on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  // ----------------------------------------------------------------
  // Component Render
  // ----------------------------------------------------------------

  return (
    // Main container for the landing page with a white background and smooth scrolling behavior
    <main className="scroll-smooth bg-white">

      {/* The Navbar is fixed at the top of the page */}
      <Navbar />

      {/* Home Section (Hero) */}
      <section id="home">
        <Home />
      </section>

      {/* Features Section */}
      <section id="features" className="bg-gray-50">
        <Features />
      </section>

      {/* Process Section */}
      <section id="process" className="bg-white">
        <Process />
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="bg-white">
        <Pricing />
      </section>

      {/* FAQ Section */}
      <section id="faq" className="bg-white">
        <FAQ />
      </section>

      {/* Bottom CTA Section */}
      <section id="cta" className="bg-gray-900">
        <Bottom />
      </section>
      
    </main>
  );
}
