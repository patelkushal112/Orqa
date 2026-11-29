import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { usersDB } from '../config/database.js';

const UserSchema = new mongoose.Schema(
    {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        birthDate: { type: Date, required: function() { return this.authProvider === 'local' || this.authProvider === 'both'; } },
        sex: { type: String, required: function() { return this.authProvider === 'local' || this.authProvider === 'both'; } },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: function() { return this.authProvider === 'local'; } },
        googleId: { type: String, unique: true, sparse: true },
        authProvider: { 
            type: String, 
            enum: ['local', 'google', 'both'], 
            default: 'local' 
        },
        isEmailVerified: {
            type: Boolean,
            default: false,
        },
        emailVerificationToken: String,
        emailVerificationExpires: Date,
        // Base64 profile picture data (data:image/type;base64,...)
        profilePictureBase64: {
            type: String,
            default: '',
        },
        avatarColor: {
            type: String,
        },
        sharedQuizzes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' }],
        
        // Subscription Management Fields
        subscriptionPlan: {
            type: String,
            enum: ['free', 'premium', 'enterprise'],
            default: 'free'
        },
        subscriptionStatus: {
            type: String,
            enum: ['active', 'cancelled', 'expired', 'trialing'],
            default: 'active'
        },
        subscriptionStartDate: {
            type: Date,
            default: Date.now
        },
        subscriptionEndDate: Date,
        stripeCustomerId: String,
        stripeSubscriptionId: String,
        
        // Usage Tracking Fields
        usageTracking: {
            chatRequestsThisMonth: { type: Number, default: 0 },
            coursesCreated: { type: Number, default: 0 },
            fileUploadsThisMonth: { type: Number, default: 0 },
            curriculumUploadsThisMonth: { type: Number, default: 0 }
        },
        lastUsageReset: {
            type: Date,
            default: Date.now
        },
        
        // Onboarding Information
        onboardingCompleted: {
            type: Boolean,
            default: false
        },
        institution: {
            name: { type: String },
            type: { 
                type: String,
                enum: ['university', 'high_school', 'middle_school', 'elementary_school', 'other'],
            },
            role: {
                type: String,
                enum: ['professor', 'teacher', 'teaching_assistant', 'other']
            }
        },
        coursesTaught: [{
            name: { type: String },
            subject: { type: String },
            level: { type: String },
            description: { type: String }
        }],
        teachingPreferences: {
            preferredTeachingStyle: { type: String },
            challengeAreas: [{ type: String }],
            toolsUsed: [{ type: String }]
        }
    },
    { 
        collection: 'Users',
        timestamps: true // Adds createdAt and updatedAt automatically
    }
);

// Hash Password before saving
UserSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

// Compare password method
UserSchema.methods.comparePassword = async function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

export default usersDB.model('User', UserSchema);