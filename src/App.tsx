/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Game, GameSession, Player, GameHistoryRecord, Question } from './types';
import { getSavedGames, saveGames, getGameHistory, saveGameHistory } from './utils/storage';
import { getApiUrl, getWsUrl } from './utils/api';
import { soundManager } from './utils/soundEffects';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { HostDashboard } from './components/HostDashboard';
import { GameEditor } from './components/GameEditor';
import { GameLobby } from './components/GameLobby';
import { PlayerBuzzer } from './components/PlayerBuzzer';
import { Gameboard } from './components/Gameboard';
import { QuestionModal } from './components/QuestionModal';
import { ProjectorView } from './components/ProjectorView';
import { GameHistoryView } from './components/GameHistoryView';
import { HelpCenter } from './components/HelpCenter';
import { FinalResults } from './components/FinalResults';
import { IntroVideoModal } from './components/IntroVideoModal';
import { AIQuestionModal } from './components/AIQuestionModal';
import confetti from 'canvas-confetti';

export default function App() {
  const [currentView, setCurrentView] = useState<string>('landing');
  const [games, setGames] = useState<Game[]>(() => getSavedGames());
  const [history, setHistory] = useState<GameHistoryRecord[]>(() => getGameHistory());
  const [activeGame, setActiveGame] = useState<Game | null>(null);
  const [session, setSession] = useState<GameSession | null>(null);
  const [resultsSnapshot, setResultsSnapshot] = useState<GameSession | null>(null);
  const [isSessionClosed, setIsSessionClosed] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [initialPin, setInitialPin] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const [launchingGameId, setLaunchingGameId] = useState<string | null>(null);
  const [showAIModal, setShowAIModal] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const hostTokenRef = useRef<string | null>(null);
  const roleRef = useRef<'host' | 'player' | 'projector' | null>(null);
  const activePinRef = useRef<string | null>(null);
  const playerIdRef = useRef<string | null>(null);
  const playerNameRef = useRef<string | null>(null);
  const lastEventIdRef = useRef<string | null>(null);
  const lastTimerTickRef = useRef<number | null>(null);

  const connectWebSocket = useCallback((onOpenCallback?: (ws: WebSocket) => void) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      if (onOpenCallback) onOpenCallback(wsRef.current);
      return;
    }

    if (wsRef.current) {
      wsRef.current.close();
    }

    const ws = new WebSocket(getWsUrl('/ws'));
    wsRef.current = ws;

    ws.onopen = () => {
      if (onOpenCallback) {
        onOpenCallback(ws);
      } else if (activePinRef.current) {
        if (roleRef.current === 'host' && hostTokenRef.current) {
          ws.send(JSON.stringify({ type: 'host:subscribe', pin: activePinRef.current, hostToken: hostTokenRef.current }));
        } else if (roleRef.current === 'projector') {
          ws.send(JSON.stringify({ type: 'projector:subscribe', pin: activePinRef.current }));
        } else if (roleRef.current === 'player' && playerNameRef.current) {
          ws.send(JSON.stringify({
            type: 'player:join',
            pin: activePinRef.current,
            name: playerNameRef.current,
            playerId: playerIdRef.current,
          }));
        }
      }
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'session:state' && data.session) {
          setSession(data.session);
        } else if (data.type === 'player:joined') {
          setJoining(false);
          setJoinError(null);
          setCurrentPlayer(data.player);
          playerIdRef.current = data.player.id;
          setSession(data.session);
          setCurrentView('player');
        } else if (data.type === 'player:kicked' || data.type === 'session:closed') {
          activePinRef.current = null;
          if (roleRef.current === 'player') {
            setCurrentPlayer(null);
            setSession(null);
            roleRef.current = null;
            setCurrentView('landing');
          } else if (roleRef.current === 'projector') {
            setSession(null);
          }
        } else if (data.type === 'error') {
          setJoining(false);
          setJoinError(data.message || 'Connection error');
        }
      } catch (err) {
        console.error('Failed to parse WebSocket message:', err);
      }
    };

    ws.onclose = () => {
      if (activePinRef.current) {
        setTimeout(() => {
          if (activePinRef.current) connectWebSocket();
        }, 2000);
      }
    };
  }, []);

  // Sync audio & confetti to authoritative session events
  useEffect(() => {
    if (!session) return;

    if (
      (roleRef.current === 'host' || roleRef.current === 'projector') &&
      session.timerRunning &&
      session.timer > 0 &&
      lastTimerTickRef.current !== session.timer
    ) {
      lastTimerTickRef.current = session.timer;
      soundManager.playTimerTick();
    } else if (!session.timerRunning) {
      lastTimerTickRef.current = null;
    }

    const evt = session.lastEvent;
    if (!evt || evt.id === lastEventIdRef.current) return;
    lastEventIdRef.current = evt.id;

    switch (evt.type) {
      case 'buzz':
        soundManager.playBuzzer();
        break;
      case 'correct':
        soundManager.playCorrect();
        confetti({ particleCount: 140, spread: 85, origin: { y: 0.6 } });
        break;
      case 'wrong':
        soundManager.playWrong();
        break;
      case 'timeout':
        soundManager.playTimerExpired();
        break;
      case 'daily_double':
        soundManager.playDailyDouble();
        break;
      default:
        break;
    }
  }, [session]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const pinParam = urlParams.get('pin');
    const modeParam = urlParams.get('mode');

    if (modeParam === 'projector' && pinParam) {
      roleRef.current = 'projector';
      activePinRef.current = pinParam;
      setCurrentView('projector');
      connectWebSocket((ws) => {
        ws.send(JSON.stringify({ type: 'projector:subscribe', pin: pinParam }));
      });
    } else if (pinParam) {
      setInitialPin(pinParam);
    }

    return () => {
      activePinRef.current = null;
      soundManager.stopBackgroundMusic();
      wsRef.current?.close();
    };
  }, [connectWebSocket]);

  useEffect(() => {
    saveGames(games);
  }, [games]);

  useEffect(() => {
    saveGameHistory(history);
  }, [history]);

  const sendHostAction = (payload: Record<string, unknown>) => {
    if (!session || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ ...payload, pin: session.pin }));
  };

  const handleLaunchGame = async (game: Game) => {
    setLaunchError(null);
    setLaunchingGameId(game.id);
    try {
      const res = await fetch(getApiUrl('/api/sessions'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to launch session');

      hostTokenRef.current = data.hostToken;
      roleRef.current = 'host';
      activePinRef.current = data.session.pin;
      lastEventIdRef.current = null;
      setIsSessionClosed(false);
      setResultsSnapshot(null);
      setSession(data.session);
      setCurrentView('lobby');

      connectWebSocket((ws) => {
        ws.send(JSON.stringify({
          type: 'host:subscribe',
          pin: data.session.pin,
          hostToken: data.hostToken,
        }));
      });
    } catch (err: any) {
      console.error('Launch error:', err);
      setLaunchError(
        err?.message || 'Unable to reach the game server. If using Render free tier, wait ~30 seconds for it to wake up and try again.'
      );
    } finally {
      setLaunchingGameId(null);
    }
  };

  const handleJoinGamePin = (pin: string, name: string) => {
    setJoining(true);
    setJoinError(null);
    roleRef.current = 'player';
    activePinRef.current = pin;
    playerNameRef.current = name;

    connectWebSocket((ws) => {
      ws.send(JSON.stringify({ type: 'player:join', pin, name }));
    });
  };

  const handleStartGameSession = () => {
    sendHostAction({ type: 'host:start_game' });
    setCurrentView('gameplay');
  };

  const handleSelectQuestion = (_categoryName: string, categoryId: string, question: Question) => {
    sendHostAction({
      type: 'host:select_question',
      categoryId,
      questionId: question.id,
    });
  };

  const handleActivateBuzzer = () => {
    sendHostAction({ type: 'host:activate_buzzer' });
  };

  const handlePlayerBuzz = () => {
    if (!session || !currentPlayer || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ type: 'player:buzz', pin: session.pin }));
  };

  const handleAwardPoints = (playerId: string, points: number) => {
    sendHostAction({ type: 'host:judge_answer', playerId, correct: true, points });
  };

  const handleDeductPoints = (playerId: string, points: number) => {
    sendHostAction({ type: 'host:judge_answer', playerId, correct: false, points });
  };

  const handleRevealAnswer = (show: boolean) => {
    sendHostAction({ type: 'host:reveal_answer', show });
  };

  const handleCloseActiveSession = () => {
    if (!session) return;
    sendHostAction({ type: 'host:close_session' });
    activePinRef.current = null;
    hostTokenRef.current = null;
    wsRef.current?.close();
    setResultsSnapshot((prev) => prev || session);
    setSession(null);
    setIsSessionClosed(true);
  };

  const handleEndGame = (closeActiveSession: boolean) => {
    if (!session) return;
    soundManager.stopBackgroundMusic();
    const sorted = [...session.players].sort((a, b) => b.score - a.score);
    const record: GameHistoryRecord = {
      id: 'hist-' + Date.now(),
      gameTitle: session.gameTitle,
      datePlayed: new Date().toLocaleDateString(),
      winnerName: sorted[0]?.name || 'No Players',
      playersCount: session.players.length,
      finalScores: sorted.map((p) => ({ name: p.name, score: p.score })),
      durationMinutes: 15,
    };
    setHistory((prev) => [record, ...prev]);

    const snapshot: GameSession = { ...session, status: 'ended' };
    setResultsSnapshot(snapshot);

    if (closeActiveSession) {
      sendHostAction({ type: 'host:close_session' });
      activePinRef.current = null;
      hostTokenRef.current = null;
      wsRef.current?.close();
      setSession(null);
      setIsSessionClosed(true);
    } else {
      sendHostAction({ type: 'host:end_game' });
      setIsSessionClosed(false);
    }
    setCurrentView('results');
  };

  // Player buzzer view
  if (currentView === 'player' && currentPlayer && session) {
    return (
      <PlayerBuzzer
        session={session}
        currentPlayer={currentPlayer}
        onBuzz={handlePlayerBuzz}
        onLeave={() => {
          activePinRef.current = null;
          roleRef.current = null;
          wsRef.current?.close();
          setCurrentView('landing');
          setCurrentPlayer(null);
          setSession(null);
        }}
      />
    );
  }

  const isStandaloneProjector = roleRef.current === 'projector';

  // Standalone Projector display (no host navbar)
  if (currentView === 'projector' && isStandaloneProjector) {
    return (
      <ProjectorView
        session={session}
        onBack={() => setCurrentView('landing')}
        isStandaloneProjector
      />
    );
  }

  const displayedResultsSession = session?.status === 'ended' ? session : resultsSnapshot;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans">
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        activeSessionId={session ? session.sessionId : null}
      />

      <main className="flex-1 flex flex-col">
        {currentView === 'landing' && (
          <LandingPage
            setCurrentView={setCurrentView}
            onJoinGamePin={handleJoinGamePin}
            initialPin={initialPin}
            joinError={joinError}
            joining={joining}
          />
        )}

        {currentView === 'dashboard' && (
          <HostDashboard
            games={games}
            setGames={setGames}
            setCurrentView={setCurrentView}
            onSelectGameToEdit={(game) => {
              setActiveGame(game);
              setCurrentView('editor');
            }}
            onLaunchGame={handleLaunchGame}
            onOpenAIGenerator={() => setShowAIModal(true)}
            launchingGameId={launchingGameId}
            launchError={launchError}
          />
        )}

        {currentView === 'editor' && activeGame && (
          <GameEditor
            game={activeGame}
            onSave={(updated) => {
              const exists = games.some((g) => g.id === updated.id);
              if (exists) {
                setGames(games.map((g) => (g.id === updated.id ? updated : g)));
              } else {
                setGames([updated, ...games]);
              }
              setCurrentView('dashboard');
            }}
            onCancel={() => setCurrentView('dashboard')}
          />
        )}

        {currentView === 'lobby' && session && (
          <GameLobby
            session={session}
            onStartGame={handleStartGameSession}
            onBackToDashboard={() => setCurrentView('dashboard')}
            onRemovePlayer={(pid) => sendHostAction({ type: 'host:remove_player', playerId: pid })}
            onToggleTeamMode={(enabled) => sendHostAction({ type: 'host:toggle_team_mode', enabled })}
            onPlayIntroVideo={() => sendHostAction({ type: 'host:toggle_intro_video', show: true })}
          />
        )}

        {currentView === 'gameplay' && session && (
          <>
            <Gameboard
              session={session}
              onSelectQuestion={handleSelectQuestion}
              onBackToDashboard={() => setCurrentView('dashboard')}
              onOpenProjector={() => setCurrentView('projector')}
              onPlayIntroVideo={() => sendHostAction({ type: 'host:toggle_intro_video', show: true })}
              onEndGame={handleEndGame}
            />

            {session.currentQuestion && (
              <QuestionModal
                session={session}
                onActivateBuzzer={handleActivateBuzzer}
                onAwardPoints={handleAwardPoints}
                onDeductPoints={handleDeductPoints}
                onRevealAnswer={handleRevealAnswer}
                onCloseQuestion={() => sendHostAction({ type: 'host:close_question' })}
              />
            )}
          </>
        )}

        {currentView === 'results' && displayedResultsSession && (
          <FinalResults
            session={displayedResultsSession}
            onBackToDashboard={() => setCurrentView('dashboard')}
            onViewHistory={() => setCurrentView('history')}
            onCloseActiveSession={handleCloseActiveSession}
            isSessionClosed={isSessionClosed}
          />
        )}

        {currentView === 'projector' && (
          <ProjectorView
            session={session}
            onBack={() => setCurrentView(session ? (session.status === 'ended' ? 'results' : 'gameplay') : 'dashboard')}
          />
        )}

        {currentView === 'history' && (
          <GameHistoryView
            history={history}
            onBack={() => setCurrentView('dashboard')}
            onResetHistory={() => {
              setHistory([]);
              saveGameHistory([]);
            }}
          />
        )}

        {currentView === 'help' && (
          <HelpCenter
            onBack={() => setCurrentView('landing')}
          />
        )}
      </main>

      {session?.showIntroVideo && (
        <IntroVideoModal
          gameTitle={session.gameTitle}
          onClose={() => sendHostAction({ type: 'host:toggle_intro_video', show: false })}
        />
      )}

      {showAIModal && (
        <AIQuestionModal
          onClose={() => setShowAIModal(false)}
          onGameGenerated={(newGame) => {
            setGames((prev) => [newGame, ...prev]);
          }}
        />
      )}
    </div>
  );
}
