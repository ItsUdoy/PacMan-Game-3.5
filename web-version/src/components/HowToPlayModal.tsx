import React, { useEffect } from 'react';
import { COLORS } from '../game/GameConfig';

interface HowToPlayModalProps {
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose }) => {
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
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="howto-title">
      <div className="modal-panel modal-panel--pink">
        <div className="crt-scanlines" />
        <div className="howto-content">
          <h2 id="howto-title" className="howto-title font-pixel">
            HOW TO PLAY
          </h2>
          <div className="modal-rule" style={{ backgroundColor: 'rgba(131, 24, 67, 0.5)' }} />

          <h3 className="howto-section-heading font-pixel">OBJECTIVE:</h3>
          <p className="howto-section-body font-vt">
            Guide Pac-Man through the maze to eat all the food while avoiding the four colorful ghosts.
          </p>

          <h3 className="howto-section-heading font-pixel">KEYBOARD CONTROLS:</h3>
          <p className="howto-section-body font-vt">
            <span className="howto-key">UP / W:</span> Move Up
            <br />
            <span className="howto-key">DOWN / S:</span> Move Down
            <br />
            <span className="howto-key">LEFT / A:</span> Move Left
            <br />
            <span className="howto-key">RIGHT / D:</span> Move Right
            <br />
            <span className="howto-key">P KEY:</span> Pause Game
          </p>

          <h3 className="howto-section-heading font-pixel">POWER PELLETS &amp; GHOSTS:</h3>
          <p className="howto-section-body font-vt">
            Eat the larger flashing Power Pellets to turn ghosts vulnerable (blue) for a short period. Eat blue ghosts
            for bonus points!
          </p>

          <button
            type="button"
            className="arcade-btn"
            style={{
              width: '100%',
              height: 54,
              borderRadius: 8,
              backgroundColor: COLORS.PINK950,
              borderColor: COLORS.PINK500,
              color: COLORS.PINK200,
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
