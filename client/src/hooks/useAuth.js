import { useState, useCallback } from 'react'
import * as authAPI from '../api/auth'

export const useAuth = () => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(false)

    const checkAuthStatus = useCallback(async () => {
        try {
            setLoading(true)
            const userData = await authAPI.getCurrentUser()
            setUser(userData)
        } catch (error) {
            // Silently handle authentication errors - this is expected when not logged in
            setUser(null)
        } finally {
            setLoading(false)
        }
    }, []) // Empty dependency array means this function is stable

    const login = async (username, password) => {
        try {
            const result = await authAPI.login(username, password)
            if (result.success) {
                setUser(result.user)
                return { success: true }
            } else {
                return { success: false, error: result.error }
            }
        } catch (error) {
            return { success: false, error: 'Unable to connect to server. Please try again.' }
        }
    }

    const register = async (username, password) => {
        try {
            const result = await authAPI.register(username, password)
            if (result.success) {
                setUser(result.user)
                return { success: true }
            } else {
                return { success: false, error: result.error }
            }
        } catch (error) {
            return { success: false, error: 'Registration failed' }
        }
    }

    const logout = async () => {
        try {
            await authAPI.logout()
            setUser(null)
            return { success: true }
        } catch (error) {
            setUser(null) // Clear user anyway
            return { success: false, error: 'Logout failed' }
        }
    }

    return {
        user,
        loading,
        login,
        register,
        logout,
        checkAuthStatus
    }
}
