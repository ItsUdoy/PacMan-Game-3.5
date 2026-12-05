import React from 'react';
import { HeartIcon } from './ArcadeIcon';
import { GameCanvas } from './GameCanvas';
import type { HudSnapshot } from '../types/game';

interface GameScreenProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  hud: HudSnapshot;
  onDirection: (dx: number, dy: number) => void;
  onContinue: () => void;
  onTogglePause: () => void;
  onBackToMenu: () => void;
  onShowExit: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  canvasRef,
  hud,
  onDirection,
  onContinue,
  onTogglePause,
  onBackToMenu,
  onShowExit,
}) => {
  return (
    <div className="game-screen" data-testid="game-screen">
      <div className="game-hud-top">
        <div className="hud-score-group">
          <span className="hud-score-label font-pixel">SCORE:</span>
          <span className="hud-score-val font-pixel" data-testid="hud-score">
            {hud.score}
          </span>
          <span className="hud-ghost-counter font-vt" data-testid="hud-ghosts-eaten">
            GHOSTS EATEN: {hud.ghostEatenCounter}/{hud.ghostRewardTarget}
          </span>
        </div>

        <div className="hud-lives-group">
          <span className="hud-lives-label font-pixel">LIVES:</span>
          <div className="hud-hearts-row" data-testid="hud-lives" aria-label={`Lives: ${hud.lives}`}>
            {Array.from({ length: hud.lives }, (_, i) => (
              <HeartIcon key={i} size={20} />
            ))}
          </div>
        </div>
      </div>

      <GameCanvas
        canvasRef={canvasRef}
        hud={hud}
        onContinue={onContinue}
        onSwipeDirection={onDirection}
      />

      {/* Touch D-Pad shown on mobile / coarse pointer devices */}
      <div className="touch-controls-bar touch-enabled" aria-label="Touch Controls">
        <div className="touch-dpad">
          <button
            type="button"
            className="touch-dpad-btn touch-dpad-up"
            aria-label="Move Up"
            onPointerDown={(e) => {
              e.preventDefault();
              onDirection(0, -1);
            }}
          >
            ▲
          </button>
          <button
            type="button"
            className="touch-dpad-btn touch-dpad-left"
            aria-label="Move Left"
            onPointerDown={(e) => {
              e.preventDefault();
              onDirection(-1, 0);
            }}
          >
            ◀
          </button>
          <button
            type="button"
            className="touch-dpad-btn touch-dpad-down"
            aria-label="Move Down"
            onPointerDown={(e) => {
              e.preventDefault();
              onDirection(0, 1);
            }}
          >
            ▼
          </button>
          <button
            type="button"
            className="touch-dpad-btn touch-dpad-right"
            aria-label="Move Right"
            onPointerDown={(e) => {
              e.preventDefault();
              onDirection(1, 0);
            }}
          >
            ▶
          </button>
        </div>
      </div>

      <div className="game-hud-bottom">
        <button type="button" className="arcade-btn arcade-btn--small" onClick={onBackToMenu}>
          &lt; MENU
        </button>

        <div className="game-hud-bottom-right">
          <button type="button" className="arcade-btn arcade-btn--small" onClick={onTogglePause}>
            PAUSE
          </button>
          <button type="button" className="arcade-btn arcade-btn--small" onClick={onShowExit}>
            EXIT
          </button>
        </div>
      </div>
    </div>
  );
};
