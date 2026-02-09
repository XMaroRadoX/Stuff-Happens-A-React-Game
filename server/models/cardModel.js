import db from '../db/index.js';

/**
 * Retrieves 3 random cards for demo games
 * @returns {Promise<Array>} Array of 3 card objects
 */
export const getDemoCards = () => {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT id, name, image, badLuckIndex 
            FROM cards 
            ORDER BY RANDOM() 
            LIMIT 3`;

        db.all(query, [], (err, cards) => {
            if (err) {
                reject(err);
            } else {
                resolve(cards);
            }
        });
    });
};

/**
 * Retrieves a specific card by its ID
 * @param {number} id - The card's unique identifier
 * @returns {Promise<Object>} A card object
 */
export const getCardById = (id) => {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT id, name, image, badLuckIndex 
            FROM cards 
            WHERE id = ?`;

        db.get(query, [id], (err, card) => {
            if (err) {
                reject(err);
            } else {
                resolve(card);
            }
        });
    });
};

/**
 * Retrieves all cards from the database
 * @returns {Promise<Array>} Array of all card objects
 */
export const getAllCards = () => {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT id, name, image, badLuckIndex 
            FROM cards 
            ORDER BY badLuckIndex ASC`;

        db.all(query, [], (err, cards) => {
            if (err) {
                reject(err);
            } else {
                resolve(cards);
            }
        });
    });
};

/**
 * Retrieves random cards from the database
 * @param {number} count - Number of cards to retrieve
 * @returns {Promise<Array>} Array of random card objects
 */
export const getRandomCards = (count = 3) => {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT id, name, image, badLuckIndex 
            FROM cards 
            ORDER BY RANDOM() 
            LIMIT ?`;

        db.all(query, [count], (err, cards) => {
            if (err) {
                reject(err);
            } else {
                resolve(cards);
            }
        });
    });
};


/**
 * Retrieves a random card
 * @returns {Promise<Object>} A random card object
 * @throws {Error} If no cards are available or database error occurs
 */
export const getRandomCard = () => {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT id, name, image, badLuckIndex 
            FROM cards 
            ORDER BY RANDOM() 
            LIMIT 1`;

        db.get(query, [], (err, card) => {
            if (err) {
                reject(err);
            } else if (!card) {
                reject(new Error('No cards available'));
            } else {
                resolve(card);
            }
        });
    });
}
    ;