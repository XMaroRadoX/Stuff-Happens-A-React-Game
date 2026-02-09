import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/ui/Navbar'
import HomePage from './pages/HomePage'
import GamePage from './pages/GamePage'
import HistoryPage from './pages/HistoryPage'
import LoginModal from './components/ui/LoginModal'
import { AuthProvider } from './context/AuthContext'
import { GameProvider } from './context/GameContext'
import { useAuth } from './context/AuthContext'

// AppContent component that uses the auth context
function AppContent() {
  const [showLoginModal, setShowLoginModal] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      setShowLoginModal(false)
    }
  }, [user])

  return (
    <Router>
      <div className="vh-100 vw-100 d-flex flex-column overflow-hidden user-select-none" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <Navbar onLoginClick={() => setShowLoginModal(true)} />
        
        <main className="flex-grow-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/game" element={<GamePage />} />
            <Route path="/previous-games" element={<HistoryPage />} />
          </Routes>
        </main>

        <LoginModal 
          show={showLoginModal} 
          onClose={() => setShowLoginModal(false)} 
        />
      </div>
    </Router>
  )
}

function App() {
  return (
    <AuthProvider>
      <GameProvider>
        <AppContent />
      </GameProvider>
    </AuthProvider>
  )
}

export default App
