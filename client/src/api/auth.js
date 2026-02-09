// API functions for authentication
import { apiCall, silentApiCall } from './config.js';

export const login = async (username, password) => {
    try {
        const userData = await apiCall('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        return { success: true, user: userData };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

export const register = async (username, password) => {
    try {
        const userData = await apiCall('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        return { success: true, user: userData };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

export const logout = async () => {
    return await apiCall('/api/auth/logout', {
        method: 'POST'
    })
}

export const getCurrentUser = async () => {
    try {
        const result = await silentApiCall('/api/auth/session/current');
        // If silentApiCall returns null, it means not authenticated
        if (result === null) {
            throw new Error('Not authenticated');
        }
        return result;
    } catch (error) {
        // For authentication checks, we expect errors when not logged in
        throw new Error('Not authenticated');
    }
}
