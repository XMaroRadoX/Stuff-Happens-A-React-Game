import * as cardModel from '../models/cardModel.js';

/**
 * Service layer for card-related operations
 */
class CardService {
    /**
     * Get 3 random cards for demo game
     * @returns {Promise<Array>} Array of 3 card objects
     */
    async getDemoCards() {
        try {
            return await cardModel.getDemoCards();
        } catch (error) {
            throw new Error('Failed to get demo cards: ' + error.message);
        }
    }

    /**
     * Get a specific card by ID
     * @param {number} id - The card's unique identifier
     * @returns {Promise<Object>} A card object
     * @throws {Error} If card not found or invalid ID
     */
    async getCardById(id) {
        if (!Number.isInteger(Number(id)) || id < 1) {
            throw new Error('Invalid card ID');
        }

        const card = await cardModel.getCardById(id);
        if (!card) {
            throw new Error('Card not found');
        }

        return card;
    }
}

// Export a singleton instance
export default new CardService();
