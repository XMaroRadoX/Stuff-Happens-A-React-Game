import { Card as BootstrapCard } from 'react-bootstrap'
import { getCardImage } from '../../api/cards'

const Card = ({ 
  card, 
  className = '', 
  showMiseryIndex = true, 
  showDescription = true,
  imageOnly = false, // show only image
  size = 'normal',
  draggable = false,
  onDragStart,
  onDragEnd,
  onClick,
  style = {}
}) => {
  if (!card) return null

  const handleDragStart = (e) => {
    if (onDragStart) {
      onDragStart(e, card)
    }
  }

  const handleDragEnd = (e) => {
    if (onDragEnd) {
      onDragEnd(e)
    }
  }

  const cardClasses = `shadow border-0 rounded-3 h-100 ${className}`

  // Improved sizing based on card size
  const cardStyles = {
    cursor: draggable ? 'grab' : onClick ? 'pointer' : 'default',
    background: 'transparent',
    border: 'none',
    borderRadius: '12px', // Restore border radius
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    minHeight: size === 'hand' ? 'auto' : size === 'small' ? '120px' : '200px',
    maxHeight: size === 'hand' ? 'auto' : size === 'small' ? '150px' : '280px',
    height: '100%',
    width: size === 'small' ? '100px' : '100%',
    maxWidth: size === 'small' ? '120px' : 'none',
    overflow: 'visible', // Changed to visible to prevent badge clipping
    ...style
  }

  // Image sizing improvements
  const imageStyles = {
    height: imageOnly ? '100%' : (size === 'hand' ? '220px' : size === 'small' ? '130px' : '160px'),
    objectFit: 'cover',
    borderRadius: imageOnly ? '16px' : '16px'
  }

  // Text sizing improvements
  const titleStyles = {
    fontSize: size === 'hand' ? '0.9rem' : size === 'small' ? '0.8rem' : '1rem',
    lineHeight: '1.2',
    fontWeight: '600'
  }

  const miseryStyles = {
    fontSize: size === 'hand' ? '0.8rem' : size === 'small' ? '0.7rem' : '0.85rem',
    fontWeight: 'bold'
  }

  return (
    <BootstrapCard 
      className={cardClasses}
      draggable={draggable}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={onClick}
      style={cardStyles}
      onMouseEnter={(e) => {
        if (draggable || onClick) {
          e.target.style.transform = 'translateY(-2px)'
          e.target.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)'
        }
      }}
      onMouseLeave={(e) => {
        if (draggable || onClick) {
          e.target.style.transform = 'translateY(0)'
          e.target.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)'
        }
      }}
    >
      <BootstrapCard.Img 
        variant="top"
        src={getCardImage(card.id)} 
        alt={card.description || card.name}
        style={imageStyles}
      />
      
      {!imageOnly && (showDescription || showMiseryIndex) && (
        <BootstrapCard.Body className={`${size === 'small' ? 'p-2' : 'p-2'} d-flex flex-column justify-content-between`} style={{ minHeight: 'auto' }}>
          {showDescription && (
            <BootstrapCard.Text 
              className="text-dark mb-1"
              style={titleStyles}
            >
              {card.description || card.name}
            </BootstrapCard.Text>
          )}
          
          {showMiseryIndex && (
            <div className="mt-auto">
              <div className="border-top pt-2">
                <div 
                  className="badge bg-danger text-white px-2 py-1"
                  style={miseryStyles}
                >
                  Misery Level: {card.misery_index || card.badLuckIndex}
                </div>
              </div>
            </div>
          )}
        </BootstrapCard.Body>
      )}
    </BootstrapCard>
  )
}

export default Card
