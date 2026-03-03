import { motion } from 'framer-motion';

export default function WaitingRoom({ game }: { game: any }) {
  const { gameState, gameId, sessionId } = game;
  const players = Object.values(gameState?.players ?? {}) as any[];
  const isHost = gameState?.hostId === sessionId;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-12">
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-8"
      >
        <h2 className="font-fishy text-fish-gold text-5xl goofy-text mb-2">The Dock 🛥️</h2>
        <p className="text-ocean-foam text-xl">Waiting for sailors to arrive...</p>
        <div className="mt-4 bg-ocean-mid rounded-2xl px-8 py-3 inline-block border-2 border-fish-gold">
          <span className="text-ocean-foam text-sm font-body">Game Code: </span>
          <span className="font-fishy text-fish-gold text-3xl tracking-widest">{gameId}</span>
        </div>
        <p className="text-ocean-light text-xs mt-2">Open new tabs and join with this code!</p>
      </motion.div>

      <div className="w-full max-w-md">
        <h3 className="font-fishy text-ocean-foam text-2xl mb-4 text-center">
          🐟 Crew ({players.length})
        </h3>
        <div className="flex flex-col gap-3">
          {players.map((p: any, i: number) => (
            <motion.div
              key={p.id}
              initial={{ x: -40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              className={`flex items-center gap-4 bg-ocean-mid rounded-2xl px-5 py-3 border-2 ${
                p.id === sessionId ? 'border-fish-gold' : 'border-ocean-light'
              }`}
            >
              <span className="text-3xl animate-bobble">{p.emoji}</span>
              <span className="font-body font-bold text-ocean-foam text-lg flex-1">{p.name}</span>
              {p.id === gameState.hostId && (
                <span className="text-xs bg-fish-gold text-ocean-deep rounded-full px-2 py-1 font-bold">
                  Captain
                </span>
              )}
              {p.id === sessionId && (
                <span className="text-xs text-ocean-light">(You)</span>
              )}
            </motion.div>
          ))}
        </div>

        {isHost && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            onClick={game.startGame}
            disabled={players.length < 2}
            className="w-full mt-8 bg-fish-gold text-ocean-deep font-fishy text-2xl py-4 rounded-3xl shadow-xl hover:scale-105 active:scale-95 transition-transform disabled:opacity-40 disabled:cursor-not-allowed pulse-glow"
          >
            ⚓ Set Sail! ({players.length}/2+ players)
          </motion.button>
        )}
        {!isHost && (
          <p className="text-center text-ocean-foam mt-8 animate-pulse font-body">
            ⏳ Waiting for the Captain to start...
          </p>
        )}
      </div>
    </div>
  );
}
