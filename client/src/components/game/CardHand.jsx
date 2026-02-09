import { Row, Col } from 'react-bootstrap'
import Card from './Card'
import PlaceholderCard from './PlaceholderCard'

const CardHand = ({ 
  userCards, 
  onCardDrop, 
  onDragOver, 
  onDragLeave,
  title = "Your Cards (Ordered by Misery Level)",
  isDragging = false, // New prop to indicate if a card is being dragged
}) => {
  // Function to create drop zones between cards
  const createDropZones = () => {
    const elements = []
    const filledCards = userCards.filter(card => card !== null)
    
    // Simplified layout - single responsive design that works at 100% zoom
    const totalCards = filledCards.length
    const totalElements = isDragging ? (totalCards * 2 + 1) : totalCards
    
    // Single layout that adapts to number of cards
    const cardSize = 'hand'
    const placeholderWidth = totalElements > 9 ? '85px' : '125px'
    const placeholderMaxWidth = totalElements > 9 ? '105px' : '145px'
    const isCompactMode = totalElements > 7
    const isUltraCompact = totalElements > 11
    
    if (isDragging) {
      // Add drop zone at the beginning
      elements.push(
        <Col key="drop-0" xs="auto" className="mb-2 d-flex justify-content-center align-items-center">
          <div style={{ 
            minWidth: placeholderWidth, 
            maxWidth: placeholderMaxWidth,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <PlaceholderCard
              position="Before card 1"
              onDrop={(e) => {
                e.preventDefault()
                onCardDrop(0)
              }}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              isCompact={isCompactMode}
              isUltraCompact={isUltraCompact}
            />
          </div>
        </Col>
      )

      // Add cards with drop zones between them
      filledCards.forEach((card, index) => {
        // Add the card
        elements.push(
          <Col key={`card-${index}`} xs="auto" className="mb-2 d-flex justify-content-center" style={{ overflow: 'visible' }}>
            <div style={{ 
              minWidth: 'auto', 
              maxWidth: 'auto', 
              position: 'relative',
              padding: '8px 8px 8px 4px', // Adequate padding to prevent badge clipping
              overflow: 'visible' // Ensure overflow is visible during drag operations
            }}>
              <Card
                card={card}
                size={cardSize}
                className="w-100"
                style={{ height: 'auto', overflow: 'visible' }}
                showMiseryIndex={false}
                showDescription={false}
                imageOnly={false}
              />
              {/* Elegant misery index badge */}
              <div 
                className="position-absolute top-0 end-0 badge bg-danger text-white rounded-circle d-flex align-items-center justify-content-center"
                style={{ 
                  width: '28px', 
                  height: '28px', 
                  transform: 'translate(-4px, 4px)', // Consistent positioning
                  fontSize: '0.7rem',
                  fontWeight: 'bold',
                  border: '2px solid rgba(255,255,255,0.3)',
                  backgroundColor: '#dc3545 !important',
                  zIndex: 1000, // Higher z-index to ensure it stays on top during drag
                  pointerEvents: 'none' // Prevent badge from interfering with drag
                }}
              >
                {card.misery_index}
              </div>
            </div>
          </Col>
        )

        // Add drop zone after this card (except for the last card)
        if (index < filledCards.length - 1) {
          elements.push(
            <Col key={`drop-${index + 1}`} xs="auto" className="mb-2 d-flex justify-content-center align-items-center">
              <div style={{ 
                minWidth: placeholderWidth, 
                maxWidth: placeholderMaxWidth,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}>
                <PlaceholderCard
                  position={`Between card ${index + 1} and ${index + 2}`}
                  onDrop={(e) => {
                    e.preventDefault()
                    onCardDrop(index + 1)
                  }}
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  isCompact={isCompactMode}
                  isUltraCompact={isUltraCompact}
                />
              </div>
            </Col>
          )
        }
      })

      // Add drop zone at the end
      elements.push(
        <Col key={`drop-${filledCards.length}`} xs="auto" className="mb-2 d-flex justify-content-center align-items-center">
          <div style={{ 
            minWidth: placeholderWidth, 
            maxWidth: placeholderMaxWidth,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <PlaceholderCard
              position={`After card ${filledCards.length}`}
              onDrop={(e) => {
                e.preventDefault()
                onCardDrop(filledCards.length)
              }}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              isCompact={isCompactMode}
              isUltraCompact={isUltraCompact}
            />
          </div>
        </Col>
      )
    } else {
      // Normal view - show cards or empty slots
      userCards.forEach((card, index) => {
        elements.push(
          <Col key={index} xs="auto" className="mb-6  d-flex justify-content-center" style={{ overflow: 'visible' }}>
            <div style={{ 
              minWidth: 'auto', 
              maxWidth: 'auto', 
              position: 'relative',
              padding: card ? '8px 8px 4px 8px' : '0', // Balanced padding to prevent badge clipping
              overflow: 'visible' // Ensure overflow is visible during drag operations
            }}>
              {card ? (
                <>
                  <Card
                    card={card}
                    size={cardSize}
                    className="w-100"
                    style={{
                      height: 'auto',
                      overflow: 'visible'
                    }}
                    showMiseryIndex={false}
                    showDescription={false}
                    imageOnly={false}
                  />
                  {/* Elegant misery index badge */}
                  <div 
                    className="position-absolute top-0 end-0 badge bg-danger text-white rounded-circle d-flex align-items-center justify-content-center"
                    style={{ 
                      width: '28px', 
                      height: '28px', 
                      transform: 'translate(-4px, 4px)', // Consistent positioning
                      fontSize: '0.7rem',
                      fontWeight: 'bold',
                      border: '2px solid rgba(255,255,255,0.3)',
                      backgroundColor: '#dc3545 !important',
                      zIndex: 1000, // Higher z-index to ensure it stays on top during drag
                      pointerEvents: 'none' // Prevent badge from interfering with drag
                    }}
                  >
                    {card.misery_index}
                  </div>
                </>
              ) : (
                <PlaceholderCard
                  position={index + 1}
                  onDrop={(e) => {
                    e.preventDefault()
                    onCardDrop(index)
                  }}
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  isCompact={isCompactMode}
                  isUltraCompact={isUltraCompact}
                />
              )}
            </div>
          </Col>
        )
      })
    }

    return elements
  }

  return (
    <div className="h-100 d-flex flex-column mt-4 pt-2">
      <h5 className="text-center mb-2 text-white-50 game-title">{title}</h5>
      <div className="flex-grow-1 d-flex align-items-center justify-content-center">
        <div className="card-container-center">
          <Row 
            className={`g-1 align-items-center ${isDragging ? 'expanded-hand' : ''}`} 
            style={{ 
              flexWrap: 'nowrap', 
              overflowX: 'visible', // Changed to visible to prevent clipping
              overflowY: 'visible', // Changed to visible to prevent clipping
              scrollbarWidth: 'thin',
              scrollbarColor: 'rgba(255, 255, 255, 0.3) transparent',
              paddingBottom: '15px', // Increased padding to accommodate badges
              paddingTop: '10px', // Added top padding for badges
              paddingLeft: '10px', // Increased padding
              paddingRight: '10px', // Increased padding
              marginLeft: '0',
              marginRight: '0',
              // Ensure proper scrolling on mobile and small screens
              WebkitOverflowScrolling: 'touch',
              // Reduce gap further when many cards
              gap: userCards.filter(card => card !== null).length >= 5 ? '0.15rem' : '0.3rem',
              // Center the content when it doesn't overflow
              justifyContent: 'center',
              // Make sure it can expand to fit content
              minWidth: 'fit-content',
              width: 'auto'
            }}
            onWheel={(e) => {
              // Enable horizontal scrolling with mouse wheel
              const container = e.currentTarget;
              if (container.scrollWidth > container.clientWidth) {
                e.preventDefault();
                container.scrollLeft += e.deltaY;
              }
            }}
          >
            {createDropZones()}
          </Row>
        </div>
      </div>
      
      {/* Add custom scrollbar styles and responsive improvements */}
      <style>{`
        /* Card container centering wrapper */
        .card-container-center {
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: fit-content;
          overflow: visible; /* Ensure badges don't get clipped */
        }
        
        .row::-webkit-scrollbar {
          height: 8px;
        }
        .row::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
        }
        .row::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 4px;
        }
        .row::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.5);
        }
        
        /* Responsive improvements */
        @media (max-width: 767px) {
          .row {
            padding-left: 6px !important;
            padding-right: 6px !important;
            gap: 0.1rem !important;
          }
        }
        
        @media (max-width: 575px) {
          .row {
            padding-left: 8px !important;
            padding-right: 8px !important;
            gap: 0.08rem !important;
          }
        }
        
        /* Ensure proper centering for the Row component */
        .row {
          display: flex !important;
          justify-content: center !important;
          align-items: center !important;
          flex-shrink: 0;
          width: fit-content;
          max-width: 100%;
        }
        
        /* When dragging and content overflows, maintain center alignment */
        .expanded-hand {
          justify-content: center !important;
        }
        
        /* When content is smaller than container, center it perfectly */
        @media (min-width: 1200px) {
          .card-container-center {
            justify-content: center;
          }
        }
      `}</style>
    </div>
  )
}

export default CardHand
