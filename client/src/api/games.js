// API functions for games
import { apiCall } from './config.js';

export const createGame = async (gameType = 'normal') => {
    return await apiCall('/api/games', {
        method: 'POST',
        body: JSON.stringify({ type: gameType })
    })
}

export const getCurrentGame = async () => {
    return await apiCall('/api/games/current')
}

export const startNewRound = async () => {
    return await apiCall('/api/games/current/round', {
        method: 'POST'
    })
}

export const submitGuess = async (position) => {
    return await apiCall('/api/games/current/guess', {
        method: 'POST',
        body: JSON.stringify({ position })
    })
}

export const handleTimeout = async () => {
    return await apiCall('/api/games/current/timeout', {
        method: 'POST'
    })
}

export const endGame = async () => {
    return await apiCall('/api/games/current/end', {
        method: 'POST'
    })
}

export const getGameHistory = async () => {
    return await apiCall('/api/games/history')
}

export const getGameDetails = async (gameId) => {
    return await apiCall(`/api/games/${gameId}`)
}
