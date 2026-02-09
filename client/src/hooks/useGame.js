import { useState, useEffect, useCallback } from 'react'
import * as gameAPI from '../api/games'

export const useGame = () => {
    const [gameState, setGameState] = useState(null)
    const [currentCard, setCurrentCard] = useState(null)
    const [userCards, setUserCards] = useState([])
    const [trashCards, setTrashCards] = useState([])
    const [timer, setTimer] = useState(30)
    const [roundResult, setRoundResult] = useState(null)
    const [gameOver, setGameOver] = useState(false)
    const [loading, setLoading] = useState(false)

    const startRound = useCallback(async () => {
        try {
            console.log('Starting new round...')
            const roundData = await gameAPI.startNewRound()
            console.log('Round data received:', roundData)
            if (roundData && roundData.card) {
                console.log('Setting current card:', roundData.card)
                setCurrentCard({
                    ...roundData.card,
                    misery_index: roundData.card.badLuckIndex,
                    description: roundData.card.name,
                    name: roundData.card.name // Ensure name is available
                })

                // Update the round counter in game state from server response
                if (roundData.round) {
                    console.log('Updating round counter to:', roundData.round)
                    setGameState(prev => ({
                        ...prev,
                        current_round: roundData.round
                    }))
                }

                setTimer(30)
                setRoundResult(null)
                return { success: true }
            } else {
                setCurrentCard(null) // Clear any stale state
                return { success: false, error: 'No card data received' }
            }
        } catch (error) {
            setCurrentCard(null) // Clear any stale state
            return { success: false, error: error.message }
        }
    }, [])

    const initializeGame = useCallback(async (gameType = 'normal') => {
        setLoading(true)
        try {
            // Check for and end any pending games before starting a new one
            try {
                const endResult = await gameAPI.endGame()
                if (endResult?.status === 'abandoned') {
                    console.log('Ended pending game before starting new game')
                } else {
                    console.log('No pending game to end')
                }
            } catch (endError) {
                // It's OK if there's no active game to end (404 error is expected)
                console.log('No pending game to end (this is normal when starting first game)')
            }

            const gameData = await gameAPI.createGame(gameType)
            console.log('Game data received:', gameData)
            if (!gameData || !gameData.gameId) {
                throw new Error('Invalid game data received')
            }

            // Set the game state with the correct structure
            setGameState({
                id: gameData.gameId,
                current_round: 0, // Start at 0, will increment when first round starts
                score: 0,
                gameType: gameType,
                ...gameData
            })

            console.log('Initial game state set with round 0')

            // Initialize user cards with the initial cards from the server
            if (gameData.initialCards && gameData.initialCards.length > 0) {
                const initialCards = gameData.initialCards
                    .sort((a, b) => a.badLuckIndex - b.badLuckIndex)
                    .map(card => ({
                        ...card,
                        misery_index: card.badLuckIndex
                    }))
                setUserCards(initialCards)
            } else {
                setUserCards([])
            }

            setTrashCards([])
            setGameOver(false)
            setCurrentCard(null)  // No current card yet - player must start first round
            setRoundResult(null)  // Clear any existing round result
            setTimer(30) // Reset timer

            console.log('Game initialized successfully, ready for first round')
            return { success: true }
        } catch (error) {
            setGameState(null)
            setUserCards([])
            setTrashCards([])
            setGameOver(true)
            return { success: false, error: error.message || 'Failed to start game' }
        } finally {
            setLoading(false)
        }
    }, [])

    const submitGuess = async (position) => {
        if (!currentCard) return { success: false }

        try {
            // Send 0-based position to server (no conversion needed)
            const result = await gameAPI.submitGuess(position)
            const isDemo = gameState?.gameType === 'demo'
            const isCorrect = result.result === 'correct'

            // Update the round counter from the server response FIRST
            if (result.round) {
                setGameState(prev => ({
                    ...prev,
                    current_round: result.round
                }))
            }

            if (isCorrect) {
                // Correct placement - use server's properly sorted cards
                let finalCards;
                if (result.cards) {
                    // Server returns the correctly sorted cards including the new card
                    finalCards = result.cards.map(card => ({
                        ...card,
                        misery_index: card.badLuckIndex
                    }))
                    setUserCards(finalCards)
                } else {
                    // Fallback: add card and sort manually (shouldn't happen)
                    const newUserCards = [...userCards]
                    const newCard = { ...currentCard, misery_index: currentCard.badLuckIndex }
                    newUserCards.push(newCard)
                    finalCards = newUserCards.sort((a, b) => a.misery_index - b.misery_index)
                    setUserCards(finalCards)
                }
                setRoundResult({ success: true, message: "Correct! Card added to your hand." })

                // Check if game is won using the final card count
                const cardsWon = finalCards.length
                const winCondition = 6 // Normal games need 6 cards

                if (cardsWon >= winCondition && !isDemo) {
                    setGameOver(true)
                    try {
                        await gameAPI.endGame()
                    } catch (error) {
                        // Game ending failed, but continue
                    }
                    // Clear current card when game ends
                    setCurrentCard(null)
                    return { success: true, gameWon: true }
                }
            } else {
                // Incorrect placement - card goes to trash
                setTrashCards(prev => [...prev, currentCard])
                setRoundResult({ success: false, message: result.message || "Wrong position! Card discarded." })

                // Check if game should end - normal: 3 mistakes
                const newTrashCount = trashCards.length + 1
                const maxMistakes = 3

                if (newTrashCount >= maxMistakes && !isDemo) {
                    setGameOver(true)
                    try {
                        await gameAPI.endGame()
                    } catch (error) {
                        // Game ending failed, but continue
                    }
                    // Clear current card when game ends
                    setCurrentCard(null)
                    return { success: false, gameLost: true }
                }
            }

            // For demo games, always end after one card
            if (isDemo) {
                setGameOver(true);
                try {
                    await gameAPI.endGame();
                } catch (error) {
                    // Demo game ending failed, but continue
                }
                // Clear current card for demo game end
                setCurrentCard(null)
                return { success: isCorrect, gameWon: isCorrect, gameLost: !isCorrect };
            }

            // Clear current card after processing the guess
            setCurrentCard(null)
            return { success: isCorrect }
        } catch (error) {
            return { success: false, error: 'Failed to submit guess' }
        }
    }

    const discardCard = async () => {
        if (!currentCard) return
        const isDemo = gameState?.gameType === 'demo'

        // For demo games, handle client-side only
        if (isDemo) {
            setTrashCards(prev => [...prev, currentCard])
            setRoundResult({ success: false, message: "Time's up! Card discarded." })
            setGameOver(true)
            try {
                await gameAPI.endGame()
            } catch (error) {
                console.error('Failed to end demo game:', error)
            }
            setCurrentCard(null)
            return
        }

        // For authenticated games, call server timeout handler
        try {
            const result = await gameAPI.handleTimeout()

            // Update state based on server response
            if (result.round) {
                setGameState(prev => ({
                    ...prev,
                    current_round: result.round
                }))
            }

            setTrashCards(prev => [...prev, currentCard])
            setRoundResult({ success: false, message: "Time's up! Card discarded." })

            // Check if game should end based on server response or trash count
            const newTrashCount = trashCards.length + 1
            const maxMistakes = 3

            if (newTrashCount >= maxMistakes || result.gameOver) {
                setGameOver(true)
                try {
                    await gameAPI.endGame()
                } catch (error) {
                    console.error('Failed to end game:', error)
                }
            }

            // Clear current card after timeout
            setCurrentCard(null)
        } catch (error) {
            console.error('Failed to handle timeout:', error)
            // Fallback to client-side handling if server call fails
            setTrashCards(prev => [...prev, currentCard])
            setRoundResult({ success: false, message: "Time's up! Card discarded." })

            const newTrashCount = trashCards.length + 1
            const maxMistakes = 3

            if (newTrashCount >= maxMistakes) {
                setGameOver(true)
                try {
                    await gameAPI.endGame()
                } catch (error) {
                    console.error('Failed to end game:', error)
                }
            }

            setCurrentCard(null)
        }
    }

    const endCurrentGame = async () => {
        try {
            await gameAPI.endGame()
            return { success: true }
        } catch (error) {
            console.error('Failed to end game:', error)
            return { success: false, error: 'Failed to end game' }
        }
    }

    return {
        gameState,
        currentCard,
        userCards,
        trashCards,
        timer,
        setTimer,
        roundResult,
        gameOver,
        loading,
        initializeGame,
        startRound,
        submitGuess,
        discardCard,
        endCurrentGame,
        setRoundResult
    }
}
