import React, { useEffect, useRef, useState } from 'react';
import { COLORS } from '../game/GameConfig';

interface DevInfo {
  letter: string;
  name: string;
  role: string;
  accent: string;
  bg: string;
  border: string;
  photo: string;
}

const AVATAR_CSS_SIZE = 140;

const DEVELOPERS: DevInfo[] = [
  {
    letter: 'U',
    name: 'MD UDOY HOSSAIN JOY',
    role: 'LEAD DEVELOPER',
    accent: COLORS.CYAN400,
    bg: COLORS.CYAN950,
    border: '#155E75',
    photo: './images/dev1.png',
  },
  {
    letter: 'I',
    name: 'IMTIYAZ ALI',
    role: 'GAME ARCHITECT',
    accent: COLORS.PINK400,
    bg: COLORS.PINK950,
    border: '#9D174D',
    photo: './images/dev2.png',
  },
  {
    letter: 'J',
    name: 'S M JUNAED AHAMED JIMON',
    role: 'UI/UX DESIGNER',
    accent: COLORS.GREEN400,
    bg: COLORS.GREEN950,
    border: '#166534',
    photo: './images/dev3.png',
  },
];

/**
 * Mirrors Java DevCard.coverScale() at physical device pixels:
 * crops to a portrait-biased square and progressively halves dimensions
 * with high-quality smoothing to prevent downscaling blur on 1080p/2048p images.
 */
function drawCrispAvatar(img: HTMLImageElement, canvas: HTMLCanvasElement, cssSize: number): void {
  const dpr = typeof window !== 'undefined' ? Math.max(1, window.devicePixelRatio || 1) : 1;
  const targetPx = Math.round(cssSize * dpr);
  canvas.width = targetPx;
  canvas.height = targetPx;

  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;
  if (!sw || !sh) return;

  const side = Math.min(sw, sh);
  const sx = Math.floor((sw - side) / 2);
  const sy = sh > sw ? Math.floor((sh - side) * 0.1) : 0;

  let curCanvas = document.createElement('canvas');
  curCanvas.width = side;
  curCanvas.height = side;
  const initCtx = curCanvas.getContext('2d');
  if (!initCtx) return;
  initCtx.imageSmoothingEnabled = true;
  initCtx.imageSmoothingQuality = 'high';
  initCtx.drawImage(img, sx, sy, side, side, 0, 0, side, side);

  let w = side;
  while (w / 2 >= targetPx) {
    const nextW = Math.floor(w / 2);
    const stepCanvas = document.createElement('canvas');
    stepCanvas.width = nextW;
    stepCanvas.height = nextW;
    const stepCtx = stepCanvas.getContext('2d');
    if (!stepCtx) break;
    stepCtx.imageSmoothingEnabled = true;
    stepCtx.imageSmoothingQuality = 'high';
    stepCtx.drawImage(curCanvas, 0, 0, w, w, 0, 0, nextW, nextW);
    curCanvas = stepCanvas;
    w = nextW;
  }

  const outCtx = canvas.getContext('2d');
  if (!outCtx) return;
  outCtx.clearRect(0, 0, targetPx, targetPx);
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';
  outCtx.drawImage(curCanvas, 0, 0, w, w, 0, 0, targetPx, targetPx);
}

interface DevAvatarProps {
  src: string;
  alt: string;
  letter: string;
}

const DevAvatar: React.FC<DevAvatarProps> = ({ src, alt, letter }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled || !canvasRef.current) return;
      drawCrispAvatar(img, canvasRef.current, AVATAR_CSS_SIZE);
    };
    img.onerror = () => {
      if (!cancelled) setFailed(true);
    };
    img.src = src;

    const handleResize = () => {
      if (!cancelled && img.complete && img.naturalWidth > 0 && canvasRef.current) {
        drawCrispAvatar(img, canvasRef.current, AVATAR_CSS_SIZE);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
    };
  }, [src]);

  if (failed) {
    return <span className="dev-avatar-fallback font-pixel">{letter}</span>;
  }

  return (
    <canvas
      ref={canvasRef}
      className="dev-avatar-canvas"
      aria-label={alt}
      role="img"
      style={{ width: AVATAR_CSS_SIZE, height: AVATAR_CSS_SIZE }}
    />
  );
};

interface AboutUsModalProps {
  onClose: () => void;
}

export const AboutUsModal: React.FC<AboutUsModalProps> = ({ onClose }) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="about-title">
      <div className="modal-panel modal-panel--cyan">
        <div className="about-content">
          <h2 id="about-title" className="about-title font-pixel">
            DEVELOPERS
          </h2>
          <div className="modal-rule" style={{ backgroundColor: 'rgba(22, 78, 99, 0.5)' }} />

          <h3 className="about-subtitle font-pixel">ABOUT US</h3>

          <div className="dev-cards-grid">
            {DEVELOPERS.map((dev) => (
              <div
                key={dev.name}
                className="dev-card"
                style={{
                  backgroundColor: dev.bg,
                  borderColor: dev.border,
                }}
              >
                <div
                  className="dev-avatar-frame"
                  style={{
                    borderColor: dev.accent,
                    backgroundColor: dev.border,
                  }}
                >
                  <DevAvatar src={dev.photo} alt={dev.name} letter={dev.letter} />
                </div>
                <div className="dev-name font-pixel" style={{ color: dev.accent }}>
                  {dev.name}
                </div>
                <div className="dev-role font-vt">{dev.role}</div>
              </div>
            ))}
          </div>

          <div className="about-project-tag font-vt">BUP CSE - 4 • 2-2 GAME PROJECT • PAC-MAN CLASSIC GAME</div>

          <button
            type="button"
            className="arcade-btn"
            style={{
              width: '100%',
              height: 54,
              borderRadius: 8,
              backgroundColor: COLORS.CYAN950,
              borderColor: COLORS.CYAN500,
              color: COLORS.CYAN200,
              fontSize: 12,
            }}
            onClick={onClose}
          >
            PRESS ENTER OR CLICK TO RETURN
          </button>
        </div>
      </div>
    </div>
  );
};
