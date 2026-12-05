import React from 'react';
import { ArcadeIcon } from './ArcadeIcon';
import { TitleLogo } from './TitleLogo';

interface MainMenuProps {
  onStartGame: () => void;
  onShowLeaderboard: () => void;
  onShowHowToPlay: () => void;
  onShowAboutUs: () => void;
  onShowExit: () => void;
  onButtonHover?: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartGame,
  onShowLeaderboard,
  onShowHowToPlay,
  onShowAboutUs,
  onShowExit,
  onButtonHover,
}) => {
  return (
    <div className="main-menu" data-testid="main-menu">
      <TitleLogo />

      <div className="menu-box">
        <button
          type="button"
          className="arcade-btn arcade-btn--menu"
          onClick={onStartGame}
          onMouseEnter={onButtonHover}
        >
          <span>&gt; START GAME</span>
          <ArcadeIcon type="play" size={14} />
        </button>

        <button
          type="button"
          className="arcade-btn arcade-btn--menu"
          onClick={onShowLeaderboard}
          onMouseEnter={onButtonHover}
        >
          <span>&gt; LEADERBOARD</span>
          <ArcadeIcon type="trophy" size={17} />
        </button>

        <button
          type="button"
          className="arcade-btn arcade-btn--menu"
          onClick={onShowHowToPlay}
          onMouseEnter={onButtonHover}
        >
          <span>&gt; HOW TO PLAY</span>
          <ArcadeIcon type="gamepad" size={14} />
        </button>

        <button
          type="button"
          className="arcade-btn arcade-btn--menu"
          onClick={onShowAboutUs}
          onMouseEnter={onButtonHover}
        >
          <span>&gt; ABOUT US</span>
          <ArcadeIcon type="users" size={14} />
        </button>

        <button
          type="button"
          className="arcade-btn arcade-btn--menu"
          onClick={onShowExit}
          onMouseEnter={onButtonHover}
        >
          <span>&gt; EXIT</span>
          <ArcadeIcon type="power" size={14} />
        </button>
      </div>

      <div className="menu-hints">
        <div className="menu-hint-primary font-vt">USE ARROWS / WASD TO MOVE PAC-MAN</div>
        <div className="menu-hint-secondary font-vt">PRESS [P] TO PAUSE GAME</div>
      </div>
    </div>
  );
};
