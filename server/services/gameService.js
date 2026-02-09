import * as gameModel from '../models/gameModel.js';
import * as cardModel from '../models/cardModel.js';

/**
 * Game-related business logic
 */
class GameService {
    /**
     * Start a new game for a user
     * @param {number|null} userId - The user's ID or null for demo games
     * @param {boolean} isDemo - Whether this is a demo game
     * @returns {Promise<Object>} The new game with initial cards
     */
    async startNewGame(userId, isDemo = false) {
        // For authenticated users, check for active games and end them
        if (userId) {
            const activeGame = await gameModel.getActiveGame(userId);
            if (activeGame) {
                // End the existing game before starting a new one
                await gameModel.endGame(activeGame.id, 'abandoned');
                console.log(`Ended existing game ${activeGame.id} before starting new game`);
            }
        }

        const { gameId } = await gameModel.createGame(userId, isDemo);
        const initialCards = await cardModel.getRandomCards(3);

        // Record initial cards
        for (const card of initialCards) {
            await gameModel.recordGuess(gameId, card.id, true, 0);
        }

        return { gameId, initialCards };
    }

    /**
     * Get current game state
     * @param {number|null} userId - The user's ID or null for demo games
     * @returns {Promise<Object>} Current game state
     */
    async getCurrentGame(userId) {
        const game = await gameModel.getActiveGame(userId);
        if (!game) {
            throw new Error('No active game found');
        }

        const cards = await gameModel.getGameCards(game.id);
        const history = cards.filter(c => c.round > 0)
            .map(c => ({
                cardId: c.id,
                name: c.name,
                won: c.status === 'correct',
                round: c.round,
                status: c.status
            }));

        return {
            gameId: game.id,
            cards: cards.filter(c => c.status === 'initial' || c.status === 'correct'),
            round: game.currentRound,
            misses: game.misses,
            state: game.state,
            history,
            isDemo: game.isDemo
        };
    }

    /**
     * Start a new round
     * @param {number|null} userId - The user's ID or null for demo games
     * @returns {Promise<Object>} New card and round info
     */
    async startNewRound(userId) {
        const game = await gameModel.getActiveGame(userId);
        if (!game) {
            throw new Error('No active game found');
        }
        if (game.state !== 'waiting-for-round') {
            throw new Error('Cannot start new round in current state');
        }

        // For demo games, limit to one round
        if (game.isDemo && game.currentRound >= 1) {
            // End the demo game after one round
            await gameModel.endGame(game.id, game.collected > 0 ? 'win' : 'loss');
            throw new Error('Demo game completed');
        }

        const newCard = await gameModel.drawNewCard(game.id);
        if (!newCard) {
            throw new Error('No more cards available');
        }

        // Store the current card in the database
        await gameModel.setCurrentRoundCard(game.id, newCard.id);

        // Update game state to in-round
        await gameModel.updateGameState(game.id, 'in-round', game.currentRound + 1);

        // Don't send the badLuckIndex!
        const { badLuckIndex, ...cardWithoutIndex } = newCard;

        return {
            card: cardWithoutIndex,
            round: game.currentRound + 1,
            timeout: 30
        };
    }

    /**
     * Process a player's guess
     * @param {number|null} userId - The user's ID or null for demo games
     * @param {number} position - The guessed position (0-based)
     * @returns {Promise<Object>} Result of the guess
     */
    async submitGuess(userId, position) {
        const game = await gameModel.getActiveGame(userId);
        if (!game) {
            throw new Error('No active game found');
        }
        if (game.state !== 'in-round') {
            throw new Error('No active card to guess');
        }

        // Get the current cards and the card being guessed on
        const cards = await gameModel.getGameCards(game.id);
        const currentCard = await gameModel.getCurrentRoundCard(game.id);

        if (!currentCard) {
            throw new Error('No current card found for this round');
        }

        // Get only the cards that are in the player's hand (initial or correct)
        const playerCards = cards.filter(c => c.status === 'initial' || c.status === 'correct')
            .sort((a, b) => a.badLuckIndex - b.badLuckIndex);

        // Calculate correct position based on badLuckIndex
        // Find where the current card should be inserted among player cards
        let correctPosition = 0;
        for (let i = 0; i < playerCards.length; i++) {
            if (currentCard.badLuckIndex < playerCards[i].badLuckIndex) {
                correctPosition = i;
                break;
            }
            correctPosition = i + 1;
        }

        const isCorrect = position === correctPosition;

        // Get the current round number from the database (which was incremented by startNewRound)
        const freshGame = await gameModel.getActiveGame(userId);
        const currentRoundNumber = freshGame.currentRound;

        // Record the guess with appropriate status
        const status = isCorrect ? 'correct' : 'incorrect';
        await gameModel.recordGuess(game.id, currentCard.id, isCorrect, currentRoundNumber);

        // Create simple position message for incorrect guesses (used by both demo and regular games)
        const positionMessage = 'Try to guess better the next round.';

        // For demo games, set the game state and end after first round
        if (game.isDemo) {
            // Always end demo game after the first guess (correct or incorrect)
            await gameModel.endGame(game.id, isCorrect ? 'win' : 'loss');

            // For correct guesses in demo games
            if (isCorrect) {
                return {
                    result: 'correct',
                    card: currentCard,
                    cards: [...playerCards, currentCard].sort((a, b) => a.badLuckIndex - b.badLuckIndex),
                    message: 'You won the demo game!',
                    misses: game.misses,
                    round: currentRoundNumber,
                    isGameOver: true,
                    gameState: 'won'
                };
            } else {
                return {
                    result: 'incorrect',
                    message: `${positionMessage} Demo game over.`,
                    misses: game.misses + 1,
                    round: currentRoundNumber,
                    isGameOver: true,
                    gameState: 'lost'
                };
            }
        } else {
            // For regular games, check win/loss conditions
            const newMissCount = isCorrect ? game.misses : game.misses + 1;
            const newCardCount = isCorrect ? game.collected + 1 : game.collected;

            let gameEnded = false;
            let gameOutcome = null;

            // Check for game end conditions
            if (newCardCount >= 6) {
                // Win condition: collected 6 cards
                await gameModel.endGame(game.id, 'win');
                gameEnded = true;
                gameOutcome = 'win';
            } else if (newMissCount >= 3) {
                // Loss condition: 3 misses
                await gameModel.endGame(game.id, 'loss');
                gameEnded = true;
                gameOutcome = 'loss';
            } else {
                // Game continues - set state back to waiting-for-round and clear current card
                // Keep the incremented round number since this round is now complete
                await gameModel.updateGameState(game.id, 'waiting-for-round', currentRoundNumber);
                await gameModel.clearCurrentRoundCard(game.id);
            }

            // Return appropriate response based on guess result and game state
            if (isCorrect) {
                return {
                    result: 'correct',
                    card: currentCard,
                    cards: [...playerCards, currentCard].sort((a, b) => a.badLuckIndex - b.badLuckIndex),
                    message: gameEnded && gameOutcome === 'win' ? 'Congratulations! You won the game by collecting 6 cards!' :
                        'You guessed correctly! The card is now yours.',
                    misses: game.misses,
                    round: currentRoundNumber, // This round is now complete
                    isGameOver: gameEnded,
                    gameState: gameEnded ? 'won' : 'in-progress'
                };
            } else {
                return {
                    result: 'incorrect',
                    message: gameEnded && gameOutcome === 'loss' ? 'Game over! You made 3 incorrect guesses.' : positionMessage,
                    misses: newMissCount,
                    round: currentRoundNumber, // This round is now complete
                    isGameOver: gameEnded,
                    gameState: gameEnded ? 'lost' : 'in-progress'
                };
            }
        }
    }

