import { Container, Card as BootstrapCard, Row, Col, Button } from 'react-bootstrap';
import { useState, useEffect } from 'react';
import { getCard, getCardImage } from '../../api/cards.js';

const GameOverScreen = ({ user, userCards, trashCards, navigate, handleEndGame, gameState, initializeGame }) => {
  const [fullCardData, setFullCardData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const cardsWon = userCards.filter(card => card !== null).length;
  // For demo games, win condition logic is different
  const isDemo = gameState?.gameType === 'demo';
  
  let winCondition, isWin;
  if (isDemo) {
    // Demo games start with 3 cards. Win if you get 4 total (guessed 1 correctly)
    winCondition = 4;
    isWin = cardsWon >= winCondition;
  } else {
    // Regular games: authenticated users need 6, anonymous need 4
    winCondition = user ? 6 : 4;
    isWin = cardsWon >= winCondition;
  }

  useEffect(() => {
    const fetchCardDetails = async () => {
      if (cardsWon === 0) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const validCards = userCards.filter(card => card !== null);
        
        // Extract card IDs and fetch each card individually using the getCard API
        const cardIds = validCards.map(card => card.id);
        console.log('Fetching individual cards with IDs:', cardIds);
        
        const fetchedCards = await Promise.all(
          cardIds.map(async (cardId) => {
            try {
              const fetchedCard = await getCard(cardId);
              console.log('Fetched card:', fetchedCard);
              return {
                ...fetchedCard,
                imageUrl: getCardImage(cardId)
              };
            } catch (error) {
              console.error(`Error fetching card ${cardId}:`, error);
              // Fallback to original card data if API call fails
              const originalCard = validCards.find(c => c.id === cardId);
              return {
                ...originalCard,
                name: originalCard.name || 'Unknown Situation',
                misery_index: originalCard.misery_index || originalCard.badLuckIndex || 0,
                imageUrl: getCardImage(cardId)
              };
            }
          })
        );

        setFullCardData(fetchedCards);
      } catch (error) {
        console.error('Error processing card details:', error);
        // Fallback to original card data with proper mapping
        const fallbackCards = userCards.filter(card => card !== null).map(card => ({
          ...card,
          name: card.name || 'Unknown Situation',
          misery_index: card.misery_index || card.badLuckIndex || 0,
          imageUrl: getCardImage(card.id)
        }));
        setFullCardData(fallbackCards);
      } finally {
        setLoading(false);
      }
    };

    fetchCardDetails();
  }, [userCards, cardsWon]);

  const getMessage = () => {
    if (isWin) {
      return isDemo 
        ? "Great start! You've successfully completed the demo round. Ready to play the full game?"
        : `Congratulations! You've mastered the art of love and collected ${cardsWon} cards. Your heart has grown stronger through these experiences!`;
    } else {
      return isDemo
        ? "Don't worry! The demo round was just practice. Every heartbreak teaches us something new about love."
        : `Your love journey ends here with ${cardsWon} cards collected. Remember, every ending is a new beginning.`;
    }
  };

  return (
    <Container fluid className="d-flex flex-column align-items-center justify-content-start min-vh-100 overflow-hidden pt-5 pb-4" 
               style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <BootstrapCard className="text-center border-0 shadow-lg" 
                     style={{ 
                       width: '90vw',
                       maxWidth: '900px',
                       height: 'auto',
                       background: 'rgba(255, 255, 255, 0.95)',
                       backdropFilter: 'blur(10px)',
                       borderRadius: '20px',
                       overflow: 'hidden'
                     }}>
        <BootstrapCard.Body className="p-4">
          <div className="mb-4 text-center">
            <h2 className={`fw-bold mb-4 ${isWin ? 'text-success' : 'text-danger'}`}>
              {isWin ? '🎉 Victory in Love!' : '💔 Love Lost'}
            </h2>
            <p className="text-muted mb-0 lead" style={{ fontSize: '1rem', lineHeight: '1.5' }}>
              {getMessage()}
            </p>
          </div>

          <div className="mb-4">
            <Row className="g-2 justify-content-center">
              <Col xs="auto">
                <div className="text-center py-2 px-3 bg-success bg-opacity-10 rounded-3">
                  <div className="fw-bold text-success mb-1">🏆 Cards Won</div>
                  <div className="h4 mb-0 text-success">{cardsWon}</div>
                </div>
              </Col>
              <Col xs="auto">
                <div className="text-center py-2 px-3 bg-danger bg-opacity-10 rounded-3">
                  <div className="fw-bold text-danger mb-1">💔 Hearts Broken</div>
                  <div className="h4 mb-0 text-danger">{trashCards.length}</div>
                </div>
              </Col>
              <Col xs="auto">
                <div className="text-center py-2 px-3 bg-primary bg-opacity-10 rounded-3">
                  <div className="fw-bold text-primary mb-1">🎯 Goal</div>
                  <div className="h4 mb-0 text-primary">{winCondition}</div>
                </div>
              </Col>
            </Row>
          </div>

          {cardsWon > 0 && (
            <div className="mb-4">
              <h4 className="mb-3 text-dark fw-bold text-center">💕 Your Love Story Collection</h4>
              {loading ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading cards...</span>
                  </div>
                  <p className="text-muted mt-2">Loading your love stories...</p>
                </div>
              ) : (
                <div className="d-flex gap-1 justify-content-center flex-nowrap" style={{ overflowX: 'auto' }}>
                  {fullCardData.map((card, index) => (
                    <BootstrapCard key={card.id || index} className="shadow-sm border-0" 
                                   style={{ 
                                     borderRadius: '10px', 
                                     overflow: 'hidden',
                                     width: '120px',
                                     flexShrink: 0
                                   }}>
                      <div className="position-relative">
                        <img 
                          src={card.imageUrl} 
                          alt={card.name || 'Card image'}
                          className="card-img-top"
                          style={{ height: '100px', objectFit: 'cover' }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextElementSibling.style.display = 'flex';
                          }}                        />
                        <div className="d-none justify-content-center align-items-center bg-light text-muted"
                             style={{ height: '100px', fontSize: '2rem' }}>
                          💔
                        </div>
                      </div>
                      <BootstrapCard.Body className="p-2">
                        <p className="card-text text-muted small mb-1" 
                           style={{ fontSize: '0.72rem', lineHeight: '1.3' }}>
                          {card.description || card.name || 'No description available'}
                        </p>
                        <div className="d-flex justify-content-between align-items-center">
                          <small className="text-muted" style={{ fontSize: '0.68rem' }}>Card #{index + 1}</small>
                          <small className="fw-bold text-danger" style={{ fontSize: '0.68rem' }}>
                            💔 {card.misery_index || card.badLuckIndex || 0}
                          </small>
                        </div>
                      </BootstrapCard.Body>
                    </BootstrapCard>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="text-center">
            <div className="d-flex gap-3 justify-content-center flex-wrap">
             
              <Button 
                variant="outline-danger" 
                size="lg" 
                className="px-4 py-2 rounded-pill fw-bold"
                style={{ fontSize: '1rem' }}
                onClick={() => navigate('/')}
              >
                🏠 Return Home
              </Button>
              <Button 
                variant="primary" 
                size="lg" 
                className="px-4 py-2 rounded-pill fw-bold border-0 shadow"
                style={{ fontSize: '1rem' , color: 'white' }}
                onClick={async () => {
                  // Start a new game instead of ending + navigating
                  const gameType = user ? 'normal' : 'demo';
                  const result = await initializeGame(gameType);
                  if (result.success) {
                    // No need to navigate since we're already on /game
                    // The GamePage component will detect the new game state
                  }
                }}
              >
                🧸 Play Again
              </Button>
            </div>
          </div>
        </BootstrapCard.Body>
      </BootstrapCard>
    </Container>
  );
};

export default GameOverScreen;
