import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { MailerSend, EmailParams, Sender, Recipient } from 'mailersend';
import multer from 'multer';

dotenv.config();

// Helper function to construct URLs properly
const constructUrl = (path) => {
    const baseUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${cleanBaseUrl}${cleanPath}`;
};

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

// @desc Register new user 
// @route POST /users/register
export const registerUser = async (req, res) => {
    try {
        const {firstName, lastName, birthDate, sex, email, password } = req.body;

        // Check if the user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'This email is already registered. Please use a different email or try logging in.' });
        }

        const getRandomColor = () => {
            const colors = [
              '#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5',
              '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50',
              '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800',
              '#ff5722', '#795548', '#9e9e9e', '#607d8b',
            ];
            const randomIndex = Math.floor(Math.random() * colors.length);
            return colors[randomIndex];
        };

        // Generate email verification token
        const verificationToken = crypto.randomBytes(32).toString('hex');
        
        // Create a New User with verification token
        const newUser = new User({ 
            firstName, 
            lastName, 
            birthDate, 
            sex, 
            email, 
            password,
            emailVerificationToken: verificationToken,
            emailVerificationExpires: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
            avatarColor: getRandomColor(),
        });
        await newUser.save();

        // Send verification email
        const verificationUrl = constructUrl(`/verify-email/${verificationToken}`);
        
        const sentFrom = new Sender(process.env.EMAIL_FROM);
        const recipients = [new Recipient(email)];
        
        const emailParams = new EmailParams()
            .setFrom(sentFrom)
            .setTo(recipients)
            .setSubject('Verify Your Email Address')
            .setText(`Please verify your email address by clicking the link below. This link expires in 24 hours.`)
            .setHtml(`
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333; text-align: center;">Welcome to Orqa!</h2>
                    <p>Thank you for creating an account with us. Please verify your email address by clicking the button below:</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${verificationUrl}" 
                           style="background-color: #9f76ff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block;">
                            Verify Email Address
                        </a>
                    </div>
                    <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
                    <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
                    <p style="color: #666; font-size: 14px;"><strong>This link expires in 24 hours.</strong></p>
                    <p style="color: #666; font-size: 14px;">If you didn't create an account, please ignore this email.</p>
                </div>
            `);

        await mailerSend.email.send(emailParams);

        res.json({ 
            success: true, 
            message: 'Registration successful! Please check your email to verify your account before logging in.' 
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
    }
};

// @desc Login User
// @route POST /users/login 
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user exists 
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, message: 'The email or password you entered is incorrect. Please check your credentials and try again.' });
        }

        // Compare Passwords
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'The password you entered is incorrect. Please try again.' });
        }

        // Check if email is verified
        if (!user.isEmailVerified) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please verify your email before logging in. Check your email for the verification link.' 
            });
        }

        // Generate JWT Token
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        // In your login controller
        res.json({ 
            success: true,
            token,
            user: formatUserData(user)
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
    }
}

// MailerSend API KEY
const mailerSend = new MailerSend({ apiKey: process.env.MAILERSEND_API_KEY });

// @desc Forgot Password - Send Reset Email
// @route POST /users/forgot-password
export const forgotPassword = async (req, res) => {
    const { email } = req.body;

    try {

        // Check if the User Exists in the database
        const user = await User.findOne({ email });

        // No user found
        if (!user) {
            return res.status(404).json({ success: false, message: 'We couldn\'t find an account with this email address.' });
        }

        // Generate a reset token
        const resetToken = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {expiresIn: '15m' });

        // Send password reset email
        const resetUrl = constructUrl(`/reset-password/${resetToken}`);
        
        const sentFrom = new Sender(process.env.EMAIL_FROM);
        const recipients = [new Recipient(email)];
        
        const emailParams = new EmailParams()
            .setFrom(sentFrom)
            .setTo(recipients)
            .setSubject('Password Reset Request')
            .setText(`You requested a password reset. Click the link below to reset your password. This link expires in 15 minutes.`)
            .setHtml(`<p>You requested a password reset. Click the link below to reset your password:</p>
                   <a href="${resetUrl}" target="_blank">${resetUrl}</a>
                   <p><strong>This link expires in 15 minutes.</strong></p>`);

        // Send the email for the reset link
        await mailerSend.email.send(emailParams);

        // Successful send
        res.json({ success: true, message: 'Password reset email sent!' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to send password reset email. Please try again later.' });
    }
};

// @desc Reset Password
// @route POST /users/reset-password
export const resetPassword = async (req, res) => {
    const { token, newPassword } = req.body;

    try {
        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(400).json({ success: false, message: 'The reset link is invalid or has expired. Please request a new password reset.' });
        }

        // Do not encrypt because it is already being encrypted in the User model
        user.password = newPassword;
        await user.save();

        res.json({ success: true, message: 'Password reset successful!' });
    } catch (error) {
        res.status(400).json({ success: false, message: 'The reset link is invalid or has expired. Please request a new password reset.' });
    }
};

// @desc Verify Email
// @route GET /users/verify-email/:token
export const verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;

        // Find user with this verification token
        const user = await User.findOne({
            emailVerificationToken: token,
            emailVerificationExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ 
                success: false, 
                message: 'The verification link is invalid or has expired. Please request a new verification email.' 
            });
        }

        // Mark email as verified and clear verification fields
        user.isEmailVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpires = undefined;
        await user.save();

        res.json({ 
            success: true, 
            message: 'Email verified successfully! You can now log in.' 
        });
    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
    }
};

// @desc Resend Email Verification
// @route POST /users/resend-verification
export const resendVerification = async (req, res) => {
    try {
        const { email } = req.body;

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ 
                success: false, 
                message: 'We couldn\'t find an account with this email address.' 
            });
        }

        // Check if email is already verified
        if (user.isEmailVerified) {
            return res.status(400).json({ 
                success: false, 
                message: 'This email address is already verified. You can now log in to your account.' 
            });
        }

        // Generate new verification token
        const verificationToken = crypto.randomBytes(32).toString('hex');
        
        // Update user with new verification token
        user.emailVerificationToken = verificationToken;
        user.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
        await user.save();

        // Send verification email
        const verificationUrl = constructUrl(`/verify-email/${verificationToken}`);
        
        const sentFrom = new Sender(process.env.EMAIL_FROM);
        const recipients = [new Recipient(email)];
        
        const emailParams = new EmailParams()
            .setFrom(sentFrom)
            .setTo(recipients)
            .setSubject('Verify Your Email Address')
            .setText(`Please verify your email address by clicking the link below. This link expires in 24 hours.`)
            .setHtml(`
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333; text-align: center;">Verify Your Email Address</h2>
                    <p>Please verify your email address by clicking the button below:</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${verificationUrl}" 
                           style="background-color: #9f76ff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block;">
                            Verify Email Address
                        </a>
                    </div>
                    <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
                    <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
                    <p style="color: #666; font-size: 14px;"><strong>This link expires in 24 hours.</strong></p>
                </div>
            `);

        await mailerSend.email.send(emailParams);

        res.json({ 
            success: true, 
            message: 'Verification email resent successfully! Please check your email.' 
        });
    } catch (error) {
        console.error('Resend verification error:', error);
        res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
    }
};

export const updateUser = async (req, res) => {
    try {
        const { firstName, lastName, email, birthDate, sex } = req.body;
        const userId = req.user._id;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ success: false, message: 'We couldn\'t find an account with this email address.' });
        }

        user.firstName = firstName || user.firstName;
        user.lastName = lastName || user.lastName;
        user.email = email || user.email;
        user.birthDate = birthDate || user.birthDate;
        user.sex = sex || user.sex;

        await user.save();

        res.json({
            success: true,
            message: 'Profile updated successfully',
            user: formatUserData(user)
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
    }
};

export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user._id;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ success: false, message: 'We couldn\'t find an account with this email address.' });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);

        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'The current password you entered is incorrect. Please try again.' });
        }

        user.password = newPassword;
        await user.save();

        res.json({ success: true, message: 'Password changed successfully' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const userId = req.user._id;

        await User.findByIdAndDelete(userId);

        res.json({ success: true, message: 'Account deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
    }
};

const storage = multer.memoryStorage();
export const upload = multer({ storage });

export const uploadProfilePicture = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Please select a file to upload.' });
        }

        // Validate file type
        if (!req.file.mimetype.startsWith('image/')) {
            return res.status(400).json({ success: false, message: 'Please upload a valid image file.' });
        }

        // Validate file size (5MB limit)
        if (req.file.size > 5 * 1024 * 1024) {
            return res.status(400).json({ success: false, message: 'Image size cannot exceed 5MB.' });
        }

        const userId = req.user._id;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ success: false, message: 'We couldn\'t find an account with this email address.' });
        }

        // Convert image to base64 data URI (similar to graph images)
        const base64Data = Buffer.from(req.file.buffer).toString('base64');
        const dataURI = `data:${req.file.mimetype};base64,${base64Data}`;

        // Store base64 data directly in MongoDB
        user.profilePictureBase64 = dataURI;
        await user.save();

        res.json({
            success: true,
            message: 'Profile picture uploaded successfully',
            profilePictureUrl: dataURI, // Return base64 data for immediate use
        });
    } catch (error) {
        console.error('Upload profile picture error:', error);
        res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
    }
};