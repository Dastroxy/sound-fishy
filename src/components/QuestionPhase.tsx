import { motion } from 'framer-motion';

export default function QuestionPhase({ game }: { game: any }) {
  const { gameState, sessionId } = game;
  const isGuesser = gameState?.currentGuesserId === sessionId;
  const guesser = gameState?.players[gameState?.currentGuesserId];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-12">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 150 }}
        className="text-center max-w-lg w-full"
      >
        <div className="text-7xl mb-4 animate-wiggle inline-block">🃏</div>
        <h2 className="font-fishy text-fish-gold text-4xl goofy-text mb-2">
          Round {gameState.roundNumber} of {gameState.totalRounds}
        </h2>

        <div className="bg-ocean-mid rounded-3xl p-8 border-2 border-fish-gold shadow-2xl mb-6">
          {isGuesser ? (
            <>
              <div className="text-5xl mb-4">🎣</div>
              <p className="font-fishy text-fish-gold text-3xl mb-3">
                You're the Guesser!
              </p>
              <p className="text-ocean-foam text-lg font-body mb-2">
                Draw a question card. Hold it up so everyone else can read it — <span className="text-fish-gold font-bold">keep the blue answer facing away from you!</span>
              </p>
              <p className="text-ocean-foam text-sm font-body opacity-70">
                When ready, hit the button below to start the round.
              </p>
            </>
          ) : (
            <>
              <div className="text-5xl mb-4">{guesser?.emoji}</div>
              <p className="font-fishy text-ocean-foam text-2xl mb-3">
                <span className="text-fish-gold">{guesser?.name}</span> is the Guesser!
              </p>
              <p className="text-ocean-foam font-body">
                They're drawing a question card now. Get ready to craft your sneaky answer! 🐟
              </p>
            </>
          )}
        </div>

        {isGuesser ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={async () => {
              try {
                await game.dealRound();
              } catch (e) {
                console.error('dealRound error:', e);
              }
            }}
            className="bg-coral text-white font-fishy text-2xl py-4 px-10 rounded-3xl shadow-xl pulse-glow w-full"
          >
            I've Got My Card — Deal the Fish! 🃏🐟
          </motion.button>
        ) : (
          <p className="text-ocean-foam animate-pulse font-body text-lg">
            ⏳ Waiting for <span className="text-fish-gold font-bold">{guesser?.name}</span> to draw...
          </p>
        )}
      </motion.div>
    </div>
  );
}
