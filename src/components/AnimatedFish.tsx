import { useEffect, useState } from 'react';

const FISH_EMOJIS = ['🐟', '🐠', '🐡', '🦈', '🐙', '🦑', '🦐', '🦀'];

interface SwimmingFish {
  id: number;
  emoji: string;
  top: string;
  duration: number;
  delay: number;
  scale: number;
  flipped: boolean;
}

export default function AnimatedFish() {
  const [fishList, setFishList] = useState<SwimmingFish[]>([]);

  useEffect(() => {
    const fish = Array.from({ length: 6 }, (_, i) => ({
      id: i,
      emoji: FISH_EMOJIS[Math.floor(Math.random() * FISH_EMOJIS.length)],
      top: `${5 + Math.random() * 85}%`,
      duration: 8 + Math.random() * 10,
      delay: Math.random() * -15,
      scale: 0.5 + Math.random() * 1.2,
      flipped: Math.random() > 0.5,
    }));
    setFishList(fish);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {fishList.map(f => (
        <div
          key={f.id}
          className="absolute text-3xl"
          style={{
            top: f.top,
            transform: `scale(${f.scale}) ${f.flipped ? 'scaleX(-1)' : ''}`,
            animation: `swimLeft ${f.duration}s linear ${f.delay}s infinite`,
            opacity: 0.15,
          }}
        >
          {f.emoji}
        </div>
      ))}
    </div>
  );
}
