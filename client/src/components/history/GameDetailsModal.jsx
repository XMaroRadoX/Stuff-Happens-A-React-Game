import { Modal, Row, Col, Badge, Card } from 'react-bootstrap'
import { formatDate, getStatusText, getStatusVariant } from '../../utils/gameUtils'

// Game Statistics Component
const GameStats = ({ game }) => {
  const stats = [
    { 
      label: 'Game Outcome', 
      value: (
        <Badge bg={getStatusVariant(game)} className="px-3 py-2 rounded-pill">
          {getStatusText(game)}
        </Badge>
      )
    },
    { label: 'Final Score', value: game.score || 0, color: 'text-success' },
    { label: 'Total Rounds', value: game.total_rounds || 0, color: 'text-info' },
    { label: 'Date Played', value: formatDate(game.created_at), color: 'text-secondary' }
  ]

  return (
    <Row className="mb-4">
      {stats.map((stat, index) => (
        <Col key={index} md={6} lg={3} className="mb-3 mb-lg-0">
          <div className="text-center p-3 bg-light rounded">
            <div className={`fw-bold h5 mb-1 ${stat.color || ''}`}>
              {stat.value}
            </div>
            <small className="text-muted">{stat.label}</small>
          </div>
        </Col>
      ))}
    </Row>
  )
}

// Individual Game Card Component
const GameCard = ({ card, isInitial = false }) => {
  const getBadgeProps = () => {
    if (isInitial) {
      return { color: 'primary', text: 'Initial' }
    }
    
    const statusMap = {
      'correct': { color: 'success', text: 'Correct' },
      'timeout': { color: 'warning', text: 'Timeout' },
      'incorrect': { color: 'danger', text: 'Wrong' }
    }
    
    return statusMap[card.status] || { color: 'secondary', text: card.status || 'Unknown' }
  }

  const { color: badgeColor, text: badgeText } = getBadgeProps()

  return (
    <div style={{ width: '200px', minWidth: '200px', flexShrink: 0 }}>
      <Card className="h-100 shadow-sm position-relative">
        <Card.Img 
          variant="top" 
          src={`/api/cards/${card.id}/image`} 
          alt={card.description} 
          style={{ height: '100px', objectFit: 'cover' }} 
        />
        <Badge 
          bg={badgeColor} 
          className="position-absolute" 
          style={{ top: '8px', right: '8px', fontSize: '0.7rem' }}
        >
          {badgeText}
        </Badge>
        <Card.Body className="p-2">
          <Card.Text className="small mb-2" style={{ fontSize: '0.8rem', lineHeight: '1.2' }}>
            {card.description.length > 60 ? 
              `${card.description.substring(0, 60)}...` : 
              card.description
            }
          </Card.Text>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <small className="text-muted">Misery:</small>
            <Badge bg="danger" className="rounded-pill">
              {card.misery_index}
            </Badge>
          </div>
          {!isInitial && (
            <div className="d-flex justify-content-center">
              <Badge bg="primary" className="rounded-pill" style={{ fontSize: '0.6rem' }}>
                Round {card.round}
              </Badge>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  )
}

// Card Section Component
const CardSection = ({ title, cards, icon, isInitial = false }) => {
  if (!cards?.length) return null

  const sortedCards = isInitial 
    ? [...cards].sort((a, b) => a.misery_index - b.misery_index)
    : [...cards].sort((a, b) => (a.round || 0) - (b.round || 0) || a.misery_index - b.misery_index)

  return (
    <div className="mb-4">
      <h6 className="mb-3 text-muted">{icon} {title}</h6>
      <div 
        className="d-flex gap-3" 
        style={{ 
          overflowX: 'auto', 
          overflowY: 'hidden', 
          paddingBottom: '10px', 
          scrollbarWidth: 'thin' 
        }}
      >
        {sortedCards.map((card) => (
          <GameCard key={card.id} card={card} isInitial={isInitial} />
        ))}
      </div>
    </div>
  )
}

// Main Modal Component
const GameDetailsModal = ({ game, show, onHide }) => {
  if (!game) return null

  const getGroupedCards = () => {
    if (!game.cards?.length) {
      return { initialCards: [], roundCards: [] }
    }

    const cardsByRound = game.cards.reduce((acc, card) => {
      const round = card.round || 0
      if (!acc[round]) acc[round] = []
      acc[round].push(card)
      return acc
    }, {})

    return {
      initialCards: cardsByRound['0'] || [],
      roundCards: Object.keys(cardsByRound)
        .filter(round => round !== '0')
        .flatMap(round => cardsByRound[round])
    }
  }

  const { initialCards, roundCards } = getGroupedCards()

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>Game #{game.id} Details</Modal.Title>
      </Modal.Header>
      
      <Modal.Body className="p-4">
        <GameStats game={game} />
        
        {game.cards?.length > 0 && (
          <div className="game-cards">
            <h5 className="mb-3 border-bottom pb-2" style={{ color: '#a96e50' }}>
              Cards Played by Round
            </h5>
            
            <CardSection 
              title="Initial Cards" 
              cards={initialCards} 
              icon="🎯" 
              isInitial={true} 
            />
            
            <CardSection 
              title="Round Cards" 
              cards={roundCards} 
              icon="🎮" 
              isInitial={false} 
            />
          </div>
        )}
      </Modal.Body>
    </Modal>
  )
}

export default GameDetailsModal
