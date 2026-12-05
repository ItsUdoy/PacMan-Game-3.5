import { useCallback, useEffect, useRef, useState } from 'react';
import { audioManager } from '../game/AudioManager';
import { STEP_MS } from '../game/GameConfig';
import { GameEngine } from '../game/GameEngine';
import { renderGameCanvas } from '../game/GameRenderer';
import { loadAllSprites, type SpriteSheet } from '../game/SpriteLoader';
import type { DifficultyIndex, HudSnapshot, ScreenId } from '../types/game';

function hasHudChanged(prev: HudSnapshot, next: HudSnapshot): boolean {
  return (
    prev.score !== next.score ||
    prev.highScore !== next.highScore ||
    prev.lives !== next.lives ||
    prev.ghostEatenCounter !== next.ghostEatenCounter ||
    prev.difficultyLabel !== next.difficultyLabel ||
    prev.selectedMap !== next.selectedMap ||
    prev.mazesCleared !== next.mazesCleared ||
    prev.playerName !== next.playerName ||
    prev.gameStarted !== next.gameStarted ||
    prev.gamePaused !== next.gamePaused ||
    prev.gameOver !== next.gameOver ||
    prev.overlay.visible !== next.overlay.visible ||
    prev.overlay.kind !== next.overlay.kind ||
    prev.overlay.title !== next.overlay.title ||
    prev.overlay.subtitle !== next.overlay.subtitle
  );
}

export function useGameEngine(screen: ScreenId, modalOpen: boolean) {
  const engineRef = useRef<GameEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new GameEngine({
      audio: {
        onWaka: () => audioManager.waka(),
        onPowerPellet: () => audioManager.powerPellet(),
        onEatGhost: () => audioManager.eatGhost(),
        onDeath: () => audioManager.death(),
        onMazeCleared: () => audioManager.mazeCleared(),
      },
    });
  }

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spritesRef = useRef<SpriteSheet | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(() => engineRef.current!.getHudSnapshot());

  const syncHud = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const next = engine.getHudSnapshot();
    setHud((prev) => (hasHudChanged(prev, next) ? next : prev));
  }, []);

  // Load sprites once
  useEffect(() => {
    let active = true;
    void loadAllSprites().then((sheet) => {
      if (active) {
        spritesRef.current = sheet;
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Game loop using requestAnimationFrame with fixed 60Hz physics accumulator
  useEffect(() => {
    if (screen !== 'game') return;

    let rafId = 0;
    let lastTime = performance.now();
    let accumulator = 0;

    const frame = (now: number) => {
      const engine = engineRef.current;
      if (!engine) return;

      const delta = Math.min(Math.max(0, now - lastTime), 100);
      lastTime = now;

      if (!modalOpen) {
        accumulator += delta;
        let steps = 0;
        while (accumulator >= STEP_MS && steps < 5) {
          engine.step();
          accumulator -= STEP_MS;
          steps++;
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        if (canvas.width !== engine.mapW || canvas.height !== engine.mapH) {
          canvas.width = engine.mapW;
          canvas.height = engine.mapH;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderGameCanvas(ctx, engine, spritesRef.current, Date.now());
        }
      }

      syncHud();
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [screen, modalOpen, syncHud]);

  const startNewGame = useCallback(
    (mapIndex?: number, difficulty?: DifficultyIndex, name?: string) => {
      audioManager.unlock();
      engineRef.current?.startNewGame(mapIndex, difficulty, name);
      syncHud();
    },
    [syncHud]
  );

  const stopToMenu = useCallback(() => {
    engineRef.current?.stopToMenu();
    syncHud();
  }, [syncHud]);

  const setDirection = useCallback(
    (dx: number, dy: number) => {
      audioManager.unlock();
      engineRef.current?.setNextDirection(dx, dy);
      syncHud();
    },
    [syncHud]
  );

  const togglePause = useCallback(
    (resumeText: string) => {
      audioManager.unlock();
      engineRef.current?.togglePause(resumeText);
      syncHud();
    },
    [syncHud]
  );

  const continueFromOverlay = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    audioManager.unlock();
    if (engine.gameOver) {
      engine.startNewGame();
    } else if (engine.overlay.kind === 'mazeCleared') {
      engine.dismissMazeClearedOverlay();
    } else {
      engine.gamePaused = false;
      engine.hideOverlay();
    }
    syncHud();
  }, [syncHud]);

  return {
    engineRef,
    canvasRef,
    hud,
    syncHud,
    startNewGame,
    stopToMenu,
    setDirection,
    togglePause,
    continueFromOverlay,
  };
}
