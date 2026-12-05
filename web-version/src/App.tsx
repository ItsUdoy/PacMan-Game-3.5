import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AboutUsModal } from './components/AboutUsModal';
import { SpeakerIcon } from './components/ArcadeIcon';
import { ExitModal } from './components/ExitModal';
import { GameScreen } from './components/GameScreen';
import { HowToPlayModal } from './components/HowToPlayModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { MainMenu } from './components/MainMenu';
import { MapSelection } from './components/MapSelection';
import { PlayerNameModal } from './components/PlayerNameModal';
import { PowerOffScreen } from './components/PowerOffScreen';
import { audioManager } from './game/AudioManager';
import { useGameEngine } from './hooks/useGameEngine';
import type { DifficultyIndex, LeaderboardEntry, ModalId, ScreenId } from './types/game';
import { loadLeaderboard } from './utils/leaderboard';

export const App: React.FC = () => {
  const [screen, setScreen] = useState<ScreenId>('menu');
  const [modal, setModal] = useState<ModalId>('none');
  const [muted, setMuted] = useState<boolean>(() => audioManager.isMuted());
  const [pendingMapIndex, setPendingMapIndex] = useState<number>(0);
  const [savedName, setSavedName] = useState<string>('');
  const [savedDifficulty, setSavedDifficulty] = useState<DifficultyIndex>(1);
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>(() => loadLeaderboard());

  const modalPausedRef = useRef(false);
  const isModalOpen = modal !== 'none';

  const {
    engineRef,
    canvasRef,
    hud,
    startNewGame,
    stopToMenu,
    setDirection,
    togglePause,
    continueFromOverlay,
  } = useGameEngine(screen, isModalOpen);

  const openModalWithAutoPause = useCallback(
    (targetModal: ModalId) => {
      const engine = engineRef.current;
      if (engine && engine.gameStarted && !engine.gamePaused && !engine.gameOver) {
        modalPausedRef.current = true;
        engine.gamePaused = true;
      } else {
        modalPausedRef.current = false;
      }
      if (targetModal === 'leaderboard') {
        setLeaderboardEntries(loadLeaderboard());
      }
      audioManager.menuClick();
      setModal(targetModal);
    },
    [engineRef]
  );

  const closeModalWithResume = useCallback(() => {
    const engine = engineRef.current;
    if (engine && modalPausedRef.current && engine.gameStarted && !engine.gameOver) {
      engine.gamePaused = false;
    }
    modalPausedRef.current = false;
    setModal('none');
  }, [engineRef]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = audioManager.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleSelectMap = useCallback((mapIdx: number) => {
    audioManager.menuClick();
    setPendingMapIndex(mapIdx);
    setModal('playerName');
  }, []);

  const handleStartFromModal = useCallback(
    (playerName: string, difficulty: DifficultyIndex) => {
      audioManager.menuClick();
      setSavedName(playerName);
      setSavedDifficulty(difficulty);
      setModal('none');
      setScreen('game');
      startNewGame(pendingMapIndex, difficulty, playerName);
    },
    [pendingMapIndex, startNewGame]
  );

  const handleBackToMenu = useCallback(() => {
    audioManager.menuClick();
    stopToMenu();
    setModal('none');
    setScreen('menu');
  }, [stopToMenu]);

  const handleConfirmExit = useCallback(() => {
    audioManager.menuClick();
    stopToMenu();
    setModal('none');
    setScreen('poweredOff');
  }, [stopToMenu]);

  const handleRestartMachine = useCallback(() => {
    audioManager.menuClick();
    stopToMenu();
    setScreen('menu');
  }, [stopToMenu]);

  // Global keyboard bindings matching PacManGame.java (WASD/Arrows, P pause, Game Over Enter/Esc/L, prevent scrolling)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if (screen === 'game' && !isTyping && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (isModalOpen || isTyping) {
        return;
      }

      if (screen !== 'game') {
        return;
      }

      const engine = engineRef.current;
      if (!engine) return;

      if (engine.gameOver) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleBackToMenu();
          return;
        }
        if (e.key === 'l' || e.key === 'L') {
          e.preventDefault();
          openModalWithAutoPause('leaderboard');
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          startNewGame();
          return;
        }
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          setDirection(0, -1);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          setDirection(0, 1);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          setDirection(-1, 0);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          setDirection(1, 0);
          break;
        case 'p':
        case 'P':
          e.preventDefault();
          togglePause('PRESS P TO RESUME');
          break;
        case 'Enter':
          if (engine.overlay.kind === 'mazeCleared' && engine.overlay.visible) {
            e.preventDefault();
            continueFromOverlay();
          }
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    isModalOpen,
    engineRef,
    setDirection,
    togglePause,
    continueFromOverlay,
    startNewGame,
    handleBackToMenu,
    openModalWithAutoPause,
  ]);

  const displayHighScore = String(hud.highScore).padStart(6, '0');

  return (
    <div className="arcade-viewport">
      <div className="arcade-frame">
        <div className="crt-scanlines" />

        <header className="arcade-header">
          <div className="arcade-header-left">
            <span className="high-score-label font-pixel">HIGH SCORE:</span>
            <span className="high-score-value font-pixel" data-testid="high-score">
              {displayHighScore}
            </span>
          </div>

          <div className="arcade-header-right">
            <button
              type="button"
              className={`mute-btn ${muted ? 'is-muted' : ''}`}
              title="Toggle Sound"
              aria-label={muted ? 'Unmute Sound' : 'Mute Sound'}
              onClick={handleToggleMute}
            >
              <SpeakerIcon muted={muted} />
            </button>
            <span className="version-tag font-vt">PAC-MAN V3.5</span>
          </div>
        </header>

        <main className="arcade-center">
          {screen === 'menu' && (
            <MainMenu
              onStartGame={() => {
                audioManager.menuClick();
                setScreen('maps');
              }}
              onShowLeaderboard={() => openModalWithAutoPause('leaderboard')}
              onShowHowToPlay={() => openModalWithAutoPause('howToPlay')}
              onShowAboutUs={() => openModalWithAutoPause('aboutUs')}
              onShowExit={() => openModalWithAutoPause('exit')}
              onButtonHover={() => audioManager.menuHover()}
            />
          )}

          {screen === 'maps' && (
            <MapSelection
              onSelectMap={handleSelectMap}
              onBack={() => {
                audioManager.menuClick();
                setScreen('menu');
              }}
              onHover={() => audioManager.menuHover()}
            />
          )}

          {screen === 'game' && (
            <GameScreen
              canvasRef={canvasRef}
              hud={hud}
              onDirection={setDirection}
              onContinue={continueFromOverlay}
              onTogglePause={() => togglePause('PRESS PAUSE TO RESUME')}
              onBackToMenu={handleBackToMenu}
              onShowExit={() => openModalWithAutoPause('exit')}
            />
          )}

          {screen === 'poweredOff' && <PowerOffScreen onRestart={handleRestartMachine} />}
        </main>

        <footer className="arcade-footer font-pixel">
          &copy; 2026 CLASSIC ARCADE &bull; CSE - 4 PAC-MAN STYLE MAZE
        </footer>
      </div>

      {modal === 'playerName' && (
        <PlayerNameModal
          selectedMap={pendingMapIndex}
          initialName={savedName}
          initialDifficulty={savedDifficulty}
          onStart={handleStartFromModal}
          onClose={closeModalWithResume}
        />
      )}

      {modal === 'leaderboard' && (
        <LeaderboardModal
          entries={leaderboardEntries}
          highlightedEntryId={engineRef.current?.currentLeaderboardEntryId ?? null}
          onReturnToMenu={handleBackToMenu}
          onClose={closeModalWithResume}
        />
      )}

      {modal === 'howToPlay' && <HowToPlayModal onClose={closeModalWithResume} />}

      {modal === 'aboutUs' && <AboutUsModal onClose={closeModalWithResume} />}

      {modal === 'exit' && <ExitModal onConfirmExit={handleConfirmExit} onCancel={closeModalWithResume} />}
    </div>
  );
};

export default App;
