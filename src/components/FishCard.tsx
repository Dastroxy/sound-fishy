import { motion } from 'framer-motion';
import { Player } from '../types/game';

interface Props {
  player: Player;
  isGuesser: boolean;
  onFlip: () => void;
  revealToOwner: boolean;
}

export default function FishCard({ player, isGuesser, onFlip, revealToOwner }: Props) {
  const canFlip = isGuesser && !player.fishFlipped;
  const isKipper = player.fishType === 'kipper';

  return (
    <div className={`fish-card ${player.fishFlipped ? 'flipped' : ''}`} style={{ height: '200px' }}>
      <div className="fish-card-inner">
        {/* Front: face down */}
        <div className="fish-card-front bg-ocean-mid rounded-2xl flex flex-col items-center justify-center border-2 border-ocean-light shadow-xl p-3">
          <div className="text-4xl mb-1">{player.emoji}</div>
          <p className="font-body text-ocean-foam text-sm font-bold text-center">{player.name}</p>

          {/* Answer — bigger and highlighted */}
          {!player.fishFlipped && (
            <div className="mt-2 w-full bg-ocean-deep border-2 border-fish-gold rounded-xl px-3 py-2">
              <p className="text-fish-gold font-fishy text-base text-center leading-snug break-words">
                "{player.answer || '...'}"
              </p>
            </div>
          )}

          {/* Flip button — bigger */}
          {canFlip && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onFlip}
              className="mt-3 bg-coral text-white text-sm font-bold px-5 py-2 rounded-full shadow-lg hover:bg-red-400 transition-colors w-full"
            >
              Flip! 🃏
            </motion.button>
          )}

          {revealToOwner && !player.fishFlipped && (
            <div className={`mt-1 text-xs font-bold rounded-full px-2 py-0.5 ${
              isKipper ? 'bg-fish-blue text-ocean-deep' : 'bg-fish-red text-white'
            }`}>
              {isKipper ? '🐟 Kipper' : '🔴 Herring'}
            </div>
          )}
        </div>

        {/* Back: revealed */}
        <div className={`fish-card-back rounded-2xl flex flex-col items-center justify-center border-4 shadow-xl p-3 ${
          isKipper
            ? 'bg-fish-blue border-fish-blue text-ocean-deep'
            : 'bg-fish-red border-fish-red text-white'
        }`}>
          <div className="text-3xl mb-1">{isKipper ? '🐟' : '🔴'}</div>
          <p className="font-fishy text-lg text-center leading-tight">
            {isKipper ? 'TRUE BLUE KIPPER!' : 'RED HERRING!'}
          </p>
          <p className="text-xs font-bold mt-1 font-body text-center opacity-80">{player.name}</p>
        </div>
      </div>
    </div>
  );
}
