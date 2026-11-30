import express from 'express';
import http from 'http';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { WebSocketServer, WebSocket } from 'ws';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface GameSettings {
  questionTimerSeconds: number;
  answeringTimerSeconds: number;
  stealTimerSeconds: number;
  maxStealAttempts: number;
}

const DEFAULT_SETTINGS: GameSettings = {
  questionTimerSeconds: 20,
  answeringTimerSeconds: 15,
  stealTimerSeconds: 15,
  maxStealAttempts: 2,
};

interface Question {
  id: string;
  value: number;
  questionText: string;
  answer: string;
  explanation: string;
  type: string;
  options: string[];
  isDailyDouble: boolean;
  answered?: boolean;
}

interface Category {
  id: string;
  categoryName: string;
  questions: Question[];
}

interface Player {
  id: string;
  name: string;
  score: number;
  teamId?: string;
  connected: boolean;
  correctCount: number;
  incorrectCount: number;
}

interface Team {
  id: string;
  name: string;
  color: string;
  score: number;
}

interface CurrentQuestionState {
  question: Question;
  categoryName: string;
  categoryId: string;
  questionIndex: number;
  revealedAnswer?: boolean;
  stealAttemptsUsed?: number;
}

interface SessionEvent {
  id: string;
  type: 'buzz' | 'correct' | 'wrong' | 'timeout' | 'steal_open' | 'daily_double' | 'ended';
  playerName?: string;
  amount?: number;
}

interface ServerSession {
  sessionId: string;
  pin: string;
  hostToken: string;
  gameId: string;
  gameTitle: string;
  status: 'lobby' | 'playing' | 'daily_double' | 'final_jeopardy' | 'ended';
  categories: Category[];
  players: Player[];
  teams: Team[];
  isTeamMode: boolean;
  maxPlayers: number;
  allowStealing: boolean;
  settings: GameSettings;
  currentQuestion: CurrentQuestionState | null;
  buzzerState: 'waiting' | 'active' | 'buzzed' | 'locked';
  buzzedPlayerId: string | null;
  attemptedPlayerIds: string[];
  timer: number;
  timerRunning: boolean;
  timerType: 'question' | 'answering' | 'steal';
  showIntroVideo: boolean;
  lastEvent: SessionEvent | null;
  createdAt: number;
}

interface ClientMeta {
  ws: WebSocket;
  role: 'host' | 'player' | 'projector';
  pin: string;
  playerId?: string;
}

const sessions = new Map<string, ServerSession>();
const sessionClients = new Map<string, Set<ClientMeta>>();

function generateUniquePin(): string {
  let pin = '';
  do {
    pin = Math.floor(100000 + Math.random() * 900000).toString();
  } while (sessions.has(pin));
  return pin;
}

function makeEvent(
  type: SessionEvent['type'],
  playerName?: string,
  amount?: number
): SessionEvent {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    playerName,
    amount,
  };
}

function sanitizeSessionForPublic(session: ServerSession) {
  const sanitizedCategories = session.categories.map((cat) => ({
    ...cat,
    questions: cat.questions.map((q) => ({
      ...q,
      answer: q.answered ? q.answer : '',
      explanation: q.answered ? q.explanation : '',
    })),
  }));

  let sanitizedCurrentQuestion = session.currentQuestion;
  if (sanitizedCurrentQuestion && !sanitizedCurrentQuestion.revealedAnswer) {
    sanitizedCurrentQuestion = {
      ...sanitizedCurrentQuestion,
      question: {
        ...sanitizedCurrentQuestion.question,
        answer: '',
        explanation: '',
      },
    };
  }

  return {
    sessionId: session.sessionId,
    pin: session.pin,
    gameId: session.gameId,
    gameTitle: session.gameTitle,
    status: session.status,
    categories: sanitizedCategories,
    players: session.players,
    teams: session.teams,
    isTeamMode: session.isTeamMode,
    maxPlayers: session.maxPlayers,
    allowStealing: session.allowStealing,
    settings: session.settings,
    currentQuestion: sanitizedCurrentQuestion,
    buzzerState: session.buzzerState,
    buzzedPlayerId: session.buzzedPlayerId,
    timer: session.timer,
    timerRunning: session.timerRunning,
    timerType: session.timerType,
    showIntroVideo: session.showIntroVideo,
    lastEvent: session.lastEvent,
    history: [],
  };
}

