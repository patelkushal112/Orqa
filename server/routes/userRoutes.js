import express from 'express';
import { registerUser, loginUser, forgotPassword, resetPassword, verifyEmail, resendVerification, updateUser, changePassword, deleteUser, upload, uploadProfilePicture } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { authValidations } from '../middleware/validation.js';

const router = express.Router();

// Register Route
router.post('/register', authValidations.register, registerUser);

// Login Route
router.post('/login', authValidations.login, loginUser);

// Forgot Password Route
router.post('/forgot-password', authValidations.forgotPassword, forgotPassword);

// Reset Password Route
router.post('/reset-password', authValidations.resetPassword, resetPassword);

// Email Verification Route
router.get('/verify-email/:token', verifyEmail);

// Resend Email Verification Route
router.post('/resend-verification', authValidations.resendVerification, resendVerification);

// Update User Route
router.put('/update', protect, authValidations.updateUser, updateUser);

// Change Password Route
router.put('/change-password', protect, authValidations.changePassword, changePassword);

// Delete User Route
router.delete('/delete', protect, deleteUser);

// Upload Profile Picture Route
router.post('/upload-profile-picture', protect, upload.single('profilePicture'), uploadProfilePicture);

export default router;