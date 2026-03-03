export type FishType = 'kipper' | 'herring';
export type GamePhase =
  | 'lobby'
  | 'waiting'
  | 'question'
  | 'answering'
  | 'guessing'
  | 'roundEnd'
  | 'gameEnd';

export interface Player {
  id: string;
  name: string;
  emoji: string;
  score: number;
  isReady: boolean;
  answer?: string;
  fishType?: FishType;
  fishFlipped?: boolean;
  hasSubmittedAnswer?: boolean;
}

export interface Question {
  id: string;
  question: string;
  answer: string;
}

export interface GameState {
  id: string;
  phase: GamePhase;
  players: Record<string, Player>;
  currentGuesserId: string | null;
  currentQuestion: Question | null;
  roundNumber: number;
  totalRounds: number;
  guesserOrder: string[];
  timerStart: number | null;
  timerDuration: number;
  hostId: string;
  usedQuestionIds: string[];
  roundScoreLog: RoundScore[];
}

export interface RoundScore {
  round: number;
  guesserName: string;
  scores: Record<string, number>;
}
