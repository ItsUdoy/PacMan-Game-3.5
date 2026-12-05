import { COLORS, FRIGHTEN_FLASH_THRESHOLD, TILE } from './GameConfig';
import type { GameEngine } from './GameEngine';
import type { SpriteSheet } from './SpriteLoader';
import type { GhostColorKey } from '../types/game';

function drawCenteredSprite(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  cx: number,
  cy: number,
  size: number
): void {
  ctx.drawImage(img, Math.round(cx - size / 2.0), Math.round(cy - size / 2.0), size, size);
}

function getGhostSprite(sprites: SpriteSheet, id: GhostColorKey): HTMLImageElement | null {
  switch (id) {
    case 'red':
      return sprites.redGhost;
    case 'pink':
      return sprites.pinkGhost;
    case 'blue':
      return sprites.blueGhost;
    case 'orange':
      return sprites.orangeGhost;
  }
}

/**
 * Renders the maze walls, cherry dots, flashing powerFood pellets, Pac-Man, and Ghosts
 * directly onto an HTML5 Canvas using the exact geometry and colors of PacManGame.drawGame().
 */
export function renderGameCanvas(
  ctx: CanvasRenderingContext2D,
  engine: GameEngine,
  sprites: SpriteSheet | null,
  nowMs: number = Date.now()
): void {
  const { currentMap, rows, cols, tileSize, spriteSize, pacman, ghosts, frightenTimer } = engine;
  const width = cols * tileSize;
  const height = rows * tileSize;

  ctx.save();
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = false;

  const powerFlashOn = Math.floor(nowMs / 200) % 2 === 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = currentMap[r][c];
      const x = c * tileSize;
      const y = r * tileSize;

      if (tile === TILE.WALL) {
        ctx.strokeStyle = COLORS.WALL_OUTER;
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 2, y + 2, tileSize - 4, tileSize - 4);

        ctx.strokeStyle = COLORS.WALL_INNER;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 4, y + 4, tileSize - 8, tileSize - 8);
      } else if (tile === TILE.FOOD) {
        if (sprites?.cherry) {
          drawCenteredSprite(ctx, sprites.cherry, x + tileSize / 2.0, y + tileSize / 2.0, spriteSize);
        } else {
          ctx.fillStyle = COLORS.DOT_FALLBACK;
          ctx.beginPath();
          ctx.arc(x + tileSize / 2.0, y + tileSize / 2.0, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (tile === TILE.POWER) {
        if (powerFlashOn) {
          if (sprites?.powerFood) {
            drawCenteredSprite(ctx, sprites.powerFood, x + tileSize / 2.0, y + tileSize / 2.0, spriteSize);
          } else {
            ctx.fillStyle = COLORS.DOT_FALLBACK;
            ctx.beginPath();
            ctx.arc(x + tileSize / 2.0, y + tileSize / 2.0, 6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  }

  // Pac-Man sprite
  let pacSprite: HTMLImageElement | null = null;
  if (sprites) {
    switch (pacman.facing) {
      case 'up':
        pacSprite = sprites.pacmanUp;
        break;
      case 'down':
        pacSprite = sprites.pacmanDown;
        break;
      case 'left':
        pacSprite = sprites.pacmanLeft;
        break;
      default:
        pacSprite = sprites.pacmanRight;
        break;
    }
  }

  if (pacSprite) {
    drawCenteredSprite(ctx, pacSprite, pacman.x, pacman.y, spriteSize);
  } else {
    ctx.fillStyle = '#FFFF00';
    ctx.beginPath();
    ctx.arc(pacman.x, pacman.y, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ghost sprites
  const scaredFlashing = frightenTimer < FRIGHTEN_FLASH_THRESHOLD && Math.floor(frightenTimer / 10) % 2 === 0;
  for (const ghost of ghosts) {
    let img: CanvasImageSource | null = null;
    if (ghost.frightened && sprites) {
      img = scaredFlashing && sprites.scaredGhostFlash ? sprites.scaredGhostFlash : sprites.scaredGhost;
    } else if (sprites) {
      img = getGhostSprite(sprites, ghost.id);
    }

    if (img) {
      drawCenteredSprite(ctx, img, ghost.x, ghost.y, spriteSize);
    } else {
      ctx.fillStyle = ghost.frightened ? '#0000FF' : ghost.fallbackColor;
      ctx.beginPath();
      ctx.arc(ghost.x, ghost.y, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}
