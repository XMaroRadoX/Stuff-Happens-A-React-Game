import { Alert, Button } from 'react-bootstrap'
import Card from './Card'

const CardCarousel = ({ 
  currentCard, 
  roundResult, 
  onDragStart, 
  onDragEnd,
  showDragHint = true,
  onNextRound,
  onStartRound
}) => {
  console.log('CardCarousel render - currentCard:', currentCard, 'roundResult:', roundResult)
  
  return (
    <div className="text-center h-100 d-flex flex-column justify-content-center">
      {currentCard && !roundResult && (
        <div className="fade-in mt-3 pt-3">
          <h5 className="mb-1 text-white-50 game-title">New Situation - Where does it belong?</h5>
          {showDragHint && (
            <div className="d-flex justify-content-center mb-1">
              <div 
                className="text-white-50 small fade-in-slow"
                style={{ 
                  fontSize: '0.8rem',
                  opacity: '0.7',
                  animation: 'fadeInOut 3s ease-in-out infinite'
                }}
              >
                ✨ Drag to place
              </div>
            </div>
          )}
          <div className="d-flex justify-content-center mb-3">
            <Card
              card={currentCard}
              className="shadow-lg rounded-4 draggable-card"
              style={{ 
                width: '200px', 
                height: '150px',
                border: '3px solid rgba(255,255,255,0.3)',
                cursor: 'grab',
                transition: 'all 0.3s ease',
                transform: 'scale(1)',
                filter: 'brightness(1)'
              }}
              showMiseryIndex={false}
              showDescription={false}
              imageOnly={true}
              draggable={true}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
            />
          </div>
        </div>
      )}

      {roundResult && (
        <div className="round-result-enter round-result-enter-active">
          <Alert 
            variant={roundResult.success ? 'success' : 'danger'} 
            className="mx-auto shadow-lg rounded-4"
            style={{ maxWidth: '400px', fontSize: '1rem' }}
          >
            <h5 className="mb-2">
              {roundResult.success ? '🎉 Correct!' : '❌ Wrong!'} 
            </h5>
            <p className="mb-2">{roundResult.message}</p>
            {onNextRound && (
              <Button 
                variant={roundResult.success ? 'success' : 'danger'} 
                onClick={onNextRound}
                className="mt-2"
              >
                Continue to Next Round
              </Button>
            )}
          </Alert>
        </div>
      )}

      {!currentCard && !roundResult && (
        <div className="text-center mt-5 pt-4">
          <div className="bg-dark bg-opacity-75 text-white p-4 rounded-4 border border-light border-opacity-25 mx-auto" style={{ maxWidth: '500px' }}>
            <h5 className="mb-3">🎲 Ready to Start?</h5>
            <p className="mb-3">Click the button below to draw your first card!</p>
            {onStartRound && (
              <Button 
                variant="primary" 
                size="lg"
                onClick={onStartRound}
                className="px-4 py-2"
              >
                Start Round
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default CardCarousel
