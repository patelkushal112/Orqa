import express from 'express';
import { 
    register, 
    login, 
    verifyEmail, 
    resendVerificationEmail, 
    forgotPassword, 
    resetPassword,
    googleSignIn,
    saveOnboarding,
    getMe
} from '../controllers/authController.js';
import { authValidations } from '../middleware/validation.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', authValidations.register, register);
router.post('/login', authValidations.login, login);
router.get('/verify-email/:token', verifyEmail);
router.post('/resend-verification', resendVerificationEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.post('/google-signin', googleSignIn);
router.get('/me', protect, getMe);
router.post('/onboarding', protect, saveOnboarding);

export default router;