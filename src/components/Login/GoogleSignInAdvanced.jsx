import React, { useEffect } from 'react';
import axios from 'axios';

const GoogleSignInAdvanced = ({ onSuccess, onError }) => {
  useEffect(() => {
    // Load Google API script
    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.onload = initializeGoogle;
    document.head.appendChild(script);

    return () => {
      // Cleanup
      const existingScript = document.querySelector('script[src="https://apis.google.com/js/api.js"]');
      if (existingScript) {
        existingScript.remove();
      }
    };
  }, []);

  const initializeGoogle = () => {
    if (window.gapi) {
      window.gapi.load('auth2', () => {
        window.gapi.auth2.init({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        });
      });
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      if (!window.gapi || !window.gapi.auth2) {
        onError('Google API not loaded');
        return;
      }

      const authInstance = window.gapi.auth2.getAuthInstance();
      const user = await authInstance.signIn({
        scope: 'profile email https://www.googleapis.com/auth/user.birthday.read https://www.googleapis.com/auth/user.gender.read'
      });

      const profile = user.getBasicProfile();
      const authResponse = user.getAuthResponse();
      
      // Get additional profile information
      const additionalInfo = await fetch('https://people.googleapis.com/v1/people/me?personFields=birthdays,genders', {
        headers: {
          'Authorization': `Bearer ${authResponse.access_token}`
        }
      });

      let birthday = null;
      let gender = null;

      if (additionalInfo.ok) {
        const peopleData = await additionalInfo.json();
        birthday = peopleData.birthdays?.[0]?.date;
        gender = peopleData.genders?.[0]?.value;
      }

      // Send to your backend
      const result = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/auth/google`, {
        token: authResponse.id_token,
        birthday: birthday ? `${birthday.year}-${String(birthday.month).padStart(2, '0')}-${String(birthday.day).padStart(2, '0')}` : null,
        gender: gender
      });

      if (result.data.success) {
        onSuccess(result.data.token, result.data.user);
      } else {
        onError(result.data.message || 'Google sign-in failed');
      }
    } catch (error) {
      console.error('Google sign-in error:', error);
      onError('Google sign-in failed. Please try again.');
    }
  };

  return (
    <button
      onClick={handleGoogleSignIn}
      className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors duration-200"
    >
      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
      Sign in with Google
    </button>
  );
};

export default GoogleSignInAdvanced;