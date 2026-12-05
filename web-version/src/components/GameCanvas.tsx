import React, { useRef } from 'react';
import { COLORS, MAP_TILE, MAPS } from '../game/GameConfig';
import type { HudSnapshot } from '../types/game';

interface GameCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  hud: HudSnapshot;
  onContinue: () => void;
  onSwipeDirection: (dx: number, dy: number) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  canvasRef,
  hud,
  onContinue,
  onSwipeDirection,
}) => {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const mapLayout = MAPS[hud.selectedMap] ?? MAPS[0];
  const tileSize = MAP_TILE[hud.selectedMap] ?? MAP_TILE[0];
  const mapWidth = mapLayout[0].length * tileSize;
  const mapHeight = mapLayout.length * tileSize;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (Math.max(absX, absY) < 18) return;
    if (absX > absY) {
      onSwipeDirection(dx > 0 ? 1 : -1, 0);
    } else {
      onSwipeDirection(0, dy > 0 ? 1 : -1);
    }
  };

  const stats = hud.gameOverStats;
  const overlayVisible = hud.overlay.visible || hud.gameOver;

  return (
    <div className="canvas-stage-wrapper">
      <div
        className="maze-neon-box"
        style={{
          width: `min(100%, ${mapWidth + 32}px)`,
          minHeight: overlayVisible ? 'min(265px, 60vw)' : undefined,
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <canvas
          ref={canvasRef}
          width={mapWidth}
          height={mapHeight}
          className="maze-canvas"
          data-testid="game-canvas"
        />

        {hud.gameOver && stats && (
          <div className="gameover-overlay" data-testid="gameover-overlay">
            <h2 className="gameover-heading font-pixel">GAME OVER</h2>

            <div className="gameover-player font-vt">
              <span className="gameover-player-label">PLAYER: </span>
              <span className="gameover-player-val">{stats.playerName}</span>
            </div>

            <div className="gameover-score font-pixel">
              SCORE: {String(stats.score).padStart(6, '0')}
            </div>

            <div className="gameover-stats-grid font-vt">
              <div>
                <span className="gameover-stat-label">MAP: </span>
                <span className="gameover-stat-val">
                  {stats.mapName} ({stats.difficulty})
                </span>
              </div>
              <div>
                <span className="gameover-stat-label">MAZES CLEARED: </span>
                <span className="gameover-stat-val">{stats.mazesCleared}</span>
              </div>
              <div>
                <span className="gameover-stat-label">HEARTS REMAINING: </span>
                <span className="gameover-stat-val">{stats.heartsRemaining}</span>
              </div>
              <div>
                <span className="gameover-stat-label">BEST SCORE: </span>
                <span
                  className={stats.isNewBest ? 'gameover-stat-best' : 'gameover-stat-val'}
                  style={stats.isNewBest ? { color: COLORS.YELLOW300 } : undefined}
                >
                  {String(stats.bestScore).padStart(6, '0')}
                  {stats.isNewBest ? ' (NEW!)' : ''}
                </span>
              </div>
            </div>

            <div className="gameover-rank-row font-vt">
              <span className="gameover-stat-label">LEADERBOARD RANK: </span>
              <span className="gameover-rank-val">#{stats.rank} OF 10</span>
            </div>

            <div className="gameover-actions">
              <button
                type="button"
                className="arcade-btn arcade-btn--continue"
                style={{ height: 38 }}
                onClick={onContinue}
              >
                CONTINUE
              </button>
            </div>

            <div className="gameover-hint font-vt">PRESS ENTER OR CLICK TO CONTINUE</div>
          </div>
        )}

        {!hud.gameOver && hud.overlay.visible && (
          <div className="canvas-overlay" data-testid="canvas-overlay">
            <h2 className="overlay-title-glow font-pixel">{hud.overlay.title}</h2>
            <div className="overlay-subtitle font-pixel">{hud.overlay.subtitle}</div>
            <button type="button" className="arcade-btn arcade-btn--continue" onClick={onContinue}>
              CONTINUE
            </button>
          </div>
        )}
      </div>

      <div className="map-caption font-vt" data-testid="map-caption">
        PLAYER: {hud.playerName || 'PACMAN'} &nbsp;|&nbsp; MAP-{hud.selectedMap + 1}: {hud.mapName} &nbsp;DIFF:{' '}
        {hud.difficultyLabel} &nbsp;|&nbsp; MAZES: {hud.mazesCleared}
      </div>
    </div>
  );
};
