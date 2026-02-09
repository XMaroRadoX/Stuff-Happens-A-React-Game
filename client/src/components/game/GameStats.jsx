
const GameStats = ({ user, userCards, trashCards, timer, gameState }) => {
  const cardsWon = userCards.filter(card => card !== null).length;
  
  // Check if this is a demo game
  const isDemo = gameState?.gameType === 'demo';
  
  let winCondition, maxMistakes;
  if (isDemo) {
    // Demo games: start with 3, win when you get 4 total (1 correct guess)
    winCondition = 4;
    maxMistakes = 1; // Demo games end after first wrong guess
  } else {
    // Regular games
    winCondition = user ? 6 : 4;
    maxMistakes = user ? 3 : 1;
  }

  return (
    <div className="d-flex gap-3 align-items-center">
      <div className="bg-dark bg-opacity-75 text-white px-3 py-2 rounded-pill border border-light border-opacity-25">
        <span className="fw-bold text-success me-2">{cardsWon}</span>
        <small>Won</small>
        <span className="mx-2">|</span>
        <span className={`fw-bold me-2 ${trashCards.length >= maxMistakes ? 'text-danger' : 'text-danger'}`}>
          {trashCards.length}
        </span>
        <small>Lost</small>
        <span className="mx-2">|</span>
        <small>Goal: </small>
        <span className="fw-bold text-info">{winCondition}</span>
        <span className="mx-2">|</span>
        <small>Max Mistakes: </small>
        <span className="fw-bold text-warning">{maxMistakes}</span>
        {trashCards.length >= maxMistakes - 1 && (
          <span className="ms-2 badge bg-danger">⚠️ {user ? 'Last chance!' : 'Game Over on Next!'}</span>
        )}
      </div>

      <div className={`bg-dark bg-opacity-75 text-white px-3 py-2 rounded-pill border border-light border-opacity-25 ${timer <= 10 ? 'timer-warning' : ''}`}>
        <div className="d-flex align-items-center gap-2">
          <span className="fw-bold" style={{ 
            color: timer <= 10 ? '#ff6b6b' : timer <= 20 ? '#ffd93d' : '#51cf66',
            fontSize: '1.1rem'
          }}>
            ⏱️ {timer}s
          </span>
          <div 
            className="bg-secondary rounded-pill overflow-hidden"
            style={{ width: '60px', height: '6px' }}
          >
            <div 
              className="h-100"
              style={{ 
                width: `${(timer / 30) * 100}%`,
                backgroundColor: timer <= 10 ? '#ff6b6b' : timer <= 20 ? '#ffd93d' : '#51cf66',
                transition: 'all 0.3s ease'
              }}
            />
          </div>
          {timer <= 10 && (
            <span className="badge bg-warning text-dark ms-1">Hurry!</span>
          )}
        </div>
      </div>

      <div className="bg-dark bg-opacity-75 text-white px-3 py-2 rounded-pill border border-light border-opacity-25">
        <small>Round: </small>
        <span className="fw-bold text-warning">{gameState?.current_round || 1}</span>
      </div>
    </div>
  );
};

export default GameStats;
