import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
    startGame,
    getCurrentGame,
    startNewRound,
    submitGuess,
    confirmReady,
    endGame,
    getHistory,
    getGameDetails,
    handleTimeout
} from '../controllers/gameController.js';

const router = express.Router();

// Routes that don't require authentication 
router.post('/', startGame);
router.get('/current', getCurrentGame);
router.post('/current/round', startNewRound);
router.post('/current/guess', submitGuess);
router.post('/current/timeout', handleTimeout);
router.post('/current/confirm', confirmReady);
router.post('/current/end', endGame);

// Routes that require authentication
router.use('/history', requireAuth);
router.get('/history', getHistory);
router.get('/:id', requireAuth, getGameDetails);

export default router;
