// API configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// Silent API call function for authentication checks (no console logging)
export const silentApiCall = async (url, options = {}) => {
    try {
        const fullUrl = url.startsWith('/') ? `${API_BASE_URL}${url}` : url;

        const response = await fetch(fullUrl, {
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        if (!response.ok) {
            // For authentication endpoints, just return null for 401s
            if (response.status === 401) {
                return null; // Return null for unauthenticated instead of throwing
            }
            const errorData = await response.json().catch(() => ({}));
            let errorMessage = errorData.error || errorData.message;

            // Provide user-friendly error messages for other status codes
            if (!errorMessage) {
                if (response.status === 500) {
                    errorMessage = 'Server error. Please try again later.';
                } else if (response.status === 403) {
                    errorMessage = 'You do not have permission to access this resource.';
                } else if (response.status === 404) {
                    errorMessage = 'The requested resource was not found.';
                } else {
                    errorMessage = `Request failed with status ${response.status}`;
                }
            }

            throw new Error(errorMessage);
        }

        return await response.json();
    } catch (error) {
        // For network errors or authentication issues, return null
        if (error.message.includes('401') || error.message.includes('Unauthorized') || error.name === 'TypeError') {
            return null;
        }
        throw error;
    }
};

// Common API call function with proper error handling
export const apiCall = async (url, options = {}) => {
    try {
        const fullUrl = url.startsWith('/') ? `${API_BASE_URL}${url}` : url;

        const response = await fetch(fullUrl, {
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            let errorMessage = errorData.error || errorData.message || `HTTP error! status: ${response.status}`;

            // Provide more user-friendly error messages based on status code
            if (response.status === 401) {
                if (url.includes('/auth/login')) {
                    errorMessage = 'Invalid username or password. Please try again.';
                } else {
                    errorMessage = 'You need to log in to access this feature.';
                }
            } else if (response.status === 409 && url.includes('/auth/')) {
                errorMessage = 'This username is already taken. Please choose a different one.';
            } else if (response.status === 400 && url.includes('/auth/')) {
                errorMessage = 'Please enter both username and password.';
            } else if (response.status === 500) {
                errorMessage = 'Server error. Please try again later.';
            } else if (response.status === 403) {
                errorMessage = 'You do not have permission to access this resource.';
            } else if (response.status === 404) {
                errorMessage = 'The requested resource was not found.';
            }

            throw new Error(errorMessage);
        }

        return await response.json();
    } catch (error) {
        throw error;
    }
};

export default API_BASE_URL;
