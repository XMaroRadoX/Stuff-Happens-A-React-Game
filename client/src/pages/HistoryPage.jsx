import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Row, Col, Button, Card, Spinner } from 'react-bootstrap'
import { useAuth } from '../context/AuthContext'
import { getGameHistory, getGameDetails } from '../api/games'
import GamePreview from '../components/game/GamePreview'
import GameDetailsModal from '../components/history/GameDetailsModal'
import { formatDate, getGameStatusColor, getStatusText, getStatusVariant } from '../utils/gameUtils'

// Custom hook for game history management
const useGameHistory = () => {
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedGame, setSelectedGame] = useState(null)

  const fetchGameHistory = async () => {
    try {
      const gameData = await getGameHistory()
      setGames(gameData)
    } catch (error) {
      console.error('Failed to fetch game history:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchGameDetails = async (gameId) => {
    try {
      const gameDetails = await getGameDetails(gameId)
      setSelectedGame(gameDetails)
    } catch (error) {
      console.error('Failed to fetch game details:', error)
    }
  }

  return { 
    games, 
    loading, 
    selectedGame, 
    setSelectedGame, 
    fetchGameHistory, 
    fetchGameDetails 
  }
}

// UI Components
const LoadingState = () => (
  <Container fluid className="d-flex flex-column align-items-center justify-content-center h-100 text-white">
    <Spinner animation="border" variant="light" className="mb-3" />
    <p>Loading your game history...</p>
  </Container>
)

const MessageCard = ({ title, message, buttonText, onButtonClick, icon = "🎮" }) => (
  <Container fluid className="d-flex flex-column align-items-center justify-content-center h-100">
    <Card className="text-center p-4 shadow-lg border-0" style={{ maxWidth: '400px', background: 'rgba(255, 255, 255, 0.95)' }}>
      <Card.Body>
        <div className="fs-1 mb-3">{icon}</div>
        <h2 className="text-primary">{title}</h2>
        <p className="text-secondary">{message}</p>
        <Button variant="primary" size="lg" onClick={onButtonClick} className="px-4">
          {buttonText}
        </Button>
      </Card.Body>
    </Card>
  </Container>
)

// Main HistoryPage Component
const HistoryPage = () => {
  const { user, checkAuthStatus } = useAuth()
  const navigate = useNavigate()
  const { 
    games, 
    loading, 
    selectedGame, 
    setSelectedGame, 
    fetchGameHistory, 
    fetchGameDetails 
  } = useGameHistory()

  // Effects for authentication and data fetching
  useEffect(() => {
    const initializePage = async () => {
      if (!user) {
        try {
          await checkAuthStatus()
        } catch (error) {
          navigate('/')
          return
        }
      } else {
        fetchGameHistory()
      }
    }
    
    initializePage()
  }, [])

  useEffect(() => {
    if (user) {
      fetchGameHistory()
    } else if (user === null) {
      navigate('/')
    }
  }, [user, navigate])

  // Event handlers
  const handleNavigateHome = () => navigate('/')
  
  const handleCloseModal = () => setSelectedGame(null)

  // Render loading state
  if (loading) {
    return <LoadingState />
  }

  // Render login required state
  if (!user) {
    return (
      <MessageCard 
        title="Login Required" 
        message="Please login to view your game history." 
        buttonText="Go Home" 
        onButtonClick={handleNavigateHome} 
        icon="🔐" 
      />
    )
  }

  // Render empty state
  if (games.length === 0) {
    return (
      <MessageCard 
        title="No Games Yet" 
        message="You haven't played any games yet. Start your first game now!" 
        buttonText="Start Playing" 
        onButtonClick={handleNavigateHome} 
      />
    )
  }

  // Main render
  return (
    <Container fluid className="h-100 py-3 overflow-hidden d-flex flex-column" style={{ background: 'transparent' }}>
      {/* Header */}
      <div className="text-center mb-3 text-white">
        <h1 className="display-5 fw-bold">Your Game History</h1>
        <p className="lead small">Review your past games and see how you've improved!</p>
      </div>

      {/* Games Grid */}
      <div 
        className="flex-grow-1 px-2" 
        style={{ 
          maxHeight: 'calc(100vh - 200px)', 
          overflowY: 'auto', 
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(255, 255, 255, 0.3) rgba(255, 255, 255, 0.1)'
        }}
      >
        <Row className="g-4 justify-content-center">
          {games.map((game) => (
            <Col key={game.id} xs={12} sm={6} md={4} lg={3} xl={3}>
              <GamePreview
                game={game}
                onClick={fetchGameDetails}
                formatDate={formatDate}
                getGameStatusColor={getGameStatusColor}
                getStatusText={getStatusText}
                getStatusVariant={getStatusVariant}
              />
            </Col>
          ))}
        </Row>
      </div>

      {/* Game Details Modal */}
      <GameDetailsModal 
        game={selectedGame}
        show={!!selectedGame}
        onHide={handleCloseModal}
      />
    </Container>
  )
}

export default HistoryPage