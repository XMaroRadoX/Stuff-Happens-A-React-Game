import db from '../db/index.js';

/**
 * Game-related database operations
 */

/**
 * Start a new game for a user
 * @param {number|null} userId - The user's ID, null for demo games
 * @param {boolean} isDemo - Whether this is a demo game
 * @returns {Promise<Object>} The new game object
 */
export const createGame = (userId, isDemo = false) => {
    return new Promise((resolve, reject) => {
        db.run(
            'INSERT INTO games (userId, startedAt, state, isDemo) VALUES (?, datetime("now"), "waiting-for-round", ?)',
            [userId, isDemo ? 1 : 0],
            function (err) {
                if (err) return reject(err);
                resolve({ gameId: this.lastID });
            }
        );
    });
};

/**
 * Check if user has an active game
 * @param {number|null} userId - The user's ID, null for demo games
 * @returns {Promise<Object|null>} The active game or null
 */
export const getActiveGame = (userId) => {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT g.*, 
                   COUNT(CASE WHEN gc.status IN ('timeout', 'incorrect') THEN 1 END) as misses,
                   COUNT(CASE WHEN gc.status IN ('initial', 'correct') THEN 1 END) as collected
            FROM games g
            LEFT JOIN game_cards gc ON g.id = gc.gameId
            WHERE g.userId ${userId ? '= ?' : 'IS NULL'} AND g.finishedAt IS NULL
            GROUP BY g.id`;

        db.get(query, userId ? [userId] : [], (err, game) => {
            if (err) reject(err);
            else resolve(game);
        });
    });
};

/**
 * Get cards for a specific game
 * @param {number} gameId - The game's ID
 * @returns {Promise<Array>} Array of card objects
 */
export const getGameCards = (gameId) => {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT c.id, c.name, c.image, c.badLuckIndex, 
                   (gc.status IN ('initial', 'correct')) as won,
                   gc.round, gc.status
            FROM cards c
            JOIN game_cards gc ON c.id = gc.cardId
            WHERE gc.gameId = ?
            ORDER BY c.badLuckIndex ASC`;

        db.all(query, [gameId], (err, cards) => {
            if (err) reject(err);
            else resolve(cards);
        });
    });
};

/**
 * Draw a new card for the current round
 * @param {number} gameId - The game's ID
 * @returns {Promise<Object>} The drawn card
 */
export const drawNewCard = (gameId) => {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT c.* FROM cards c
            WHERE c.id NOT IN (
                SELECT cardId FROM game_cards WHERE gameId = ?
            )
            ORDER BY RANDOM()
            LIMIT 1`;

        db.get(query, [gameId], (err, card) => {
            if (err) reject(err);
            else resolve(card);
        });
    });
};

/**
 * Set the current round card for a game
 * @param {number} gameId - The game's ID
 * @param {number} cardId - The card's ID
 * @returns {Promise<void>}
 */
export const setCurrentRoundCard = (gameId, cardId) => {
    return new Promise((resolve, reject) => {
        db.run(
            'UPDATE games SET currentCardId = ? WHERE id = ?',
            [cardId, gameId],
            (err) => {
                if (err) reject(err);
                else resolve();
            }
        );
    });
};

/**
 * Get the current round card (the card that was drawn for the current round)
 * @param {number} gameId - The game's ID
 * @returns {Promise<Object>} The current round card
 */
export const getCurrentRoundCard = (gameId) => {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT c.* FROM cards c
            JOIN games g ON g.currentCardId = c.id
            WHERE g.id = ?`;

        db.get(query, [gameId], (err, card) => {
            if (err) reject(err);
            else resolve(card);
        });
    });
};

/**
 * Clear the current round card for a game
 * @param {number} gameId - The game's ID
 * @returns {Promise<void>}
 */
export const clearCurrentRoundCard = (gameId) => {
    return new Promise((resolve, reject) => {
        db.run(
            'UPDATE games SET currentCardId = NULL WHERE id = ?',
            [gameId],
            (err) => {
                if (err) reject(err);
                else resolve();
            }
        );
    });
};

/**
 * Record a guess for the current round
 * @param {number} gameId - The game's ID
 * @param {number} cardId - The card's ID
 * @param {boolean} won - Whether the guess was correct
 * @param {number} round - The current round number
 * @param {string} [explicitStatus] - Optional explicit status to override automatic determination
 * @returns {Promise<void>}
 */
