import { motion } from 'framer-motion';
import { Player } from '../types/game';

export default function ScoreBoard({ game, roundEnd }: { game: any; roundEnd: boolean }) {
  const { gameState, sessionId } = game;
  const players = Object.values(gameState?.players ?? {}).sort(
    (a: any, b: any) => b.score - a.score
  ) as Player[];
  const lastRound = gameState?.roundScoreLog?.[gameState.roundScoreLog.length - 1];
  const isHost = gameState?.hostId === sessionId;

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-12">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120 }}
        className="w-full max-w-lg"
      >
        <div className="text-center mb-8">
          <div className="text-7xl mb-3 animate-splashIn inline-block">
            {roundEnd ? '🎉' : '🏆'}
          </div>
          <h2 className="font-fishy text-fish-gold text-5xl goofy-text">
            {roundEnd ? `Round ${gameState.roundNumber} Done!` : 'Game Over, Fish Face!'}
          </h2>
          {lastRound && (
            <p className="text-ocean-foam font-body mt-2">
              Guesser was <span className="text-fish-gold font-bold">{lastRound.guesserName}</span>
            </p>
          )}
        </div>

        {/* Round scores */}
        {lastRound && (
          <div className="bg-ocean-mid rounded-2xl p-4 mb-6 border border-ocean-light">
            <p className="font-fishy text-ocean-foam text-xl mb-3 text-center">This Round 🎣</p>
            {Object.entries(lastRound.scores).map(([id, pts]: any) => {
              const p = gameState.players[id];
              return (
                <div key={id} className="flex justify-between items-center py-1">
                  <span className="text-ocean-foam font-body">
                    {p?.emoji} {p?.name}
                  </span>
                  <span className={`font-fishy text-xl ${pts > 0 ? 'text-seaweed' : 'text-fish-red'}`}>
                    {pts > 0 ? `+${pts}` : pts} 🐠
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Overall leaderboard */}
        <div className="bg-ocean-mid rounded-2xl p-4 mb-8 border-2 border-fish-gold">
          <p className="font-fishy text-fish-gold text-2xl mb-4 text-center">
            {roundEnd ? '📊 Standings' : '🏆 Final Scores'}
          </p>
          {players.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              className={`flex items-center gap-3 py-2 px-3 rounded-xl mb-1 ${
                p.id === sessionId ? 'bg-ocean-deep' : ''
              }`}
            >
              <span className="text-2xl">{medals[i] ?? '🐟'}</span>
              <span className="text-2xl">{p.emoji}</span>
              <span className="font-body font-bold text-ocean-foam flex-1">{p.name}</span>
              <span className="font-fishy text-fish-gold text-2xl">{p.score}</span>
            </motion.div>
          ))}
        </div>

        {/* Round end — next round controls */}
        {roundEnd && isHost && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={game.nextRound}
            className="w-full bg-fish-gold text-ocean-deep font-fishy text-2xl py-4 rounded-3xl shadow-xl pulse-glow"
          >
            Next Round! 🚀
          </motion.button>
        )}
        {roundEnd && !isHost && (
          <p className="text-center text-ocean-foam animate-pulse font-body">
            ⏳ Waiting for Captain to start next round...
          </p>
        )}

        {/* Game end — restart controls */}
        {!roundEnd && (
          <div className="text-center">
            <div className="text-6xl mb-4 animate-wiggle inline-block">🎊</div>
            <p className="font-fishy text-fish-gold text-3xl mb-2">
              {players[0]?.name} wins! 🐟
            </p>
            <p className="text-ocean-foam font-body mb-6 opacity-70">
              Same crew, fresh game!
            </p>
            {isHost ? (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={game.restartGame}
                className="bg-fish-gold text-ocean-deep font-fishy text-2xl py-4 px-10 rounded-3xl shadow-xl pulse-glow"
              >
                Play Again! 🔄
              </motion.button>
            ) : (
              <p className="text-ocean-foam animate-pulse font-body">
                ⏳ Waiting for Captain to restart...
              </p>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
