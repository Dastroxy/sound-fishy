import { useState } from 'react';
import { motion } from 'framer-motion';

export default function Lobby({ game }: { game: any }) {
  const [name, setName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [mode, setMode] = useState<'home' | 'create' | 'join'>('home');

  const handleCreate = async () => {
    if (!name.trim()) return;
    await game.createGame(name.trim());
  };

  const handleJoin = async () => {
    if (!name.trim() || !joinCode.trim()) return;
    await game.joinGame(joinCode.trim(), name.trim());
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-12">
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 12 }}
        className="text-center mb-8"
      >
        <div className="text-8xl mb-4 animate-bobble inline-block">🐟</div>
        <h1 className="text-6xl font-fishy text-fish-gold goofy-text mb-2">
          Sounds Fishy!
        </h1>
        <p className="text-ocean-foam text-xl font-body">
          The game of red herrings & slippery lies 🦐
        </p>
      </motion.div>

      {game.error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-fish-red text-white px-6 py-3 rounded-2xl mb-4 font-bold"
        >
          😬 {game.error}
          <button onClick={() => game.setError(null)} className="ml-3">✕</button>
        </motion.div>
      )}

      {mode === 'home' && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-4 w-full max-w-sm"
        >
          <button
            onClick={() => setMode('create')}
            className="bg-fish-gold text-ocean-deep font-fishy text-2xl py-4 px-8 rounded-3xl shadow-xl hover:scale-105 active:scale-95 transition-transform pulse-glow"
          >
            🎣 Cast a New Game
          </button>
          <button
            onClick={() => setMode('join')}
            className="bg-seaweed text-white font-fishy text-2xl py-4 px-8 rounded-3xl shadow-xl hover:scale-105 active:scale-95 transition-transform"
          >
            🌊 Jump Into a Game
          </button>
        </motion.div>
      )}

      {(mode === 'create' || mode === 'join') && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-ocean-mid rounded-3xl p-8 w-full max-w-sm shadow-2xl border-2 border-ocean-light"
        >
          <h2 className="font-fishy text-fish-gold text-3xl mb-6 text-center">
            {mode === 'create' ? '🎣 New Game' : '🌊 Join Game'}
          </h2>
          <input
            type="text"
            placeholder="Your fishy name 🐠"
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={20}
            className="w-full bg-ocean-deep text-ocean-foam rounded-2xl px-4 py-3 text-lg mb-4 border-2 border-ocean-light focus:border-fish-gold outline-none font-body"
          />
          {mode === 'join' && (
            <input
              type="text"
              placeholder="Game code (e.g. ABC123)"
              value={joinCode}
              onChange={e => setJoinCode(e.target.value.toUpperCase())}
              maxLength={6}
              className="w-full bg-ocean-deep text-ocean-foam rounded-2xl px-4 py-3 text-lg mb-4 border-2 border-ocean-light focus:border-fish-gold outline-none font-body uppercase tracking-widest"
            />
          )}
          <button
            onClick={mode === 'create' ? handleCreate : handleJoin}
            disabled={!name.trim() || (mode === 'join' && !joinCode.trim())}
            className="w-full bg-fish-gold text-ocean-deep font-fishy text-2xl py-3 rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {mode === 'create' ? 'Create! 🚀' : 'Dive In! 🤿'}
          </button>
          <button
            onClick={() => setMode('home')}
            className="w-full mt-3 text-ocean-foam text-sm hover:text-fish-gold transition-colors"
          >
            ← Back
          </button>
        </motion.div>
      )}

      <p className="text-ocean-light text-xs mt-8 opacity-60 font-body">
        Each browser tab is its own player 🪟
      </p>
    </div>
  );
}
