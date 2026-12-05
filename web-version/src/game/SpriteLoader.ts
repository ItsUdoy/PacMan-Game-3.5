export interface SpriteSheet {
  redGhost: HTMLImageElement | null;
  pinkGhost: HTMLImageElement | null;
  blueGhost: HTMLImageElement | null;
  orangeGhost: HTMLImageElement | null;
  scaredGhost: HTMLImageElement | null;
  scaredGhostFlash: HTMLCanvasElement | null;
  pacmanUp: HTMLImageElement | null;
  pacmanDown: HTMLImageElement | null;
  pacmanLeft: HTMLImageElement | null;
  pacmanRight: HTMLImageElement | null;
  cherry: HTMLImageElement | null;
  powerFood: HTMLImageElement | null;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Reproduces Java's frightened flash frame generation:
 * blue pixels (b > 200 && r < 80) -> white (0xFFFFFFFF), all other non-transparent -> red (0xFFFF0000)
 */
function buildScaredFlashCanvas(scared: HTMLImageElement | null): HTMLCanvasElement | null {
  if (!scared || typeof document === 'undefined') return null;
  const w = scared.naturalWidth || scared.width;
  const h = scared.naturalHeight || scared.height;
  if (!w || !h) return null;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.drawImage(scared, 0, 0);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a === 0) continue;
    const r = data[i];
    const b = data[i + 2];
    if (b > 200 && r < 80) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 255;
    } else {
      data[i] = 255;
      data[i + 1] = 0;
      data[i + 2] = 0;
      data[i + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export async function loadAllSprites(): Promise<SpriteSheet> {
  const [
    redGhost,
    pinkGhost,
    blueGhost,
    orangeGhost,
    scaredGhost,
    pacmanUp,
    pacmanDown,
    pacmanLeft,
    pacmanRight,
    cherry,
    powerFood,
  ] = await Promise.all([
    loadImage('./images/redGhost.png'),
    loadImage('./images/pinkGhost.png'),
    loadImage('./images/blueGhost.png'),
    loadImage('./images/orangeGhost.png'),
    loadImage('./images/scaredGhost.png'),
    loadImage('./images/pacmanUp.png'),
    loadImage('./images/pacmanDown.png'),
    loadImage('./images/pacmanLeft.png'),
    loadImage('./images/pacmanRight.png'),
    loadImage('./images/cherry.png'),
    loadImage('./images/powerFood.png'),
  ]);

  return {
    redGhost,
    pinkGhost,
    blueGhost,
    orangeGhost,
    scaredGhost,
    scaredGhostFlash: buildScaredFlashCanvas(scaredGhost),
    pacmanUp,
    pacmanDown,
    pacmanLeft,
    pacmanRight,
    cherry,
    powerFood,
  };
}
