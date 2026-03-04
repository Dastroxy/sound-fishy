import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function AnswerPhase({ game }: { game: any }) {
  const { gameState, sessionId, myPlayer } = game;
  const [answer, setAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);
  const isGuesser = gameState?.currentGuesserId === sessionId;
  const question = gameState?.currentQuestion;
  const isKipper = myPlayer?.fishType === 'kipper';
  const allAnswered = Object.values(gameState?.players ?? {})
    .filter((p: any) => p.id !== gameState?.currentGuesserId)
    .every((p: any) => p.hasSubmittedAnswer);

  // Kipper auto-submits the true answer immediately
  useEffect(() => {
    if (!isGuesser && isKipper && question?.answer && !myPlayer?.hasSubmittedAnswer) {
      game.submitAnswer(question.answer);
    }
  }, [isKipper, question?.answer]);

  // Timer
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

          {/* True answer visible to all fish players */}
          {!isGuesser && (
            <div className="mt-4 bg-ocean-deep rounded-2xl p-3">
              <p className="text-xs text-ocean-foam font-bold uppercase tracking-widest">
                ✅ True Answer (only you see this)
              </p>
              <p className="text-fish-gold font-fishy text-xl mt-1">{question?.answer}</p>
            </div>
          )}
        </motion.div>

        {/* Guesser view */}
        {isGuesser && (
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
        )}

        {/* Kipper view — no input box, just waiting screen */}
        {!isGuesser && isKipper && (
          <div className="bg-fish-blue rounded-3xl p-6 border-4 border-fish-blue text-center shadow-2xl">
            <div className="text-5xl mb-3 animate-bobble inline-block">🐟</div>
            <p className="font-fishy text-ocean-deep text-2xl mb-2">You're the True Blue Kipper!</p>
            <p className="text-ocean-deep font-body text-sm mb-4">
              Your answer has been automatically submitted. Sit tight and look innocent... 😇
            </p>
            <div className="bg-ocean-deep rounded-2xl px-4 py-3">
              <p className="text-xs text-ocean-foam uppercase tracking-widest font-bold mb-1">
                Your submitted answer
              </p>
              <p className="text-fish-gold font-fishy text-xl">"{question?.answer}"</p>
            </div>
          </div>
        )}

        {/* Red Herring view — textarea to type lie */}
        {!isGuesser && !isKipper && (
          <>
            {!myPlayer?.hasSubmittedAnswer ? (
              <>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl p-4 mb-4 text-center border-2 bg-fish-red border-fish-red text-white"
                >
                  <p className="font-fishy text-xl">🔴 RED HERRING</p>
                  <p className="text-sm font-body mt-1">
                    The true answer is shown above. Make up a convincing LIE instead!
                  </p>
                </motion.div>
                <textarea
                  value={answer}
                  onChange={e => setAnswer(e.target.value)}
                  placeholder="Type your sneaky lie here... 🔴"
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
              </>
            ) : (
              <div className="bg-seaweed rounded-3xl p-6 text-center border-2 border-seaweed">
                <div className="text-4xl mb-2">✅</div>
                <p className="font-fishy text-white text-2xl">Answer submitted!</p>
                <p className="text-white font-body mt-1 opacity-80">Waiting for others... 🐠</p>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
