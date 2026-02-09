import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Row, Col, Button, Card, Spinner } from 'react-bootstrap'
import { useAuth } from '../context/AuthContext'
import { useGame } from '../context/GameContext'

const HomePage = () => {
  const [gameStarting, setGameStarting] = useState(false)
  const { user } = useAuth()
  const { initializeGame } = useGame()
  const navigate = useNavigate()

  const handleStartGame = async () => {
    setGameStarting(true)
    
    try {
      // Initialize the game first
      const gameType = user ? 'normal' : 'demo'
      const result = await initializeGame(gameType)
      
      if (result.success) {
        // Small delay for animation effect, then navigate
        setTimeout(() => {
          navigate('/game')
        }, 800)
      } else {
        console.error('Failed to initialize game:', result.error)
        setGameStarting(false)
        // You could show an error message here
      }
    } catch (error) {
      console.error('Error starting game:', error)
      setGameStarting(false)
    }
  }

  return (
    <div className="h-100 d-flex flex-column justify-content-center overflow-hidden" style={{ background: 'transparent' }}>
      <Container fluid className="h-100 px-3">
        <Row className="h-100 align-items-center justify-content-center">
          <Col lg={10} xl={9} xxl={8}>
            <div className="text-center">
              <div>
                <h1 className="display-4 fw-bold text-white mb-3">
                  <span>Stuff</span>
                  <span className="text-warning ms-3">Happens</span>
                </h1>
                
                <p className="lead text-white mb-3 fs-5">
                  A hilarious card game where you rank life's awkward moments!
                  <br />
                  Think you can handle what life throws at you?
                </p>

                <Row className="mb-3 justify-content-center">
                  <Col xs={12} sm={4} className="mb-2 mb-sm-0">
                    <Card className="h-100 bg-transparent border-light text-white shadow-sm">
                      <Card.Body className="text-center py-2">
                        <div className="d-flex align-items-center justify-content-center">
                          <div className="me-2 fs-4">🎯</div>
                          <div className="text-start">
                            <Card.Title className="h6 mb-1">How to Play</Card.Title>
                            <Card.Text className="small mb-0">Place cards in order of their misery level. Get 6 cards to win!</Card.Text>
                          </div>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col xs={12} sm={4} className="mb-2 mb-sm-0">
                    <Card className="h-100 bg-transparent border-light text-white shadow-sm">
                      <Card.Body className="text-center py-2">
                        <div className="d-flex align-items-center justify-content-center">
                          <div className="me-2 fs-4">⏱️</div>
                          <div className="text-start">
                            <Card.Title className="h6 mb-1">Quick Rounds</Card.Title>
                            <Card.Text className="small mb-0">You have 30 seconds per round to make your decision.</Card.Text>
                          </div>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col xs={12} sm={4} className="mb-2 mb-sm-0">
                    <Card className="h-100 bg-transparent border-light text-white shadow-sm">
                      <Card.Body className="text-center py-2">
                        <div className="d-flex align-items-center justify-content-center">
                          <div className="me-2 fs-4">💔</div>
                          <div className="text-start">
                            <Card.Title className="h6 mb-1">Love Life Theme</Card.Title>
                            <Card.Text className="small mb-0">Navigate through hilarious love life disasters!</Card.Text>
                          </div>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                <div className="text-center">
                  {!gameStarting ? (
                    <Button 
                      size="lg"
                      className="px-4 py-2 fw-bold border-0 shadow-lg"
                      onClick={handleStartGame}
                      style={{ 
                        background: 'linear-gradient(45deg, #ff6b6b, #ee5a24)',
                        color: 'white',
                        fontSize: '1.0rem'
                      }}
                    >
                      <span className="me-3">Start Game</span>
                      <span>🎮</span>
                    </Button>
                  ) : (
                    <div className="text-white">
                      <Spinner animation="border" variant="light" className="mb-3" />
                      <div>Starting your game...</div>
                    </div>
                  )}
                </div>

                {user && (
                  <div className="text-center text-white mt-4">
                    <p className="mb-1 small">Welcome back, <strong>{user.username}</strong>!</p>
                    <p className="mb-0 text-light small">Your progress will be saved.</p>
                  </div>
                )}

                {!user && (
                  <div className="text-center text-warning mt-4">
                    <p className="mb-1 small">Playing as guest - progress won't be saved</p>
                    <p className="mb-0 small">Login to save your game history!</p>
                  </div>
                )}
              </div>
            </div>
          </Col>
        </Row>
      </Container>

      {/* Floating background elements using Bootstrap positioning */}
      <div className="position-fixed" style={{ top: '10%', left: '10%', fontSize: '3rem', opacity: 0.6, zIndex: -1, animation: 'float 6s ease-in-out infinite' }}>💕</div>
      <div className="position-fixed" style={{ top: '20%', right: '15%', fontSize: '2.5rem', opacity: 0.5, zIndex: -1, animation: 'float 8s ease-in-out infinite 2s' }}>💔</div>
      <div className="position-fixed" style={{ bottom: '30%', left: '20%', fontSize: '2rem', opacity: 0.4, zIndex: -1, animation: 'float 7s ease-in-out infinite 1s' }}>😍</div>
      <div className="position-fixed" style={{ bottom: '20%', right: '10%', fontSize: '2.5rem', opacity: 0.5, zIndex: -1, animation: 'float 9s ease-in-out infinite 3s' }}>😭</div>
      <div className="position-fixed" style={{ top: '40%', left: '5%', fontSize: '2rem', opacity: 0.3, zIndex: -1, animation: 'float 10s ease-in-out infinite 4s' }}>💘</div>
      <div className="position-fixed" style={{ top: '60%', right: '25%', fontSize: '1.8rem', opacity: 0.4, zIndex: -1, animation: 'float 5s ease-in-out infinite 1.5s' }}>😬</div>
      
      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
          }
        `}
      </style>
    </div>
  )
}

export default HomePage
