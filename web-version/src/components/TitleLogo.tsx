import React, { useEffect, useRef } from 'react';
import { COLORS } from '../game/GameConfig';

const GLYPHS: Record<string, string[]> = {
  P: ['XXXX.', 'X...X', 'X...X', 'XXXX.', 'X....', 'X....', 'X....'],
  A: ['.XXX.', 'X...X', 'X...X', 'XXXXX', 'X...X', 'X...X', 'X...X'],
  C: ['.XXX.', 'X...X', 'X....', 'X....', 'X....', 'X...X', '.XXX.'],
  '-': ['.....', '.....', '.....', 'XXXXX', '.....', '.....', '.....'],
  M: ['X...X', 'XX.XX', 'X.X.X', 'X...X', 'X...X', 'X...X', 'X...X'],
  N: ['X...X', 'XX..X', 'X.X.X', 'X..XX', 'X...X', 'X...X', 'X...X'],
};

/**
 * Pixel-block "PAC-MAN" logo with pink neon glow matching TitlePanel in PacManGame.java
 */
export const TitleLogo: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const title = 'PAC-MAN';
    const cw = 13;
    const ch = 9;
    const gap = 1;
    const cols = title.length * 5 + (title.length - 1) * gap;
    const x0 = Math.floor((canvas.width - cols * cw) / 2);
    const y0 = 18;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const drawBlocks = () => {
      let col = 0;
      for (const char of title) {
        const rows = GLYPHS[char];
        if (!rows) continue;
        for (let r = 0; r < 7; r++) {
          for (let k = 0; k < 5; k++) {
            if (rows[r][k] === 'X') {
              ctx.fillRect(x0 + (col + k) * cw, y0 + r * ch, cw, ch);
            }
          }
        }
        col += 5 + gap;
      }
    };

    ctx.save();
    ctx.shadowColor = '#FF0055';
    ctx.shadowBlur = 18;
    ctx.fillStyle = COLORS.YELLOW400;
    drawBlocks();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = COLORS.YELLOW400;
    ctx.strokeStyle = COLORS.YELLOW400;
    ctx.lineWidth = 4;
    let col = 0;
    for (const char of title) {
      const rows = GLYPHS[char];
      if (!rows) continue;
      for (let r = 0; r < 7; r++) {
        for (let k = 0; k < 5; k++) {
          if (rows[r][k] === 'X') {
            const bx = x0 + (col + k) * cw;
            const by = y0 + r * ch;
            ctx.fillRect(bx, by, cw, ch);
            ctx.strokeRect(bx, by, cw, ch);
          }
        }
      }
      col += 5 + gap;
    }
    ctx.restore();
  }, []);

  return (
    <div className="title-logo-wrap">
      <canvas ref={canvasRef} width={600} height={96} className="title-logo-canvas" aria-label="PAC-MAN" />
      <div className="title-subtitle">BUP CSE - 4 EDITION</div>
    </div>
  );
};
