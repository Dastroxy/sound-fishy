import { motion } from 'framer-motion';
import FishCard from './FishCard';
import { Player } from '../types/game';

export default function GuessingPhase({ game }: { game: any }) {
  const { gameState, sessionId } = game;
  const isGuesser = gameState?.currentGuesserId === sessionId;
  const guesser = gameState?.players[gameState?.currentGuesserId] as Player;
  const fishPlayers = Object.values(gameState?.players ?? {}).filter(
    (p: any) => p.id !== gameState?.currentGuesserId
  ) as Player[];
  const unflippedCount = fishPlayers.filter(p => !p.fishFlipped).length;
  const flippedCount = fishPlayers.filter(p => p.fishFlipped).length;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <div className="text-center mb-6">
          <div className="text-5xl mb-2 animate-wiggle inline-block">🔍</div>
          <h2 className="font-fishy text-fish-gold text-4xl goofy-text">
            {isGuesser ? "Sort the fishies!" : `${guesser?.name} is guessing!`}
          </h2>
          <p className="text-ocean-foam font-body mt-1">
            {isGuesser
              ? 'Tap a fish to flip it over. Stop whenever you want to bank points!'
              : 'Watch the guesser try to sniff out the red herrings...'}
          </p>
        </div>

        {/* Question reminder */}
        <div className="bg-ocean-mid rounded-2xl p-4 mb-6 border border-ocean-light text-center">
          <p className="text-ocean-light text-sm font-body uppercase tracking-wide">The question was</p>
          <p className="font-fishy text-ocean-foam text-xl">{gameState?.currentQuestion?.question}</p>
        </div>

        {/* Fish cards grid */}
        <div className="grid grid-cols-2 gap-4 mb-6 sm:grid-cols-3">
          {fishPlayers.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ scale: 0, rotate: Math.random() * 20 - 10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: i * 0.1, type: 'spring' }}
            >
              <FishCard
                player={p}
                isGuesser={isGuesser}
                onFlip={() => game.flipFish(p.id)}
                revealToOwner={p.id === sessionId}
              />
            </motion.div>
          ))}
        </div>

        {/* Guesser actions */}
        {isGuesser && (
          <div className="flex gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={game.bankPoints}
              className="flex-1 bg-seaweed text-white font-fishy text-xl py-4 rounded-2xl shadow-xl"
            >
              🏦 Bank {flippedCount} pt{flippedCount !== 1 ? 's' : ''}!
            </motion.button>
          </div>
        )}

        {/* Score preview (only for non-guesser) */}
        {!isGuesser && (
          <div className="bg-ocean-mid rounded-2xl p-4 text-center border border-ocean-light">
            <p className="text-ocean-foam font-body">
              🐠 {unflippedCount} fish remaining on the table
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
