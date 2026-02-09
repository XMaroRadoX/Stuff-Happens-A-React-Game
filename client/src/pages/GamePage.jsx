import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button, Spinner, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useGameContext } from '../context/GameContext';
import CardCarousel from '../components/game/CardCarousel';
import CardHand from '../components/game/CardHand';
import GameStats from '../components/game/GameStats';
import GameOverScreen from '../components/game/GameOverScreen';

const GamePage = () => {
  const [draggedCard, setDraggedCard] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    gameState,
    currentCard,
    userCards,
    trashCards,
    timer,
    setTimer,
    roundResult,
    gameOver,
    loading,
    initializeGame,
    startRound,
    submitGuess,
    discardCard,
    endCurrentGame,
    setRoundResult,
  } = useGameContext();

  // Don't automatically initialize game in GamePage - this should be done from HomePage
  useEffect(() => {
    if (!gameState && !loading) {
      // User navigated directly to /game URL - redirect to home
      navigate('/');
    }
  }, [gameState, loading, navigate]);

  useEffect(() => {
    if (currentCard && timer > 0 && !roundResult) {
      const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
      return () => clearInterval(interval);
    } else if (timer === 0 && currentCard && !roundResult) {
      handleTimeOut();
    }
  }, [timer, currentCard, roundResult, setTimer]);

  // Removed automatic navigation for demo games - users should manually click buttons to continue

  const handleTimeOut = async () => {
    await discardCard();
  };

  const handleNextRound = () => {
    setRoundResult(null);
    if (!gameOver) startRound();
  };

  const handleCardDrop = async (position) => {
    if (!draggedCard || !currentCard) return;

    const result = await submitGuess(position);
    // Remove automatic transition - let user confirm manually
    // if (!result.gameWon && !result.gameLost) {
    //   setTimeout(() => {
    //     setRoundResult(null);
    //     if (!gameOver) startRound();
    //   }, 1500);
    // }

    setDraggedCard(null);
    setIsDragging(false);
  };

  const handleEndGame = async () => {
    await endCurrentGame();
    navigate('/');
  };

  const onDragStart = (e, card) => {
    setDraggedCard(card);
    setIsDragging(true);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragEnd = () => {
    setIsDragging(false);
    setDraggedCard(null);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const onDragLeave = (e) => {
    e.preventDefault();
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center h-100">
        <Spinner animation="border" variant="white" />
      </Container>
    );
  }

  if (!gameState) {
    return (
      <Container className="d-flex flex-column justify-content-center align-items-center h-100">
        <Alert variant="warning" className="text-center">
          <h5>Game Not Initialized</h5>
          <p>Failed to initialize the game. This could be due to server connectivity issues.</p>
          <Button variant="primary" onClick={() => window.location.reload()}>Try Again</Button>
        </Alert>
      </Container>
    );
  }

  if (gameOver) {
    return (
      <GameOverScreen
        user={user}
        userCards={userCards}
        trashCards={trashCards}
        navigate={navigate}
        handleEndGame={handleEndGame}
        gameState={gameState}
        initializeGame={initializeGame}
      />
    );
  }

  return (
    <Container fluid className="position-relative vh-100 py-2 d-flex flex-column" style={{ overflow: 'visible' }}>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <Button variant="danger" onClick={handleEndGame} size="sm">End Game</Button>
        <GameStats
          user={user}
          userCards={userCards}
          trashCards={trashCards}
          timer={timer}
          gameState={gameState}
        />
      </div>

      <div className="mb-3" style={{ height: '300px' }}>
        <CardCarousel
          currentCard={currentCard}
          roundResult={roundResult}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onNextRound={handleNextRound}
          onStartRound={startRound}
        />
      </div>

      <div className="flex-grow-1 d-flex flex-column" style={{ minHeight: '260px', maxHeight: '300px', overflow: 'visible' }}>
        <CardHand
          userCards={userCards}
          onCardDrop={handleCardDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          isDragging={isDragging}
        />
      </div>
    </Container>
  );
};

export default GamePage;
