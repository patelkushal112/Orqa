// controllers/authController.js
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Helper function to format user data with proper profile picture handling
const formatUserData = (user) => {
    return {
        _id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        birthDate: user.birthDate,
        sex: user.sex,
        profilePictureUrl: user.profilePictureBase64, // Use base64 data URI
        avatarColor: user.avatarColor,
    };
};

export const getMe = async (req, res) => {
    try {
      // Directly use the user object attached by the protect middleware
      const user = req.user;
      res.json({
        ...formatUserData(user),
        institution: user.institution,
        coursesTaught: user.coursesTaught,
        teachingPreferences: user.teachingPreferences,
        onboardingCompleted: user.onboardingCompleted
      });
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
};

// Google OAuth Authentication
export const googleAuth = async (req, res) => {
    try {
        const { token, birthday, gender } = req.body;

        if (!token) {
            return res.status(400).json({ 
                success: false, 
                message: 'Google token is required' 
            });
        }

        // Verify the Google ID token
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        const { sub: googleId, email, given_name, family_name, picture, birthday: googleBirthday, gender: googleGender } = payload;
        
        console.log('Google OAuth payload:', {
            googleId, email, given_name, family_name, picture, googleBirthday, googleGender
        });

        if (!email) {
            return res.status(400).json({ 
                success: false, 
                message: 'Email not provided by Google' 
            });
        }

        // Check if user exists by email or Google ID
        let user = await User.findOne({ 
            $or: [{ email }, { googleId }] 
        });

        if (user) {
            // Handle existing user scenarios
            if (user.googleId && user.googleId === googleId) {
                // User exists and Google ID matches - normal Google sign-in
                console.log('Existing Google user signing in');
            } else if (user.googleId && user.googleId !== googleId) {
                // User has different Google ID - this shouldn't happen normally
                return res.status(400).json({ 
                    success: false, 
                    message: 'This email is already associated with a different Google account' 
                });
            } else if (!user.googleId && user.authProvider === 'local') {
                // User exists with email/password but no Google ID - link accounts
                user.googleId = googleId;
                user.authProvider = 'both'; // User can now use both methods
                user.isEmailVerified = true; // Google emails are pre-verified
                user.profilePictureUrl = picture || user.profilePictureUrl;
                await user.save();
                console.log('Linked Google account to existing email/password user');
            }
        } else {
            // Create new user
            user = await User.create({
                googleId,
                email,
                firstName: given_name || 'User',
                lastName: family_name || '',
                profilePictureUrl: picture || '',
                authProvider: 'google',
                isEmailVerified: true,
                // Use provided birthday/gender or Google data if available, otherwise set defaults
                birthDate: birthday ? new Date(birthday) : (googleBirthday ? new Date(googleBirthday) : new Date('1990-01-01')),
                sex: gender || googleGender || 'other'
            });
        }

        // Generate JWT token
        const jwtToken = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true,
            token: jwtToken,
            user: {
                _id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                birthDate: user.birthDate,
                sex: user.sex,
                profilePictureUrl: user.profilePictureUrl,
                avatarColor: user.avatarColor,
                onboardingCompleted: user.onboardingCompleted || false,
                institution: user.institution,
                coursesTaught: user.coursesTaught,
                teachingPreferences: user.teachingPreferences
            }
        });

    } catch (error) {
        console.error('Google auth error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Google authentication failed' 
        });
    }
};

export const register = async (req, res) => {
    try {
        const { firstName, lastName, email, password, birthDate, sex } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Create new user
        const user = await User.create({
            firstName,
            lastName,
            email,
            password,
            birthDate,
            sex,
            authProvider: 'local'
        });

        // Generate JWT token
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({
            message: 'Registration successful',
            token,
            user: {
                ...formatUserData(user),
                onboardingCompleted: user.onboardingCompleted || false,
                institution: user.institution,
                coursesTaught: user.coursesTaught,
                teachingPreferences: user.teachingPreferences
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Registration failed' });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            message: 'Login successful',
            token,
            user: {
                ...formatUserData(user),
                onboardingCompleted: user.onboardingCompleted || false,
                institution: user.institution,
                coursesTaught: user.coursesTaught,
                teachingPreferences: user.teachingPreferences
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Login failed' });
    }
};

export const verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;

        // Find user by verification token
        const user = await User.findOne({
            emailVerificationToken: token,
            emailVerificationExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired verification token' });
        }

        // Update user
        user.isEmailVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpires = undefined;
        await user.save();

        res.json({ message: 'Email verified successfully' });
    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({ message: 'Email verification failed' });
    }
};

export const resendVerificationEmail = async (req, res) => {
    try {
        const { email } = req.body;

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.isEmailVerified) {
            return res.status(400).json({ message: 'Email already verified' });
        }

        // Generate new verification token
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '24h' });
        user.emailVerificationToken = token;
        user.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
        await user.save();

        // TODO: Send verification email

        res.json({ message: 'Verification email sent' });
    } catch (error) {
        console.error('Resend verification error:', error);
        res.status(500).json({ message: 'Failed to resend verification email' });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Generate reset token
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        // TODO: Send password reset email

        res.json({ message: 'Password reset email sent' });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ message: 'Failed to process password reset request' });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update password
        user.password = password;
        await user.save();

        res.json({ message: 'Password reset successful' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ message: 'Failed to reset password' });
    }
};

export const googleSignIn = async (req, res) => {
    try {
        const { token } = req.body;

        // Verify Google token
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const { sub: googleId, email, name, picture } = ticket.getPayload();

        // Find or create user
        let user = await User.findOne({ email });
        if (!user) {
            user = await User.create({
                email,
                firstName: name.split(' ')[0],
                lastName: name.split(' ')[1] || '',
                googleId,
                profilePictureUrl: picture,
                isEmailVerified: true,
                authProvider: 'google'
            });
        }

        // Generate JWT token
        const jwtToken = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.json({
            message: 'Google sign-in successful',
            token: jwtToken,
            user: formatUserData(user)
        });
    } catch (error) {
        console.error('Google sign-in error:', error);
        res.status(500).json({ message: 'Google sign-in failed' });
    }
};

export const saveOnboarding = async (req, res) => {
    try {
        const userId = req.user._id;
        const { institution, coursesTaught, teachingPreferences, onboardingCompleted } = req.body;

        // Validate required fields
        if (!institution || !institution.name || !institution.type || !institution.role) {
            return res.status(400).json({ message: 'Institution information is required' });
        }

        if (!coursesTaught || !Array.isArray(coursesTaught) || coursesTaught.length === 0) {
            return res.status(400).json({ message: 'At least one course is required' });
        }

        if (!teachingPreferences || !teachingPreferences.preferredTeachingStyle || 
            !teachingPreferences.challengeAreas || !teachingPreferences.toolsUsed) {
            return res.status(400).json({ message: 'Teaching preferences are required' });
        }

        // Update user with onboarding information
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
                institution,
                coursesTaught,
                teachingPreferences,
                onboardingCompleted
            },
            { new: true }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({
            message: 'Onboarding information saved successfully',
            user: updatedUser
        });
    } catch (error) {
        console.error('Error in saveOnboarding:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};