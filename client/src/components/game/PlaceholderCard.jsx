
const PlaceholderCard = ({ position, onDrop, onDragOver, onDragLeave, isCompact = false, isUltraCompact = false }) => {
  // Adjust sizes based on compact mode and screen size
  const isSmallScreen = window.innerWidth < 768
  
  let height, fontSize, textSize, smallTextSize, width
  
  if (isUltraCompact) {
    // Ultra compact for 6+ cards
    height = isSmallScreen ? '80px' : '100px'
    width = isSmallScreen ? '50px' : '70px'
    fontSize = '0.7rem'
    textSize = '0.45rem'
    smallTextSize = '0.35rem'
  } else if (isCompact) {
    // Compact for 5+ cards
    height = isSmallScreen ? '100px' : '120px'
    width = isSmallScreen ? '70px' : '90px'
    fontSize = '0.9rem'
    textSize = '0.55rem'
    smallTextSize = '0.45rem'
  } else {
    // Normal size
    height = isSmallScreen ? '120px' : '150px'
    width = isSmallScreen ? '100px' : '120px'
    fontSize = '1.1rem'
    textSize = '0.65rem'
    smallTextSize = '0.5rem'
  }
  
  return (
    <div
      className="h-100 rounded-4 border-3 border-dashed border-light drop-zone d-flex flex-column align-items-center justify-content-center"
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      style={{ 
        minHeight: height, 
        maxHeight: height,
        width: width,
        minWidth: width,
        maxWidth: width,
        cursor: 'copy', 
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        transition: 'all 0.3s ease',
        backdropFilter: 'blur(5px)'
      }}
    >
      <div className="text-center">
        <div className="mb-1" style={{ fontSize: fontSize }}>
          {position.toString().includes('Before') ? '⬅️' : 
           position.toString().includes('Between') ? '⬇️' : 
           position.toString().includes('After') ? '➡️' : '📍'}
        </div>
        <h6 className="text-white mb-1" style={{ fontSize: textSize }}>Drop Here</h6>
        <small className="text-white-50" style={{ fontSize: smallTextSize }}>
          {position.toString().length > 15 ? 
            position.toString().replace('Between card ', '').replace(' and ', '-') : 
            `Pos ${position}`}
        </small>
      </div>
    </div>
  )
}

export default PlaceholderCard
