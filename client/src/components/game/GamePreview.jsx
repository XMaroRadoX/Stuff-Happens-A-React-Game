import React from 'react'
import { Card, Badge, Row, Col } from 'react-bootstrap'

const GamePreview = ({ 
  game, 
  onClick, 
  formatDate,
  getGameStatusColor,
  getStatusText,
  getStatusVariant
}) => {
  // Use the passed functions with fallback
  const statusVariant = getStatusVariant(game)
  const statusText = getStatusText(game)
  const formattedDate = formatDate(game.created_at)

  // Function to get card status badge variant
  const getCardStatusVariant = (status) => {
    switch (status) {
      case 'initial': return 'primary'
      case 'correct': return 'success'
      case 'timeout': return 'warning'
      case 'incorrect': return 'danger'
      default: return 'secondary'
    }
  }

  // Function to get card status text
  const getCardStatusText = (status) => {
    switch (status) {
      case 'initial': return 'Initial'
      case 'correct': return 'Correct'
      case 'timeout': return 'Timeout'
      case 'incorrect': return 'Wrong'
      default: return status
    }
  }

  // Function to get emoji based on card status
  const getCardStatusEmoji = (status) => {
    switch (status) {
      case 'initial': return '🎯'
      case 'correct': return '✅'
      case 'timeout': return '⏰'
      case 'incorrect': return '❌'
      default: return '🃏'
    }
  }

  return (
    <Card 
      className="h-100 shadow-sm border-0 bg-white rounded-3"
      onClick={() => onClick(game.id)}
      style={{ 
        cursor: 'pointer',
        transition: 'all 0.2s ease-in-out',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '15px'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)'
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.12)'
      }}
    >
      {/* Game Preview Header */}
      <div className="position-relative bg-light p-3 text-center border-bottom rounded-top" style={{ borderRadius: '15px 15px 0 0' }}>
        {game.preview_cards && game.preview_cards.length > 0 ? (
          <div className="d-flex justify-content-center align-items-center gap-2" style={{ height: '80px' }}>
            {/* Filter to show only round cards (exclude initial cards with round 0) and limit to 3 */}
            {game.preview_cards
              .filter(card => card.round && card.round > 0)
              .sort((a, b) => a.round - b.round)
              .slice(0, 6)
              .map((card, index) => (
              <div key={index} className="position-relative d-flex flex-column align-items-center">
                <div 
                  className="d-flex align-items-center justify-content-center rounded-circle border bg-white"
                  style={{ 
                    width: '50px',
                    height: '50px',
                    fontSize: '1.5rem',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                >
                  {getCardStatusEmoji(card.status)}
                </div>
                <Badge 
                  bg={getCardStatusVariant(card.status)}
                  className="position-absolute"
                  style={{ 
                    fontSize: '0.6rem',
                    top: '-8px',
                    right: '-8px',
                    padding: '2px 6px'
                  }}
                >
                  {getCardStatusText(card.status)}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="d-flex justify-content-center align-items-center" style={{ height: '80px' }}>
            <span className="display-6 text-muted">🃏</span>
          </div>
        )}
      </div>
      
      <Card.Body className="p-3">
        {/* Game Header */}
        <div className="d-flex justify-content-between align-items-center mb-3 ">
          <h6 className="mb-0 fw-bold text-primary">Game #{game.id}</h6>
          <Badge 
            bg={statusVariant}
            className="px-2 py-1 rounded-pill"
            style={{ fontSize: '0.75rem' }}
          >
            {statusText}
          </Badge>
        </div>
        
        {/* Game Stats */}
        <Row className="mb-3 text-center">
          <Col xs={6}>
            <div className="border-end">
              <div className="fw-bold text-dark">{game.score || 0}</div>
              <small className="text-muted">Score</small>
            </div>
          </Col>
          <Col xs={6}>
            <div className="fw-bold text-dark">{game.total_rounds || 0}</div>
            <small className="text-muted">Rounds</small>
          </Col>
        </Row>
        
        {/* Game Date */}
        <div className="text-center">
          <small className="text-muted">
            {formattedDate}
          </small>
        </div>
      </Card.Body>
    </Card>
  )
}

export default GamePreview
