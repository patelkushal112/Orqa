import express from 'express';
import cors from 'cors';
import './config/database.js';
import pdfRoutes from './routes/pdfRoutes.js';
import wordRoutes from './routes/wordRoutes.js';
import userRoutes from './routes/userRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import authRoutes from './routes/authRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import graphRoutes from './routes/graphRoutes.js';
import desmosRoutes from './routes/desmosRoutes.js';
import sharedQuizzesRoutes from './routes/sharedQuizzesRoutes.js';
import subscriptionRoutes from './routes/subscriptionRoutes.js';
import usageRoutes from './routes/usageRoutes.js';
import dotenv from 'dotenv';

// Load environment variables from .env file at the very beginning
dotenv.config();

const app = express();

const allowedOrigins = [
  'https://www.orqa.ca', // Your production frontend URL
  'http://localhost:5173', // Add your local development frontend URL
  // Add any other origins that need to access your backend
];

const corsOptions = {
  origin: function (origin, callback) {
    // allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE', // Allow common HTTP methods
  credentials: true, // Important: Allows cookies to be sent (if you use session cookies/credentials)
  allowedHeaders: ['Content-Type', 'Authorization'], // Important: Allow the Authorization header for JWTs
};

app.use(cors(corsOptions)); // Apply the configured CORS middleware

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Middleware initialize

// Routes
app.use('/api/generate-pdf', pdfRoutes);
app.use('/api/generate-word', wordRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/graph', graphRoutes);
app.use('/api/desmos', desmosRoutes);
app.use('/api/shared-quizzes', sharedQuizzesRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/usage', usageRoutes);

const URI = process.env.SERVER_URI || 'http://localhost';
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on ${URI}:${PORT}`);
});