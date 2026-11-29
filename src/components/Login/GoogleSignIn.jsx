import React, { useEffect, useRef } from 'react';
import axios from 'axios';

const GoogleSignIn = ({ onSuccess, onError }) => {
  const googleButtonRef = useRef(null);

  useEffect(() => {
    // Wait for Google script to load
    const initializeGoogle = () => {
      console.log('Initializing Google Sign-In...');
      console.log('Client ID:', import.meta.env.VITE_GOOGLE_CLIENT_ID);
      console.log('Google object available:', !!window.google);
      
      if (window.google && window.google.accounts) {
        try {
          window.google.accounts.id.initialize({
            client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
            callback: handleCredentialResponse,
            auto_select: false,
            cancel_on_tap_outside: true
          });

          // Render the button
          if (googleButtonRef.current) {
            window.google.accounts.id.renderButton(
              googleButtonRef.current,
              {
                theme: 'outline',
                size: 'large',
                text: 'signin_with',
                shape: 'rectangular',
                width: '100%'
              }
            );
            console.log('Google Sign-In button rendered successfully');
          }
        } catch (error) {
          console.error('Error initializing Google Sign-In:', error);
          onError('Failed to initialize Google Sign-In');
        }
      } else {
        // Retry after a short delay if Google script isn't loaded yet
        setTimeout(initializeGoogle, 100);
      }
    };

    // Start initialization
    initializeGoogle();
  }, []);

  const handleCredentialResponse = async (response) => {
    try {
      // Send the credential to your backend
      const result = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/auth/google`, {
        token: response.credential
      });

      if (result.data.success) {
        onSuccess(result.data.token, result.data.user);
      } else {
        onError(result.data.message || 'Google sign-in failed');
      }
    } catch (error) {
      console.error('Google sign-in error:', error);
      onError(error.response?.data?.message || 'Google sign-in failed. Please try again.');
    }
  };

  return (
    <div className="w-full">
      <div ref={googleButtonRef} className="w-full"></div>
    </div>
  );
};

export default GoogleSignIn;