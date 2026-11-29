// src/components/Utilities/ProtectedRoute.jsx

/**
 * @file ProtectedRoute.jsx
 * @description A higher-order component that protects routes from being accessed by unauthenticated users.
 * @highlight A critical security component that gates access to routes based on the user's authentication status from the `AuthContext`.
 *
 * This component acts as a guard for routes that should only be accessible to logged-in users. Its logic is as follows:
 * 1. It checks the `loading` state from the `AuthContext`. While the authentication status is being verified, it displays a loading spinner.
 * 2. Once the loading is complete, it checks for the presence of a `user` object.
 * 3. If a `user` exists (meaning they are authenticated), it renders the child components passed to it.
 * 4. If no `user` exists, it redirects the user to the `/login` page, preventing access to the protected route.
 *
 * @param {object} props - The properties passed to the component.
 * @param {React.ReactNode} props.children - The component or components that this route protects. These will only be rendered if the user is authenticated.
 * @returns {JSX.Element} The child components, a loading spinner, or a redirect to the login page.
 */

// ----------------------------------------------------------------
// Import Dependencies
// ----------------------------------------------------------------

import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// ================================================================
// ProtectedRoute Component
// ================================================================

const ProtectedRoute = ({ children }) => {
    // ----------------------------------------------------------------
    // Hooks and Context
    // ----------------------------------------------------------------

    // Get the user object and loading state from the authentication context.
    const { user, loading, isLoggedIn } = useAuth();

    // ----------------------------------------------------------------
    // Render Logic
    // ----------------------------------------------------------------
  
    // While the authentication status is being checked, display a loading spinner.
    // This prevents a flicker of the protected content or a premature redirect.
    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
            </div>
        );
    }
  
    // If the user is authenticated (user object exists and isLoggedIn is true), render the children components.
    // Otherwise, redirect the unauthenticated user to the login page.
    // The `replace` prop ensures the login page replaces the current entry in the history stack.
    return (user && isLoggedIn) ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
