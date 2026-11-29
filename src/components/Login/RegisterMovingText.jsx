/**
 * RegisterMovingText.js
 *
 * Component for displaying an animated welcome message, typically used on a
 * registration success or thank you page.
 *
 * Functionality:
 * - Displays a sequence of encouraging texts: "Thank you for choosing Orqa"
 * followed by "We are excited to have you on board".
 * - Animates the text with a typing effect.
 * - The animation sequence repeats infinitely.
 * - Text is styled to be centered, responsive, and wrap appropriately within its container.
 * - Utilizes the 'react-type-animation' library for the animation effect.
 *
 *
 * Author: Kushal Patel
 * Created: 2025-06-04
 * Last Updated: 2025-06-04
 */

// Import necessary libraries and components
import React from 'react';
import { TypeAnimation } from 'react-type-animation';

const RegisterMovingText = () => {
  return (
    <TypeAnimation
      sequence={[
        'Thank you for choosing Orqa',
        1000,
        'We are excited to have you on board',
        1000,
      ]}
      wrapper="span"
      speed={50}
      className="text-center block mx-auto" 
      style={{ fontSize: '2em', maxWidth: '80%', whiteSpace: 'normal' }}
      repeat={Infinity}
    />
  );
};

export default RegisterMovingText;