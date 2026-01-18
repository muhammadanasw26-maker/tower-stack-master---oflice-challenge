
import React, { useState, useEffect, useCallback, useRef } from 'react';
import GameCanvas from './components/GameCanvas';
import UIOverlay from './components/UIOverlay';
import { GameState } from './types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);

  // Load best score
  useEffect(() => {
    const saved = localStorage.getItem('tower_stack_best_score');
    if (saved) setBestScore(parseInt(saved, 10));
  }, []);

  const handleGameOver = useCallback((finalScore: number) => {
    setGameState(GameState.GAME_OVER);
    setScore(finalScore);
    if (finalScore > bestScore) {
      setBestScore(finalScore);
      localStorage.setItem('tower_stack_best_score', finalScore.toString());
    }
  }, [bestScore]);

  const startGame = () => {
    setGameState(GameState.PLAYING);
    setScore(0);
  };

  const handleInteraction = () => {
    if (gameState === GameState.START || gameState === GameState.GAME_OVER) {
      startGame();
    }
  };

  return (
    <div 
      className="relative w-full h-full overflow-hidden bg-slate-900"
      onPointerDown={handleInteraction}
      tabIndex={0}
      onKeyDown={(e) => {
          if (e.code === 'Space') handleInteraction();
      }}
    >
      <GameCanvas 
        gameState={gameState} 
        onGameOver={handleGameOver} 
        onScoreUpdate={setScore}
      />
      
      <UIOverlay 
        gameState={gameState} 
        score={score} 
        bestScore={bestScore} 
        onStart={startGame} 
      />
    </div>
  );
};

export default App;
