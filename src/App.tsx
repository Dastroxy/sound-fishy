import { useState } from 'react';
import { useGame } from './hooks/useGame';
import Lobby from './components/Lobby';
import WaitingRoom from './components/WaitingRoom';
import QuestionPhase from './components/QuestionPhase';
import AnswerPhase from './components/AnswerPhase';
import GuessingPhase from './components/GuessingPhase';
import ScoreBoard from './components/ScoreBoard';
import AnimatedFish from './components/AnimatedFish';

export default function App() {
  const game = useGame();

  const renderPhase = () => {
    if (!game.gameId || !game.gameState) {
      return <Lobby game={game} />;
    }
    switch (game.gameState.phase) {
      case 'waiting':
        return <WaitingRoom game={game} />;
      case 'question':
        return <QuestionPhase game={game} />;
      case 'answering':
        return <AnswerPhase game={game} />;
      case 'guessing':
        return <GuessingPhase game={game} />;
      case 'roundEnd':
        return <ScoreBoard game={game} roundEnd />;
      case 'gameEnd':
        return <ScoreBoard game={game} roundEnd={false} />;
      default:
        return <Lobby game={game} />;
    }
  };

  return (
    <div className="ocean-bg">
      {/* Ambient background fish */}
      <AnimatedFish />
      {/* Bubbles */}
      <div className="fixed bottom-0 left-0 right-0 pointer-events-none overflow-hidden h-40">
        {[1,2,3,4,5].map(i => (
          <div
            key={i}
            className={`absolute bottom-0 w-3 h-3 rounded-full bg-white opacity-20 animate-bubble bubble-${i}`}
          />
        ))}
      </div>
      <div className="relative z-10 min-h-screen">
        {renderPhase()}
      </div>
    </div>
  );
}
