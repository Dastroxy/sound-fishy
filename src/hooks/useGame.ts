import { useState, useEffect, useCallback } from 'react';
import {
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  getDoc,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { GameState, Player, Question } from '../types/game';
import { QUESTIONS } from '../data/questions';
import { calculateRoundScores, pickRandomEmoji } from '../utils/gameLogic';
import { v4 as uuidv4 } from 'uuid';

const SESSION_KEY = 'sounds_fishy_session';

function getSessionId(): string {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = uuidv4();
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function useGame() {
  const [sessionId] = useState<string>(getSessionId);
  const [gameId, setGameId] = useState<string | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [myPlayer, setMyPlayer] = useState<Player | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Subscribe to game state
  useEffect(() => {
    if (!gameId) return;
    const unsub = onSnapshot(doc(db, 'games', gameId), snap => {
      if (snap.exists()) {
        const data = snap.data() as GameState;
        setGameState(data);
        setMyPlayer(data.players[sessionId] ?? null);
      }
    });
    return unsub;
  }, [gameId, sessionId]);

  const createGame = useCallback(async (playerName: string) => {
    const id = Math.random().toString(36).substring(2, 8).toUpperCase();
    const usedEmojis: string[] = [];
    const emoji = pickRandomEmoji(usedEmojis);
    const player: Player = {
      id: sessionId,
      name: playerName,
      emoji,
      score: 0,
      isReady: false,
    };
    const newGame: GameState = {
      id,
      phase: 'waiting',
      players: { [sessionId]: player },
      currentGuesserId: null,
      currentQuestion: null,
      roundNumber: 0,
      totalRounds: 0,
      guesserOrder: [],
      timerStart: null,
      timerDuration: 30,
      hostId: sessionId,
      usedQuestionIds: [],
      roundScoreLog: [],
    };
    await setDoc(doc(db, 'games', id), newGame);
    setGameId(id);
    return id;
  }, [sessionId]);

  const joinGame = useCallback(async (id: string, playerName: string) => {
    const ref = doc(db, 'games', id.toUpperCase());
    const snap = await getDoc(ref);
    if (!snap.exists()) { setError('Game not found! Check the code. 🐟'); return; }
    const data = snap.data() as GameState;
    if (data.phase !== 'waiting') { setError('Game already started! 🚀'); return; }
    const usedEmojis = Object.values(data.players).map((p: any) => p.emoji);
    const emoji = pickRandomEmoji(usedEmojis);
    const player: Player = {
      id: sessionId,
      name: playerName,
      emoji,
      score: 0,
      isReady: false,
    };
    await updateDoc(ref, { [`players.${sessionId}`]: player });
    setGameId(id.toUpperCase());
  }, [sessionId]);

  const startGame = useCallback(async () => {
    if (!gameId) return;

    const ref = doc(db, 'games', gameId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const freshState = snap.data() as GameState;

    const playerIds = Object.keys(freshState.players);
    if (playerIds.length < 2) { setError('Need at least 2 players! 🐠'); return; }

    const totalRounds = playerIds.length <= 5
      ? playerIds.length * 2
      : playerIds.length;

    const times = playerIds.length <= 5 ? 2 : 1;
    const guesserOrder: string[] = [];
    for (let t = 0; t < times; t++) {
      const shuffled = [...playerIds].sort(() => Math.random() - 0.5);
      guesserOrder.push(...shuffled);
    }

    await updateDoc(ref, {
      phase: 'question',
      totalRounds,
      roundNumber: 1,
      guesserOrder,
      currentGuesserId: guesserOrder[0],
    });
  }, [gameId]);

  const dealRound = useCallback(async () => {
    if (!gameId) return;

    const ref = doc(db, 'games', gameId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const freshState = snap.data() as GameState;

    const playerIds = Object.keys(freshState.players);
    const guesserId = freshState.guesserOrder[freshState.roundNumber - 1];
    const fishPlayers = playerIds.filter(id => id !== guesserId);

    if (fishPlayers.length === 0) return;

    const kipperIndex = Math.floor(Math.random() * fishPlayers.length);
    const updatedPlayers: Record<string, any> = {};
    fishPlayers.forEach((id, i) => {
      updatedPlayers[`players.${id}.fishType`] = i === kipperIndex ? 'kipper' : 'herring';
      updatedPlayers[`players.${id}.fishFlipped`] = false;
      updatedPlayers[`players.${id}.answer`] = '';
      updatedPlayers[`players.${id}.hasSubmittedAnswer`] = false;
    });

    updatedPlayers[`players.${guesserId}.fishType`] = null;
    updatedPlayers[`players.${guesserId}.fishFlipped`] = false;
    updatedPlayers[`players.${guesserId}.answer`] = '';
    updatedPlayers[`players.${guesserId}.hasSubmittedAnswer`] = false;

    const available = QUESTIONS.filter(
      q => !freshState.usedQuestionIds.includes(q.id)
    );
    const pool = available.length > 0 ? available : QUESTIONS;
    const q: Question = pool[Math.floor(Math.random() * pool.length)];

    await updateDoc(ref, {
      phase: 'answering',
      currentGuesserId: guesserId,
      currentQuestion: q,
      timerStart: Date.now(),
      usedQuestionIds: [...freshState.usedQuestionIds, q.id],
      ...updatedPlayers,
    });
  }, [gameId]);

  const submitAnswer = useCallback(async (answer: string) => {
    if (!gameId) return;

    const ref = doc(db, 'games', gameId);
    await updateDoc(ref, {
      [`players.${sessionId}.answer`]: answer,
      [`players.${sessionId}.hasSubmittedAnswer`]: true,
    });

    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const latest = snap.data() as GameState;
    const fishPlayers = Object.values(latest.players).filter(
      (p: any) => p.id !== latest.currentGuesserId
    );
    const allSubmitted = fishPlayers.every((p: any) => p.hasSubmittedAnswer);
    if (allSubmitted) {
      await updateDoc(ref, { phase: 'guessing' });
    }
  }, [gameId, sessionId]);

  const flipFish = useCallback(async (playerId: string) => {
    if (!gameId) return;

    const ref = doc(db, 'games', gameId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const freshState = snap.data() as GameState;
    if (freshState.currentGuesserId !== sessionId) return;
    if (freshState.players[playerId]?.fishFlipped) return;

    await updateDoc(ref, {
      [`players.${playerId}.fishFlipped`]: true,
    });

    const snap2 = await getDoc(ref);
    if (!snap2.exists()) return;
    const latest = snap2.data() as GameState;
    const flippedPlayer = latest.players[playerId];

    if (flippedPlayer?.fishType === 'kipper') {
      await endRound(latest);
    }
  }, [gameId, sessionId]);

  const bankPoints = useCallback(async () => {
    if (!gameId) return;

    const ref = doc(db, 'games', gameId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const freshState = snap.data() as GameState;

    if (freshState.currentGuesserId !== sessionId) return;
    await endRound(freshState);
  }, [gameId, sessionId]);

  async function endRound(state: GameState) {
    if (!gameId) return;
    const scores = calculateRoundScores(state.players, state.currentGuesserId!);

    const updatedScores: Record<string, any> = {};
    Object.entries(scores).forEach(([id, pts]) => {
      updatedScores[`players.${id}.score`] =
        (state.players[id]?.score ?? 0) + pts;
    });

    const guesserName = state.players[state.currentGuesserId!]?.name ?? '?';
    const roundLog = {
      round: state.roundNumber,
      guesserName,
      scores,
    };

    const isGameOver = state.roundNumber >= state.totalRounds;

    await updateDoc(doc(db, 'games', gameId), {
      phase: isGameOver ? 'gameEnd' : 'roundEnd',
      roundScoreLog: [...state.roundScoreLog, roundLog],
      ...updatedScores,
    });
  }

  const nextRound = useCallback(async () => {
    if (!gameId) return;

    const ref = doc(db, 'games', gameId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const freshState = snap.data() as GameState;

    const nextRoundNum = freshState.roundNumber + 1;
    const nextGuesserId = freshState.guesserOrder[nextRoundNum - 1];

    await updateDoc(ref, {
      phase: 'question',
      roundNumber: nextRoundNum,
      currentGuesserId: nextGuesserId,
      currentQuestion: null,
    });
  }, [gameId]);

  const restartGame = useCallback(async () => {
    if (!gameId) return;

    const ref = doc(db, 'games', gameId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const freshState = snap.data() as GameState;

    const playerIds = Object.keys(freshState.players);

    const resetPlayers: Record<string, any> = {};
    playerIds.forEach(id => {
      resetPlayers[`players.${id}.score`] = 0;
      resetPlayers[`players.${id}.fishType`] = null;
      resetPlayers[`players.${id}.fishFlipped`] = false;
      resetPlayers[`players.${id}.answer`] = '';
      resetPlayers[`players.${id}.hasSubmittedAnswer`] = false;
    });

    const times = playerIds.length <= 5 ? 2 : 1;
    const totalRounds = playerIds.length <= 5
      ? playerIds.length * 2
      : playerIds.length;
    const guesserOrder: string[] = [];
    for (let t = 0; t < times; t++) {
      const shuffled = [...playerIds].sort(() => Math.random() - 0.5);
      guesserOrder.push(...shuffled);
    }

    await updateDoc(ref, {
      phase: 'question',
      roundNumber: 1,
      totalRounds,
      guesserOrder,
      currentGuesserId: guesserOrder[0],
      currentQuestion: null,
      timerStart: null,
      usedQuestionIds: [],
      roundScoreLog: [],
      ...resetPlayers,
    });
  }, [gameId]);

  return {
    sessionId,
    gameId,
    gameState,
    myPlayer,
    error,
    setError,
    createGame,
    joinGame,
    startGame,
    dealRound,
    submitAnswer,
    flipFish,
    bankPoints,
    nextRound,
    restartGame,
    setGameId,
  };
}
