// API functions for cards
import { apiCall } from './config.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export const getCard = async (cardId) => {
    return await apiCall(`/api/cards/${cardId}`)
}

export const getCardImage = (cardId) => {
    return `${API_BASE_URL}/api/cards/${cardId}/image`
}
