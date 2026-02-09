import express from 'express';
import { getDemoCards, getCardById, getCardImage } from '../controllers/cardController.js';

const router = express.Router();

// Get 3 random cards for demo game (public route)
router.get('/demo', getDemoCards);

// Get specific card by ID 
router.get('/:id', getCardById);

// Serve image file for a specific card
router.get('/:id/image', getCardImage);

export default router;
