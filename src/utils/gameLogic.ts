import { Player, GameState } from '../types/game';

export function calculateRoundScores(
  players: Record<string, Player>,
  guesserId: string
): Record<string, number> {
  const scores: Record<string, number> = {};
  const playerList = Object.values(players);

  // Count fish still on the table (not flipped), excluding guesser
  const fishPlayers = playerList.filter(p => p.id !== guesserId);
  const unflippedFish = fishPlayers.filter(p => !p.fishFlipped);
  const kipper = fishPlayers.find(p => p.fishType === 'kipper');
  const kipperFlipped = kipper?.fishFlipped ?? false;
  const flippedCount = fishPlayers.filter(p => p.fishFlipped).length;

  // Initialize
  playerList.forEach(p => { scores[p.id] = 0; });

  // Guesser scoring
  const guesser = players[guesserId];
  if (guesser) {
    let guesserPoints = 0;
    if (kipperFlipped) {
      guesserPoints = 0; // hit the kipper = 0 points
    } else {
      // Count red herrings flipped (not including kipper)
      const herringsFlipped = fishPlayers.filter(
        p => p.fishFlipped && p.fishType === 'herring'
      ).length;
      guesserPoints = herringsFlipped;
      // Bonus: caught all herrings without hitting kipper
      const totalHerrings = fishPlayers.filter(p => p.fishType === 'herring').length;
      if (herringsFlipped === totalHerrings) guesserPoints += 1;
    }
    scores[guesserId] = guesserPoints;
  }

  // Fish player scoring
  fishPlayers.forEach(p => {
    if (p.fishType === 'herring') {
      // Red Herring: 1 point per fish flipped (including kipper) IF not flipped themselves
      scores[p.id] = p.fishFlipped ? 0 : flippedCount;
    } else if (p.fishType === 'kipper') {
      // Kipper: 1 point per un-flipped fish (others), ONLY if they weren't flipped
      scores[p.id] = kipperFlipped ? 0 : unflippedFish.filter(u => u.id !== p.id).length;
    }
  });

  return scores;
}

export const PLAYER_EMOJIS = ['🦈', '🐡', '🦀', '🐙', '🦑', '🦞', '🐠', '🦐', '🐟', '🐬'];

export function pickRandomEmoji(usedEmojis: string[]): string {
  const available = PLAYER_EMOJIS.filter(e => !usedEmojis.includes(e));
  return available[Math.floor(Math.random() * available.length)] || '🐟';
}