function getHostPayload(session: ServerSession) {
  return {
    sessionId: session.sessionId,
    pin: session.pin,
    gameId: session.gameId,
    gameTitle: session.gameTitle,
    status: session.status,
    categories: session.categories,
    players: session.players,
    teams: session.teams,
    isTeamMode: session.isTeamMode,
    maxPlayers: session.maxPlayers,
    allowStealing: session.allowStealing,
    settings: session.settings,
    currentQuestion: session.currentQuestion,
    buzzerState: session.buzzerState,
    buzzedPlayerId: session.buzzedPlayerId,
    timer: session.timer,
    timerRunning: session.timerRunning,
    timerType: session.timerType,
    showIntroVideo: session.showIntroVideo,
    lastEvent: session.lastEvent,
    history: [],
  };
}

function broadcastSession(pin: string) {
  const session = sessions.get(pin);
  const clients = sessionClients.get(pin);
  if (!session || !clients) return;

  const hostPayload = JSON.stringify({ type: 'session:state', session: getHostPayload(session) });
  const publicPayload = JSON.stringify({ type: 'session:state', session: sanitizeSessionForPublic(session) });

  for (const client of clients) {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(client.role === 'host' ? hostPayload : publicPayload);
    }
  }
}

function canSteal(session: ServerSession): boolean {
  if (!session.allowStealing || session.settings.maxStealAttempts === 0) return false;
  if (session.settings.maxStealAttempts === -1) return true;
  const used = session.currentQuestion?.stealAttemptsUsed ?? 0;
  return used < session.settings.maxStealAttempts;
}

