import cardService from '../services/cardService.js';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the directory name using ES modules approach
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, '../public');

/**
 * Get 3 random cards for demo game
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
export const getDemoCards = async (req, res) => {
    try {
        const cards = await cardService.getDemoCards();
        res.json(cards);
    } catch (err) {
        console.error('Error getting demo cards:', err);
        res.status(500).json({ error: 'Could not fetch demo cards' });
    }
};

/**
 * Get a specific card by ID
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
export const getCardById = async (req, res) => {
    try {
        const cardId = parseInt(req.params.id);
        const card = await cardService.getCardById(cardId);
        res.json(card);
    } catch (err) {
        console.error('Error getting card by ID:', err);
        if (err.message.includes('Invalid card ID')) {
            return res.status(400).json({ error: err.message });
        }
        if (err.message.includes('Card not found')) {
            return res.status(404).json({ error: err.message });
        }
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Serve the image file for a specific card
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
export const getCardImage = async (req, res) => {
    try {
        const cardId = parseInt(req.params.id);
        const card = await cardService.getCardById(cardId);

        if (!card || !card.image) {
            return res.status(404).send('Image not found');
        }

        // Construct the path to the image file
        const imagePath = path.join(publicDir, card.image);

        // Send the file as response
        res.sendFile(imagePath, (err) => {
            if (err) {
                console.error('Error sending image file:', err);
                res.status(404).send('Image file not found');
            }
        });
    } catch (err) {
        console.error('Error serving card image:', err);
        if (err.message.includes('Invalid card ID')) {
            return res.status(400).json({ error: err.message });
        }
        if (err.message.includes('Card not found')) {
            return res.status(404).json({ error: err.message });
        }
        res.status(500).send('Error processing image request');
    }
};
