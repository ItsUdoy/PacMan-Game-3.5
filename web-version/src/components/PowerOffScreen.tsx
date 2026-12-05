import React from 'react';
import { COLORS } from '../game/GameConfig';
import { ArcadeIcon } from './ArcadeIcon';

interface PowerOffScreenProps {
  onRestart: () => void;
}

export const PowerOffScreen: React.FC<PowerOffScreenProps> = ({ onRestart }) => {
  return (
    <div className="poweroff-screen" data-testid="poweroff-screen">
      <div className="exit-pulse-icon">
        <ArcadeIcon type="power" size={64} />
      </div>
      <h2 className="poweroff-title font-pixel">GAME TERMINATED</h2>
      <div className="poweroff-subtitle font-vt">THANKS FOR PLAYING PAC-MAN!</div>
      <button
        type="button"
        className="arcade-btn"
        style={{
          width: 340,
          maxWidth: '100%',
          height: 54,
          borderRadius: 8,
          backgroundColor: COLORS.RED950,
          borderColor: COLORS.RED500,
          color: COLORS.RED200,
          fontSize: 12,
        }}
        onClick={onRestart}
      >
        RESTART MACHINE
      </button>
    </div>
  );
};