// Authoritative 1-second timer loop for all active sessions
setInterval(() => {
  for (const [pin, session] of sessions.entries()) {
    if (session.timerRunning && session.timer > 0) {
      session.timer -= 1;
      if (session.timer <= 0) {
        session.timer = 0;
        session.timerRunning = false;
        if (session.buzzerState === 'active') {
          session.buzzerState = 'locked';
          session.lastEvent = makeEvent('timeout');
        } else if (session.buzzerState === 'buzzed' && session.buzzedPlayerId) {
          const timedOutPlayer = session.players.find((p) => p.id === session.buzzedPlayerId);
          if (!session.attemptedPlayerIds.includes(session.buzzedPlayerId)) {
            session.attemptedPlayerIds.push(session.buzzedPlayerId);
          }
          session.buzzedPlayerId = null;
          if (canSteal(session) && session.currentQuestion) {
            session.currentQuestion.stealAttemptsUsed = (session.currentQuestion.stealAttemptsUsed ?? 0) + 1;
            session.buzzerState = 'active';
            session.timerType = 'steal';
            session.timer = session.settings.stealTimerSeconds;
            session.timerRunning = true;
            session.lastEvent = makeEvent('timeout', timedOutPlayer?.name);
          } else {
            session.buzzerState = 'locked';
            session.lastEvent = makeEvent('timeout', timedOutPlayer?.name);
          }
        }
      }
      broadcastSession(pin);
    }
  }
}, 1000);

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json({ limit: '10mb' }));

  const rawCorsOrigins = (process.env.CORS_ORIGIN || '*')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (process.env.APP_URL && !rawCorsOrigins.includes('*')) {
    rawCorsOrigins.push(process.env.APP_URL.trim().replace(/\/+$/, ''));
  }

  app.use((req, res, next) => {
    const requestOrigin = req.headers.origin;
    if (rawCorsOrigins.includes('*')) {
      res.setHeader('Access-Control-Allow-Origin', '*');
    } else if (requestOrigin) {
      const isAllowed = rawCorsOrigins.some((allowed) => {
        if (allowed === requestOrigin) return true;
        if (allowed.includes('*')) {
          const escaped = allowed.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
          return new RegExp(`^${escaped}$`).test(requestOrigin);
        }
        return false;
      });
      if (isAllowed) {
        res.setHeader('Access-Control-Allow-Origin', requestOrigin);
        res.setHeader('Vary', 'Origin');
      }
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    return next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // API Route: AI Question Generator
  app.post('/api/ai/generate-questions', async (req, res) => {
    try {
      const {
        topic,
        subject,
        numCategories = 4,
        questionsPerCategory = 5,
        difficulty = 'Medium',
        answerInQuestionFormat = true,
      } = req.body;

      if (!topic && !subject) {
        return res.status(400).json({ error: 'Topic or subject is required' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in environment variables.' });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const formatInstruction = answerInQuestionFormat
        ? `- questionText: framed as a classic Jeopardy clue/statement (not a question)
        - answer: phrased in Jeopardy question format (e.g. "What is...?", "Who is...?")`
        : `- questionText: framed as a direct trivia question (e.g. "Which planet is known as the Red Planet?")
        - answer: a direct, concise factual answer (e.g. "Mars", NOT "What is Mars?")`;

      const prompt = `Generate a complete Jeopardy trivia game board on the topic "${topic || subject}" with ${numCategories} categories and ${questionsPerCategory} questions per category, with difficulty level "${difficulty}".
      
      For each category, provide:
      - categoryName (string)
      - questions (array of ${questionsPerCategory} items, increasing in point value e.g. 200, 400, 600, 800, 1000)
        Each question item must have:
        - value (number: 200, 400, 600, 800, 1000, etc.)
        ${formatInstruction}
        - explanation (string)
        - type (string: "Multiple Choice", "Identification", "True or False", "Fill in the Blank")
        - options (array of strings, 4 options if Multiple Choice, otherwise empty array)
        - isDailyDouble (boolean, exactly 1 or 2 questions in the entire board should be true)
      `;

      const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
      let response: any = null;
      let lastError: any = null;

      for (const modelName of modelsToTry) {
        let attempts = 0;
        const maxAttempts = 2;
        while (attempts < maxAttempts) {
          try {
            attempts++;
            response = await ai.models.generateContent({
              model: modelName,
              contents: prompt,
              config: {
                systemInstruction: 'You are an expert Jeopardy game producer and trivia writer. Return valid JSON matching the requested schema.',
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    gameTitle: { type: Type.STRING },
                    gameDescription: { type: Type.STRING },
                    categories: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          categoryName: { type: Type.STRING },
                          questions: {
                            type: Type.ARRAY,
                            items: {
                              type: Type.OBJECT,
                              properties: {
                                value: { type: Type.INTEGER },
                                questionText: { type: Type.STRING },
                                answer: { type: Type.STRING },
                                explanation: { type: Type.STRING },
                                type: { type: Type.STRING },
                                options: {
                                  type: Type.ARRAY,
                                  items: { type: Type.STRING },
                                },
                                isDailyDouble: { type: Type.BOOLEAN },
                              },
                              required: ['value', 'questionText', 'answer', 'type', 'isDailyDouble'],
                            },
                          },
                        },
                        required: ['categoryName', 'questions'],
                      },
                    },
                  },
                  required: ['gameTitle', 'categories'],
                },
              },
            });
            if (response && response.text) {
              break;
            }
          } catch (err: any) {
            lastError = err;
            console.warn(`AI generation attempt ${attempts} with model ${modelName} failed:`, err?.message || err);
            // If it is a transient error (503, 429, overload), wait 1s before retry
            if (attempts < maxAttempts) {
              await new Promise((r) => setTimeout(r, 1500));
            }
          }
        }
        if (response && response.text) {
          break;
        }
      }

      const textResult = response?.text;
      if (!textResult) {
        let friendlyMsg = lastError?.message || 'AI models are currently experiencing high demand. Please try again in a moment.';
        try {
          const parsedErr = JSON.parse(friendlyMsg);
          if (parsedErr?.error?.message) {
            friendlyMsg = parsedErr.error.message;
          }
        } catch {
          // keep original message if not JSON
        }
        throw new Error(friendlyMsg);
      }

      const parsedData = JSON.parse(textResult);
      return res.json(parsedData);
    } catch (error: any) {
      console.error('AI Generation Error:', error);
      return res.status(500).json({ error: error.message || 'Failed to generate questions' });
    }
  });

  // API Route: Create a live multiplayer session
  app.post('/api/sessions', (req, res) => {
    const { game, maxPlayers = 50 } = req.body || {};
    if (!game || !Array.isArray(game.categories)) {
      return res.status(400).json({ error: 'Valid game payload is required' });
    }

    const rawSettings = game.settings || {};
    const settings: GameSettings = {
      questionTimerSeconds: Math.max(5, Number(rawSettings.questionTimerSeconds) || DEFAULT_SETTINGS.questionTimerSeconds),
      answeringTimerSeconds: Math.max(5, Number(rawSettings.answeringTimerSeconds) || DEFAULT_SETTINGS.answeringTimerSeconds),
      stealTimerSeconds: Math.max(5, Number(rawSettings.stealTimerSeconds) || DEFAULT_SETTINGS.stealTimerSeconds),
      maxStealAttempts: rawSettings.maxStealAttempts !== undefined ? Number(rawSettings.maxStealAttempts) : DEFAULT_SETTINGS.maxStealAttempts,
    };

    const pin = generateUniquePin();
    const hostToken = crypto.randomBytes(16).toString('hex');
    const newSession: ServerSession = {
      sessionId: 'sess-' + Date.now(),
      pin,
      hostToken,
      gameId: game.id || 'custom',
      gameTitle: game.title || 'Jeopardy Live Session',
      status: 'lobby',
      categories: JSON.parse(JSON.stringify(game.categories)),
      players: [],
      teams: [
        { id: 'team-1', name: 'Team Alpha', color: '#f59e0b', score: 0 },
        { id: 'team-2', name: 'Team Bravo', color: '#10b981', score: 0 },
      ],
      isTeamMode: false,
      maxPlayers,
      allowStealing: settings.maxStealAttempts !== 0,
      settings,
      currentQuestion: null,
      buzzerState: 'waiting',
      buzzedPlayerId: null,
      attemptedPlayerIds: [],
      timer: settings.questionTimerSeconds,
      timerRunning: false,
      timerType: 'question',
      showIntroVideo: false,
      lastEvent: null,
      createdAt: Date.now(),
    };

    sessions.set(pin, newSession);
    sessionClients.set(pin, new Set());

    return res.json({
      session: getHostPayload(newSession),
      hostToken,
    });
  });

  // API Route: Check session existence by PIN
  app.get('/api/sessions/:pin', (req, res) => {
    const session = sessions.get(req.params.pin);
    if (!session) {
      return res.status(404).json({ error: 'Game session not found. Check your 6-digit PIN.' });
    }
    return res.json({ session: sanitizeSessionForPublic(session) });
  });

  // WebSocket Server for real-time multiplayer on /ws
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request, socket, head) => {
    const pathname = new URL(request.url || '/', 'http://localhost').pathname;
    if (pathname === '/ws') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', (ws) => {
    let clientMeta: ClientMeta | null = null;

    const sendError = (message: string) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'error', message }));
      }
    };

    ws.on('message', (raw) => {
      let msg: any;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return sendError('Invalid message format');
      }

      const { type, pin } = msg;
      const session = pin ? sessions.get(pin) : undefined;

      if (type === 'host:subscribe') {
        if (!session) return sendError('Session not found');
        if (msg.hostToken !== session.hostToken) return sendError('Unauthorized host token');

        clientMeta = { ws, role: 'host', pin };
        sessionClients.get(pin)?.add(clientMeta);
        ws.send(JSON.stringify({ type: 'session:state', session: getHostPayload(session) }));
        return;
      }

      if (type === 'projector:subscribe') {
        if (!session) return sendError('Session not found');
        clientMeta = { ws, role: 'projector', pin };
        sessionClients.get(pin)?.add(clientMeta);
        ws.send(JSON.stringify({ type: 'session:state', session: sanitizeSessionForPublic(session) }));
        return;
      }

      if (type === 'player:join') {
        if (!session) return sendError('Invalid Game PIN. Please check the PIN on the host screen.');
        const cleanName = String(msg.name || '').trim();
        if (!cleanName) return sendError('Display name is required.');

        let player = msg.playerId
          ? session.players.find((p) => p.id === msg.playerId)
          : undefined;

        if (!player) {
          const duplicate = session.players.some(
            (p) => p.name.toLowerCase() === cleanName.toLowerCase()
          );
          if (duplicate) {
            return sendError(`The name "${cleanName}" is already taken in this session.`);
          }
          if (session.players.length >= session.maxPlayers) {
            return sendError('This game lobby has reached maximum player capacity.');
          }
          player = {
            id: 'player-' + crypto.randomBytes(6).toString('hex'),
            name: cleanName,
            score: 0,
            teamId: msg.teamId || (session.isTeamMode ? session.teams[session.players.length % session.teams.length]?.id : undefined),
            connected: true,
            correctCount: 0,
            incorrectCount: 0,
          };
          session.players.push(player);
        } else {
          player.connected = true;
        }

        clientMeta = { ws, role: 'player', pin, playerId: player.id };
        sessionClients.get(pin)?.add(clientMeta);
        ws.send(JSON.stringify({ type: 'player:joined', player, session: sanitizeSessionForPublic(session) }));
        broadcastSession(pin);
        return;
      }

      // Authenticated Host Actions
      if (type.startsWith('host:')) {
        if (!session || !clientMeta || clientMeta.role !== 'host') {
          return sendError('Host authorization required');
        }

        switch (type) {
          case 'host:start_game': {
            session.status = 'playing';
            session.lastEvent = null;
            broadcastSession(pin);
            break;
          }
          case 'host:toggle_team_mode': {
            session.isTeamMode = Boolean(msg.enabled);
            if (session.isTeamMode) {
              session.players.forEach((p, idx) => {
                if (!p.teamId) {
                  p.teamId = session.teams[idx % session.teams.length]?.id;
                }
              });
            }
            broadcastSession(pin);
            break;
          }
          case 'host:remove_player': {
            session.players = session.players.filter((p) => p.id !== msg.playerId);
            const clients = sessionClients.get(pin);
            if (clients) {
              for (const c of clients) {
                if (c.playerId === msg.playerId && c.ws.readyState === WebSocket.OPEN) {
                  c.ws.send(JSON.stringify({ type: 'player:kicked' }));
                }
              }
            }
            broadcastSession(pin);
            break;
          }
          case 'host:select_question': {
            const catIdx = session.categories.findIndex((c) => c.id === msg.categoryId);
            if (catIdx === -1) break;
            const cat = session.categories[catIdx];
            const qIdx = cat.questions.findIndex((q) => q.id === msg.questionId);
            if (qIdx === -1) break;

            const q = cat.questions[qIdx];
            session.currentQuestion = {
              question: q,
              categoryName: cat.categoryName,
              categoryId: cat.id,
              questionIndex: qIdx,
              revealedAnswer: false,
              stealAttemptsUsed: 0,
            };
            session.buzzerState = 'waiting';
            session.buzzedPlayerId = null;
            session.attemptedPlayerIds = [];
            session.timer = session.settings.questionTimerSeconds;
            session.timerRunning = false;
            session.timerType = 'question';
            session.lastEvent = q.isDailyDouble ? makeEvent('daily_double') : null;
            broadcastSession(pin);
            break;
          }
          case 'host:activate_buzzer': {
            if (!session.currentQuestion) break;
            const isStealPhase = session.attemptedPlayerIds.length > 0;
            session.buzzerState = 'active';
            session.buzzedPlayerId = null;
            session.timer = typeof msg.duration === 'number'
              ? msg.duration
              : isStealPhase
              ? session.settings.stealTimerSeconds
              : session.settings.questionTimerSeconds;
            session.timerRunning = true;
            session.timerType = isStealPhase ? 'steal' : 'question';
            session.lastEvent = isStealPhase ? makeEvent('steal_open') : null;
            broadcastSession(pin);
            break;
          }
          case 'host:reveal_answer': {
            if (session.currentQuestion) {
              session.currentQuestion.revealedAnswer = Boolean(msg.show);
              broadcastSession(pin);
            }
            break;
          }
          case 'host:judge_answer': {
            const player = session.players.find((p) => p.id === msg.playerId);
            const currentQ = session.currentQuestion;
            if (!player || !currentQ) break;

            const delta = typeof msg.points === 'number' ? msg.points : currentQ.question.value;

            if (msg.correct) {
              player.score += delta;
              player.correctCount += 1;
              if (session.isTeamMode && player.teamId) {
                const team = session.teams.find((t) => t.id === player.teamId);
                if (team) team.score += delta;
              }

              const cat = session.categories.find((c) => c.id === currentQ.categoryId);
              const q = cat?.questions.find((item) => item.id === currentQ.question.id);
              if (q) q.answered = true;

              session.currentQuestion = null;
              session.buzzerState = 'waiting';
              session.buzzedPlayerId = null;
              session.timerRunning = false;
              session.lastEvent = makeEvent('correct', player.name, delta);
            } else {
              player.score -= delta;
              player.incorrectCount += 1;
              if (session.isTeamMode && player.teamId) {
                const team = session.teams.find((t) => t.id === player.teamId);
                if (team) team.score -= delta;
              }
              if (!session.attemptedPlayerIds.includes(player.id)) {
                session.attemptedPlayerIds.push(player.id);
              }
              session.buzzedPlayerId = null;

              if (canSteal(session)) {
                currentQ.stealAttemptsUsed = (currentQ.stealAttemptsUsed ?? 0) + 1;
                session.buzzerState = 'active';
                session.timerType = 'steal';
                session.timer = session.settings.stealTimerSeconds;
                session.timerRunning = true;
              } else {
                session.buzzerState = 'locked';
                session.timerRunning = false;
              }
              session.lastEvent = makeEvent('wrong', player.name, delta);
            }
            broadcastSession(pin);
            break;
          }
          case 'host:close_question': {
            if (session.currentQuestion) {
              const cat = session.categories.find((c) => c.id === session.currentQuestion?.categoryId);
              const q = cat?.questions.find((item) => item.id === session.currentQuestion?.question.id);
              if (q) q.answered = true;
            }
            session.currentQuestion = null;
            session.buzzerState = 'waiting';
            session.buzzedPlayerId = null;
            session.timerRunning = false;
            session.lastEvent = null;
            broadcastSession(pin);
            break;
          }
          case 'host:toggle_intro_video': {
            session.showIntroVideo = Boolean(msg.show);
            broadcastSession(pin);
            break;
          }
          case 'host:end_game': {
            session.status = 'ended';
            session.timerRunning = false;
            session.currentQuestion = null;
            session.showIntroVideo = false;
            session.lastEvent = makeEvent('ended');
            broadcastSession(pin);
            break;
          }
          case 'host:close_session': {
            const clients = sessionClients.get(pin);
            if (clients) {
              const closedPayload = JSON.stringify({ type: 'session:closed' });
              for (const c of clients) {
                if (c.ws.readyState === WebSocket.OPEN) {
                  c.ws.send(closedPayload);
                }
              }
            }
            sessions.delete(pin);
            sessionClients.delete(pin);
            break;
          }
        }
        return;
      }

      // Authoritative Player Buzzer Arbitration
      if (type === 'player:buzz') {
        if (!session || !clientMeta || clientMeta.role !== 'player' || !clientMeta.playerId) return;
        if (session.status !== 'playing' || session.buzzerState !== 'active' || session.buzzedPlayerId !== null) {
          return;
        }
        if (session.attemptedPlayerIds.includes(clientMeta.playerId)) {
          return;
        }

        const buzzingPlayer = session.players.find((p) => p.id === clientMeta?.playerId);
        session.buzzerState = 'buzzed';
        session.buzzedPlayerId = clientMeta.playerId;
        session.timerType = 'answering';
        session.timer = session.settings.answeringTimerSeconds;
        session.timerRunning = true;
        session.lastEvent = makeEvent('buzz', buzzingPlayer?.name);
        broadcastSession(pin);
      }
    });

    ws.on('close', () => {
      if (clientMeta) {
        sessionClients.get(clientMeta.pin)?.delete(clientMeta);
        if (clientMeta.role === 'player' && clientMeta.playerId) {
          const session = sessions.get(clientMeta.pin);
          const player = session?.players.find((p) => p.id === clientMeta?.playerId);
          if (player) {
            player.connected = false;
            broadcastSession(clientMeta.pin);
          }
        }
      }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.resolve(distPath, 'index.html');
    if (fs.existsSync(indexHtmlPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(indexHtmlPath);
      });
    } else {
      app.get('/', (_req, res) => {
        res.json({ service: 'Jeopardy Arena API & WebSocket Server', status: 'ok' });
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Jeopardy Arena server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
