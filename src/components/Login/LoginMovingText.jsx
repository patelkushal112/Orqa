/**
 * LoginMovingText.js
 *
 * Component for displaying an animated text sequence on the login screen.
 *
 * Functionality:
 * - Displays a sequence of texts: "Login" followed by "Welcome to Orqa".
 * - Animates the text with a typing effect.
 * - The animation sequence repeats infinitely.
 * - Utilizes the 'react-type-animation' library for the effect.
 *
 *
 * Author: Kushal Patel
 * Created: 2025-06-04
 * Last Updated: 2025-06-04
 */

// Import necessary libraries and components
import React from 'react';
import { TypeAnimation } from 'react-type-animation';

const LoginMovingText = () => {
  return (
    <TypeAnimation
      sequence={[
        'Login',
        1000, 
        'Welcome to Orqa',
        1000, 
      ]}
      wrapper="span"
      speed={50}
      repeat={Infinity}
      className='font-helvetica text-3xl'
    />
  );
};

export default LoginMovingText;