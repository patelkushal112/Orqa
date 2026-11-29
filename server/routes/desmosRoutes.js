// routes/desmosRoutes.js
import express from 'express';
import { getDesmosApiKey } from '../controllers/desmosController.js'; // Use ES module syntax

const router = express.Router();

// Define a route to get the Desmos API key
router.get('/desmos-api-key', getDesmosApiKey);

export default router;