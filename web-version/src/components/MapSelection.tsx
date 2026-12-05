import React, { useEffect, useRef } from 'react';
import { COLORS, MAPS, MAP_NAMES, TILE } from '../game/GameConfig';

interface MapPreviewProps {
  mapIndex: number;
}

const MapPreview: React.FC<MapPreviewProps> = ({ mapIndex }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const map = MAPS[mapIndex];
    const rows = map.length;
    const cols = map[0].length;
    const ts = Math.min(294 / cols, 82 / rows);
    const pw = Math.round(ts * cols);
    const ph = Math.round(ts * rows);
    const ox = Math.floor((canvas.width - pw) / 2);
    const oy = Math.floor((canvas.height - ph) / 2);

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = map[r][c];
        const x = ox + c * ts;
        const y = oy + r * ts;
        if (t === TILE.WALL) {
          ctx.fillStyle = COLORS.BLUE600;
          ctx.fillRect(x, y, ts, ts);
        } else if (t === TILE.FOOD) {
          ctx.fillStyle = COLORS.DOT_FALLBACK;
          ctx.beginPath();
          ctx.arc(x + ts * 0.5, y + ts * 0.5, ts * 0.16, 0, Math.PI * 2);
          ctx.fill();
        } else if (t === TILE.POWER) {
          ctx.fillStyle = COLORS.YELLOW400;
          ctx.beginPath();
          ctx.arc(x + ts * 0.5, y + ts * 0.5, ts * 0.38, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }, [mapIndex]);

  return (
    <div className="map-preview-box">
      <canvas ref={canvasRef} width={294} height={82} className="map-preview-canvas" />
    </div>
  );
};

interface MapSelectionProps {
  onSelectMap: (mapIndex: number) => void;
  onBack: () => void;
  onHover?: () => void;
}

export const MapSelection: React.FC<MapSelectionProps> = ({ onSelectMap, onBack, onHover }) => {
  return (
    <div className="map-select-screen" data-testid="map-selection">
      <h2 className="map-select-title font-pixel">CHOOSE YOUR MAP</h2>

      <div className="map-card-list">
        {MAPS.map((_, idx) => (
          <button
            key={MAP_NAMES[idx]}
            type="button"
            className="map-card"
            onClick={() => onSelectMap(idx)}
            onMouseEnter={onHover}
          >
            <MapPreview mapIndex={idx} />
            <div className="map-card-info">
              <div className="map-card-index font-pixel">MAP - {idx + 1}</div>
              <div className="map-card-name font-vt">{MAP_NAMES[idx]}</div>
            </div>
          </button>
        ))}
      </div>

      <button
        type="button"
        className="arcade-btn arcade-btn--small"
        onClick={onBack}
        onMouseEnter={onHover}
      >
        &lt; BACK
      </button>
    </div>
  );
};
