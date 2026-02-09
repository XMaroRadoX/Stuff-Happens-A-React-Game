import gameService from '../services/gameService.js';

/**
 * Start a new game
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object 
 */
export const startGame = async (req, res) => {
    try {
        const isDemo = !req.isAuthenticated();
        const userId = req.isAuthenticated() ? req.user.id : null;
        const game = await gameService.startNewGame(userId, isDemo);
        res.json(game);
    } catch (err) {
        if (err.message === 'Active game already exists') {
            res.status(400).json({ error: err.message });
        } else {
            console.error('Error starting game:', err);
            res.status(500).json({ error: 'Could not start new game' });
        }
    }
};

/**
 * Get current game state
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
export const getCurrentGame = async (req, res) => {
    try {
        const userId = req.isAuthenticated() ? req.user.id : null;
        const game = await gameService.getCurrentGame(userId);
        res.json(game);
    } catch (err) {
        if (err.message === 'No active game found') {
            res.status(404).json({ error: err.message });
        } else {
            console.error('Error getting current game:', err);
            res.status(500).json({ error: 'Could not fetch game state' });
        }
    }
};

/**
 * Start a new round
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
export const startNewRound = async (req, res) => {
    try {
        const userId = req.isAuthenticated() ? req.user.id : null;
        const roundInfo = await gameService.startNewRound(userId);
        res.json(roundInfo);
    } catch (err) {
        if (err.message === 'No active game found') {
            res.status(404).json({ error: err.message });
        } else if (err.message === 'Cannot start new round in current state') {
            res.status(400).json({ error: err.message });
        } else {
            console.error('Error starting new round:', err);
            res.status(500).json({ error: 'Could not start new round' });
        }
    }
};

/**
 * Submit a guess
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
export const submitGuess = async (req, res) => {
    try {
        const { position } = req.body;
        if (typeof position !== 'number') {
            return res.status(400).json({ error: 'Invalid position' });
        }

        const userId = req.isAuthenticated() ? req.user.id : null;
        const result = await gameService.submitGuess(userId, position);
        res.json(result);
    } catch (err) {
        if (err.message === 'No active card to guess') {
            res.status(400).json({ error: err.message });
        } else {
            console.error('Error submitting guess:', err);
            res.status(500).json({ error: 'Could not process guess' });
        }
    }
};

/**
 * Confirm ready for next round
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
export const confirmReady = async (req, res) => {
    try {
        res.json({ status: 'ready' });
    } catch (err) {
        console.error('Error confirming ready:', err);
        res.status(500).json({ error: 'Could not confirm ready state' });
    }
};

/**
 * End current game
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
export const endGame = async (req, res) => {
    try {
        const userId = req.isAuthenticated() ? req.user.id : null;
        const result = await gameService.endGame(userId);
        res.json(result);
    } catch (err) {
        if (err.message === 'No active game found') {
            // Return 200 with a message instead of 404, since this is a normal scenario
            res.json({ status: 'no_active_game', message: 'No active game to end' });
        } else {
            console.error('Error ending game:', err);
            res.status(500).json({ error: 'Could not end game' });
        }
    }
};

/**
 * Handle round timeout
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
export const handleTimeout = async (req, res) => {
    try {
        const userId = req.isAuthenticated() ? req.user.id : null;
        const result = await gameService.handleTimeout(userId);
        res.json(result);
    } catch (err) {
        if (err.message === 'No active game found') {
            res.status(404).json({ error: err.message });
        } else if (err.message === 'Game is not in a state that can timeout') {
            res.status(400).json({ error: err.message });
        } else {
            console.error('Error handling timeout:', err);
            res.status(500).json({ error: 'Could not handle timeout' });
        }
    }
};

/**
 * Get game history
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
export const getHistory = async (req, res) => {
    try {
        const history = await gameService.getHistory(req.user.id);
        res.json(history);
    } catch (err) {
        console.error('Error getting game history:', err);
        res.status(500).json({ error: 'Could not fetch game history' });
    }
};

/**
 * Get game details
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
export const getGameDetails = async (req, res) => {
    try {
        const game = await gameService.getGameDetails(req.params.id, req.user.id);
        res.json(game);
    } catch (err) {
        if (err.message === 'Game not found') {
            res.status(404).json({ error: err.message });
        } else {
            console.error('Error getting game details:', err);
            res.status(500).json({ error: 'Could not fetch game details' });
        }
    }
};
