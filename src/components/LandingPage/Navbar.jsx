// src/components/LandingPage/Navbar.jsx

/**
 * @file Navbar.jsx
 * @description Renders the top navigation bar for the landing page.
 * @highlight This component provides a responsive, resizable navigation bar with smooth scrolling to different sections of the page.
 *
 * This component features:
 * - A resizable navbar from Aceternity UI that changes width and appearance on scroll.
 * - Separate layouts for desktop and mobile views.
 * - A clean, modern design with a logo, navigation links, and a "Sign in" button.
 * - State management for the mobile menu (open/closed).
 * - A smooth scrolling function that navigates to different sections on the landing page
 *   or redirects to the homepage if the user is on a different page.
 *
 */

// ----------------------------------------------------------------
// Import Dependencies and Components
// ----------------------------------------------------------------

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { lightLogo } from '../../assets';

// Import custom UI components from Aceternity UI
import {
  Navbar as AceternityNavbar,
  NavBody,
  NavItems,
  MobileNav,
  MobileNavHeader,
  MobileNavMenu,
  MobileNavToggle,
  NavbarLogo,
  NavbarButton,
} from '../ui/resizable-navbar';

// ----------------------------------------------------------------
// Component Definition
// ----------------------------------------------------------------

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // ----------------------------------------------------------------
  // Navigation and Scrolling Logic
  // ----------------------------------------------------------------

  /**
   * Scrolls to a specific section on the landing page with a smooth animation.
   * If the user is not on the landing page, it navigates to the landing page
   * and then scrolls to the specified section.
   * @param {string} sectionId - The ID of the section to scroll to.
   */
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    } else if (location.pathname !== '/') {
      // If on a different page, navigate to home and pass the sectionId in state
      navigate('/', { state: { scrollTo: sectionId } });
    }
    // Close the mobile menu after clicking a link
    setIsMobileMenuOpen(false);
  };

  // ----------------------------------------------------------------
  // Navigation Items
  // ----------------------------------------------------------------

  const navItems = [
    { 
      name: 'Home', 
      onClick: () => scrollToSection('home') 
    },
    { 
      name: 'Features', 
      onClick: () => scrollToSection('features') 
    },
    { 
      name: 'Process', 
      onClick: () => scrollToSection('process') 
    },
    { 
      name: 'Pricing', 
      onClick: () => scrollToSection('pricing') 
    },
    { 
      name: 'FAQs', 
      onClick: () => scrollToSection('faq') 
    }
  ];

  const mobileNavItems = [
    { 
      name: 'Home', 
      onClick: () => scrollToSection('home') 
    },
    { 
      name: 'Features', 
      onClick: () => scrollToSection('features') 
    },
    { 
      name: 'Process', 
      onClick: () => scrollToSection('process') 
    },
    { 
      name: 'Pricing', 
      onClick: () => scrollToSection('pricing') 
    },
    { 
      name: 'FAQs', 
      onClick: () => scrollToSection('faq') 
    }
  ];

  return (
    <AceternityNavbar>
      {/* ------------------------------------------ */}
      {/* Desktop Navigation                         */}
      {/* ------------------------------------------ */}
      <NavBody>
        <NavbarLogo 
          src={lightLogo} 
          alt="Orqa Logo" 
          name=""
          onClick={() => navigate("/")}
        />
        
        <NavItems items={navItems} />
        
        <NavbarButton
          variant="purple"
          onClick={() => navigate("/login")}
          className="px-4 py-2 bg-gray-900 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 transition-colors duration-200 shadow-lg hover:shadow-xl font-sansation"
        >
          Sign in
        </NavbarButton>
      </NavBody>

      {/* ------------------------------------------ */}
      {/* Mobile Navigation                          */}
      {/* ------------------------------------------ */}
      <MobileNav>
        <MobileNavHeader>
          <NavbarLogo 
            src={lightLogo} 
            alt="Orqa Logo" 
            name=""
            onClick={() => navigate("/")}
          />
          
          <MobileNavToggle
            isOpen={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          />
        </MobileNavHeader>

        <MobileNavMenu
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        >
          {mobileNavItems.map((item, idx) => (
            <button
              key={`mobile-link-${idx}`}
              onClick={item.onClick}
              className="w-full text-left px-2 py-3 text-gray-600 hover:text-gray-900 transition-colors font-sansation"
            >
              {item.name}
            </button>
          ))}

          {/* Sign in button for the mobile menu */}
          <div className="w-full pt-4 border-t border-gray-200">
            <button
              onClick={() => {
                navigate("/login");
                setIsMobileMenuOpen(false);
              }}
              className="w-full mt-2 px-4 py-2 bg-gray-900 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 transition-colors duration-200 shadow-lg hover:shadow-xl font-sansation"
            >
              Sign in
            </button>
          </div>
        </MobileNavMenu>
      </MobileNav>
    </AceternityNavbar>
  );
}
