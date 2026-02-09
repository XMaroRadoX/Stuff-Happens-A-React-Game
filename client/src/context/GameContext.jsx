import { createContext, useContext } from 'react'
import { useGame as useGameHook } from '../hooks/useGame'

const GameContext = createContext()

export const GameProvider = ({ children }) => {
  const game = useGameHook()

  return (
    <GameContext.Provider value={game}>
      {children}
    </GameContext.Provider>
  )
}

export const useGameContext = () => {
  const context = useContext(GameContext)
  if (!context) {
    throw new Error('useGameContext must be used within a GameProvider')
  }
  return context
}

// Export useGame as an alias for useGameContext for consistency
export const useGame = useGameContext
