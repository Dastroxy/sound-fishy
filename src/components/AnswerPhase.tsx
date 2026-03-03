import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function AnswerPhase({ game }: { game: any }) {
  const { gameState, sessionId, myPlayer } = game;
  const [answer, setAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);
  const isGuesser = gameState?.currentGuesserId === sessionId;
  const question = gameState?.currentQuestion;
  const allAnswered = Object.values(gameState?.players ?? {})
    .filter((p: any) => p.id !== gameState?.currentGuesserId)
    .every((p: any) => p.hasSubmittedAnswer);

  useEffect(() => {
    if (!gameState?.timerStart) return;
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - gameState.timerStart) / 1000);
      const left = Math.max(0, gameState.timerDuration - elapsed);
      setTimeLeft(left);
      if (left === 0 && !myPlayer?.hasSubmittedAnswer && !isGuesser) {
        game.submitAnswer(answer || '...no idea 🤷');
      }
    }, 500);
    return () => clearInterval(interval);
  }, [gameState?.timerStart]);

  const handleSubmit = () => {
    if (!answer.trim()) return;
    game.submitAnswer(answer.trim());
  };

  const isKipper = myPlayer?.fishType === 'kipper';

  const fishTypeLabel = isKipper
    ? '🐟 TRUE BLUE KIPPER'
    : '🔴 RED HERRING';

  const fishInstruction = isKipper
    ? 'Give the TRUE answer above — but make it sound suspicious!'
    : 'The true answer is shown above. Make up a convincing LIE instead!';

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-12">
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-lg"
      >
        {/* Timer */}
        <div className="mb-4">
          <div className="flex justify-between text-ocean-foam text-sm mb-1 font-body">
            <span>Time to answer!</span>
            <span className={timeLeft <= 5 ? 'text-fish-red animate-pulse font-bold' : ''}>
              {timeLeft}s
            </span>
          </div>
          <div className="bg-ocean-deep rounded-full overflow-hidden">
            <div
              className="timer-bar"
              style={{ width: `${(timeLeft / 30) * 100}%` }}
            />
          </div>
        </div>

        {/* Question card */}
        <motion.div
          initial={{ rotateY: -90 }}
          animate={{ rotateY: 0 }}
          transition={{ type: 'spring', stiffness: 100 }}
          className="bg-fish-blue rounded-3xl p-6 mb-6 shadow-2xl border-4 border-ocean-foam"
        >
          <p className="text-xs text-ocean-deep font-bold uppercase tracking-widest mb-2">
            🃏 Question
          </p>
          <p className="font-fishy text-ocean-deep text-2xl leading-snug">
            {question?.question}
          </p>

          {/* Show true answer to ALL fish players (both kipper and herrings) */}
          {!isGuesser && (
            <div className="mt-4 bg-ocean-deep rounded-2xl p-3">
              <p className="text-xs text-ocean-foam font-bold uppercase tracking-widest">
                ✅ True Answer (only you see this)
              </p>
              <p className="text-fish-gold font-fishy text-xl mt-1">{question?.answer}</p>
            </div>
          )}
        </motion.div>

        {isGuesser ? (
          <div className="bg-ocean-mid rounded-3xl p-6 border-2 border-ocean-light text-center">
            <div className="text-5xl mb-3">🙈</div>
            <p className="font-fishy text-fish-gold text-2xl mb-2">Look away! You're the guesser.</p>
            <p className="text-ocean-foam font-body">Everyone else is cooking up their answers...</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {Object.values(gameState.players)
                .filter((p: any) => p.id !== sessionId)
                .map((p: any) => (
                  <span key={p.id} className={`text-2xl ${p.hasSubmittedAnswer ? 'opacity-100' : 'opacity-30'}`}>
                    {p.emoji}
                  </span>
                ))}
            </div>
            {allAnswered && (
              <p className="mt-3 text-seaweed font-bold animate-pulse">
                ✅ All answers in! Moving to guessing...
              </p>
            )}
          </div>
        ) : (
          <>
            {/* Fish role reveal */}
            {!myPlayer?.hasSubmittedAnswer && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl p-4 mb-4 text-center border-2 ${
                  isKipper
                    ? 'bg-fish-blue border-fish-blue text-ocean-deep'
                    : 'bg-fish-red border-fish-red text-white'
                }`}
              >
                <p className="font-fishy text-xl">{fishTypeLabel}</p>
                <p className="text-sm font-body mt-1">{fishInstruction}</p>
              </motion.div>
            )}

            {myPlayer?.hasSubmittedAnswer ? (
              <div className="bg-seaweed rounded-3xl p-6 text-center border-2 border-seaweed">
                <div className="text-4xl mb-2">✅</div>
                <p className="font-fishy text-white text-2xl">Answer submitted!</p>
                <p className="text-white font-body mt-1 opacity-80">Waiting for others... 🐠</p>
              </div>
            ) : (
              <div>
                <textarea
                  value={answer}
                  onChange={e => setAnswer(e.target.value)}
                  placeholder={
                    isKipper
                      ? 'Type the true answer, but make it sound sus... 🐟'
                      : 'Type your sneaky lie here... 🔴'
                  }
                  maxLength={120}
                  rows={3}
                  className="w-full bg-ocean-deep text-ocean-foam rounded-2xl px-4 py-3 text-lg mb-4 border-2 border-ocean-light focus:border-fish-gold outline-none font-body resize-none"
                />
                <button
                  onClick={handleSubmit}
                  disabled={!answer.trim()}
                  className="w-full bg-fish-gold text-ocean-deep font-fishy text-2xl py-3 rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-transform disabled:opacity-50"
                >
                  Cast My Line! 🎣
                </button>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