export const recordGuess = (gameId, cardId, won, round, explicitStatus = null) => {
    return new Promise((resolve, reject) => {
        const status = explicitStatus || (round === 0 ? 'initial' : won ? 'correct' : 'incorrect');
        db.run(
            'INSERT INTO game_cards (gameId, cardId, status, round) VALUES (?, ?, ?, ?)',
            [gameId, cardId, status, round],
            (err) => {
                if (err) reject(err);
                else resolve();
            }
        );
    });
};

/**
 * End a game
 * @param {number} gameId - The game's ID
 * @param {string} outcome - The game outcome ('win' or 'loss' or 'abandoned')
 * @returns {Promise<void>}
 */
export const endGame = (gameId, outcome) => {
    return new Promise((resolve, reject) => {
        db.run(
            'UPDATE games SET finishedAt = datetime("now"), outcome = ?, state = "finished" WHERE id = ?',
            [outcome, gameId],
            (err) => {
                if (err) reject(err);
                else resolve();
            }
        );
    });
};

/**
 * Update game state and round
 * @param {number} gameId - The game's ID
 * @param {string} state - The new game state
 * @param {number} round - The current round number
 * @returns {Promise<void>}
 */
export const updateGameState = (gameId, state, round) => {
    return new Promise((resolve, reject) => {
        db.run(
            'UPDATE games SET state = ?, currentRound = ? WHERE id = ?',
            [state, round, gameId],
            (err) => {
                if (err) reject(err);
                else resolve();
            }
        );
    });
};

/**
 * Get game history for a user
 * @param {number} userId - The user's ID
 * @returns {Promise<Array>} Array of completed games
 */
export const getGameHistory = (userId) => {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT g.id, g.startedAt as created_at, g.finishedAt, g.outcome as status,
                   COUNT(CASE WHEN gc.status IN ('initial', 'correct') THEN 1 END) as score,
                   COUNT(CASE WHEN gc.status IN ('timeout', 'incorrect') THEN 1 END) as misses,
                   MAX(gc.round) as total_rounds,
                   GROUP_CONCAT(CASE WHEN gc.status IN ('initial', 'correct') THEN c.name END) as cardNames,
                   json_group_array(json_object(
                       'id', c.id,
                       'name', c.name,
                       'description', c.name,
                       'image', c.image,
                       'misery_index', c.badLuckIndex,
                       'won', (gc.status IN ('initial', 'correct')),
                       'round', gc.round,
                       'status', gc.status
                   )) as preview_cards
            FROM games g
            LEFT JOIN game_cards gc ON g.id = gc.gameId
            LEFT JOIN cards c ON gc.cardId = c.id
            WHERE g.userId = ? AND g.finishedAt IS NOT NULL
            GROUP BY g.id
            ORDER BY g.startedAt DESC`;

        db.all(query, [userId], (err, games) => {
            if (err) reject(err);
            else {
                // Parse the JSON cards for each game
                games.forEach(game => {
                    if (game.preview_cards) {
                        game.preview_cards = JSON.parse(game.preview_cards);
                        // Filter out null cards (games with no cards)
                        game.preview_cards = game.preview_cards.filter(card => card.id !== null);
                    }
                });
                resolve(games);
            }
        });
    });
};

/**
 * Get detailed info for a specific game
 * @param {number} gameId - The game's ID
 * @param {number} userId - The user's ID (for authorization)
 * @returns {Promise<Object>} The game details
 */
export const getGameDetails = (gameId, userId) => {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT g.id, 
                   g.startedAt as created_at, 
                   g.finishedAt, 
                   g.outcome as status,
                   COUNT(CASE WHEN gc.status IN ('initial', 'correct') THEN 1 END) as score,
                   COUNT(CASE WHEN gc.status IN ('timeout', 'incorrect') THEN 1 END) as misses,
                   MAX(gc.round) as total_rounds,
                   g.isDemo,
                   g.state,
                   json_group_array(json_object(
                       'id', c.id,
                       'name', c.name,
                       'description', c.name,
                       'image', c.image,
                       'misery_index', c.badLuckIndex,
                       'won', (gc.status IN ('initial', 'correct')),
                       'round', gc.round,
                       'status', gc.status
                   )) as cards
            FROM games g
            LEFT JOIN game_cards gc ON g.id = gc.gameId
            LEFT JOIN cards c ON gc.cardId = c.id
            WHERE g.id = ? AND g.userId = ?
            GROUP BY g.id`;

        db.get(query, [gameId, userId], (err, game) => {
            if (err) reject(err);
            else {
                if (game && game.cards) {
                    game.cards = JSON.parse(game.cards);
                    // Filter out null cards (games with no cards)
                    game.cards = game.cards.filter(card => card.id !== null);
                }
                resolve(game);
            }
        });
    });
};
