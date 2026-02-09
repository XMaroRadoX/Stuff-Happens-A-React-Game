import dayjs from 'dayjs'

/**
 * Formats a date string with Day.js for better readability
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date string
 */
export const formatDate = (dateString) =>
    dayjs(dateString).isValid() ? dayjs(dateString).format('MMM DD, YYYY [at] HH:mm') : 'Invalid Date'

/**
 * Gets color for game status
 * @param {string} status - Game status
 * @returns {string} Color hex code
 */
export const getGameStatusColor = (status) => {
    const colorMap = {
        'win': '#4caf50',
        'loss': '#f44336',
        'abandoned': '#9e9e9e'
    }
    return colorMap[status] || '#9e9e9e'
}

/**
 * Determines the status text for a game with capitalized first letter
 * @param {Object} game - The game object
 * @returns {string} The status text to display
 */
export const getStatusText = (game) => {
    if (!game) return 'Unknown'

    // Check explicit status first
    if (game.status) {
        const status = game.status.toString().toLowerCase()
        const statusMap = {
            'win': 'won',
            'won': 'won',
            'loss': 'lost',
            'lost': 'lost',
            'lose': 'lost',
            'abandoned': 'abandoned',
            'quit': 'abandoned',
            'timeout': 'timeout',
            'in_progress': 'in progress',
            'ongoing': 'in progress'
        }

        const mappedStatus = statusMap[status]
        if (mappedStatus) {
            // Capitalize first letter only
            return mappedStatus.charAt(0).toUpperCase() + mappedStatus.slice(1)
        }
    }

    // Fallback to score-based logic (win condition: 6 cards)
    if (typeof game.score === 'number') {
        return game.score >= 6 ? 'Won' : 'Lost'
    }

    return 'Unknown'
}

/**
 * Determines the Bootstrap variant for game status badge
 * @param {Object} game - The game object
 * @returns {string} Bootstrap variant
 */
export const getStatusVariant = (game) => {
    const statusText = getStatusText(game).toLowerCase()
    const variantMap = {
        'won': 'success',
        'lost': 'danger',
        'abandoned': 'secondary',
        'timeout': 'warning',
        'in progress': 'info',
        'unknown': 'light'
    }
    return variantMap[statusText] || 'light'
}
