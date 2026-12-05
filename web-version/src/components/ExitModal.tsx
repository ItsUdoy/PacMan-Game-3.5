import React, { useEffect } from 'react';
import { COLORS } from '../game/GameConfig';
import { ArcadeIcon } from './ArcadeIcon';

interface ExitModalProps {
  onConfirmExit: () => void;
  onCancel: () => void;
}

export const ExitModal: React.FC<ExitModalProps> = ({ onConfirmExit, onCancel }) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        onConfirmExit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onConfirmExit, onCancel]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="exit-title">
      <div className="modal-panel modal-panel--red">
        <div className="crt-scanlines" />
        <div className="exit-content">
          <h2 id="exit-title" className="exit-title font-pixel">
            EXIT GAME
          </h2>
          <div className="exit-subtitle font-vt">THANKS FOR PLAYING PAC-MAN!</div>

          <div className="exit-pulse-icon">
            <ArcadeIcon type="power" size={58} />
          </div>

          <button
            type="button"
            className="arcade-btn"
            style={{
              width: '100%',
              height: 52,
              borderRadius: 8,
              backgroundColor: COLORS.RED950,
              borderColor: COLORS.RED500,
              color: COLORS.RED200,
              fontSize: 12,
            }}
            onClick={onConfirmExit}
          >
            YES, EXIT GAME
          </button>

          <button
            type="button"
            className="arcade-btn arcade-btn--small"
            style={{ width: '100%', height: 48, borderRadius: 8, fontSize: 12 }}
            onClick={onCancel}
          >
            CANCEL
          </button>
        </div>
      </div>
    </div>
  );
};