    /**
     * Handle timeout when timer expires
     * @param {number|null} userId - The user's ID or null for demo games
     * @returns {Promise<Object>} Result of the timeout
     */
    async handleTimeout(userId) {
        const game = await gameModel.getActiveGame(userId);
        if (!game) {
            throw new Error('No active game found');
        }
        if (game.state !== 'in-round') {
            throw new Error('No active card to timeout');
        }

        // Get the current card that timed out
        const currentCard = await gameModel.getCurrentRoundCard(game.id);
        if (!currentCard) {
            throw new Error('No current card found for this round');
        }

        // Get the current round number from the database
        const freshGame = await gameModel.getActiveGame(userId);
        const currentRoundNumber = freshGame.currentRound;

        // Record the timeout with 'timeout' status
        await gameModel.recordGuess(game.id, currentCard.id, false, currentRoundNumber, 'timeout');

        // For demo games, end the game after timeout
        if (game.isDemo) {
            await gameModel.endGame(game.id, 'loss');
            return {
                result: 'timeout',
                message: 'Time\'s up! Demo game over.',
                misses: game.misses + 1,
                round: currentRoundNumber,
                isGameOver: true,
                gameState: 'lost'
            };
        } else {
            // For regular games, check loss condition
            const newMissCount = game.misses + 1;

            let gameEnded = false;
            let gameOutcome = null;

            // Check for game end conditions
            if (newMissCount >= 3) {
                // Loss condition: 3 misses
                await gameModel.endGame(game.id, 'loss');
                gameEnded = true;
                gameOutcome = 'loss';
            } else {
                // Game continues - set state back to waiting-for-round and clear current card
                await gameModel.updateGameState(game.id, 'waiting-for-round', currentRoundNumber);
                await gameModel.clearCurrentRoundCard(game.id);
            }

            return {
                result: 'timeout',
                message: gameEnded && gameOutcome === 'loss' ? 'Game over! You made 3 incorrect guesses.' : 'Time\'s up! Card discarded.',
                misses: newMissCount,
                round: currentRoundNumber,
                isGameOver: gameEnded,
                gameState: gameEnded ? 'lost' : 'in-progress'
            };
        }
    }

    /**
     * End current game
     * @param {number|null} userId - The user's ID or null for demo games
     * @returns {Promise<Object>} Status of the operation
     */
    async endGame(userId) {
        const game = await gameModel.getActiveGame(userId);
        if (!game) {
            // Return consistent response whether it's a demo user or authenticated user
            return { status: 'no_active_game', message: 'No active game to end' };
        }

        await gameModel.endGame(game.id, 'abandoned');
        return { status: 'abandoned' };
    }

    /**
     * Get game history
     * @param {number} userId - The user's ID (cannot be null for history)
     * @returns {Promise<Array>} Array of completed games
     */
    async getHistory(userId) {
        return gameModel.getGameHistory(userId);
    }

    /**
     * Get detailed game info
     * @param {number} gameId - The game's ID
     * @param {number} userId - The user's ID (cannot be null for game details)
     * @returns {Promise<Object>} Detailed game info
     */
    async getGameDetails(gameId, userId) {
        const game = await gameModel.getGameDetails(gameId, userId);
        if (!game) {
            throw new Error('Game not found');
        }
        return game;
    }
}

export default new GameService();
