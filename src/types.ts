export interface GameSettings {
  questionTimerSeconds: number;
  answeringTimerSeconds: number;
  stealTimerSeconds: number;
  maxStealAttempts: number; // 0 = no stealing, -1 = unlimited, >0 = max steals per question
}

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  questionTimerSeconds: 20,
  answeringTimerSeconds: 15,
  stealTimerSeconds: 15,
  maxStealAttempts: 2,
};

export interface Question {
  id: string;
  value: number;
  questionText: string;
  answer: string;
  explanation: string;
  type: 'Multiple Choice' | 'Identification' | 'True/False' | 'Fill in the Blank' | 'True or False';
  options: string[];
  isDailyDouble: boolean;
  answered?: boolean;
}

export interface Category {
  id: string;
  categoryName: string;
  questions: Question[];
}

export const ADMIN_OVERRIDE_PIN = '9611';

export interface Game {
  id: string;
  title: string;
  description: string;
  categories: Category[];
  settings?: GameSettings;
  pinCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Player {
  id: string;
  name: string;
  score: number;
  teamId?: string;
  connected: boolean;
  correctCount: number;
  incorrectCount: number;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  score: number;
}

export interface CurrentQuestionState {
  question: Question;
  categoryName: string;
  categoryId: string;
  questionIndex: number;
  revealedAnswer?: boolean;
  stealAttemptsUsed?: number;
}

export interface SessionEvent {
  id: string;
  type: 'buzz' | 'correct' | 'wrong' | 'timeout' | 'steal_open' | 'daily_double' | 'ended';
  playerName?: string;
  amount?: number;
}

export interface GameSession {
  sessionId: string;
  pin: string;
  gameId: string;
  gameTitle: string;
  status: 'lobby' | 'playing' | 'daily_double' | 'final_jeopardy' | 'ended';
  categories: Category[];
  players: Player[];
  teams: Team[];
  isTeamMode: boolean;
  maxPlayers?: number;
  allowStealing?: boolean;
  settings: GameSettings;
  currentQuestion: CurrentQuestionState | null;
  buzzerState: 'waiting' | 'active' | 'buzzed' | 'locked';
  buzzedPlayerId: string | null;
  timer: number;
  timerRunning: boolean;
  timerType: 'question' | 'answering' | 'steal';
  showIntroVideo?: boolean;
  lastEvent?: SessionEvent | null;
  history: GameHistoryRecord[];
}

export interface GameHistoryRecord {
  id: string;
  gameTitle: string;
  datePlayed: string;
  winnerName: string;
  playersCount: number;
  finalScores: { name: string; score: number }[];
  durationMinutes: number;
}

export function formatPeso(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  return `${sign}₱${Math.abs(amount).toLocaleString('en-PH')}`;
}
