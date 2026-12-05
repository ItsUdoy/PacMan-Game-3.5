import React, { useEffect, useRef, useState } from 'react';
import { DIFFICULTY_LABELS, MAP_NAMES } from '../game/GameConfig';
import { ArcadeIcon } from './ArcadeIcon';
import type { DifficultyIndex } from '../types/game';

interface PlayerNameModalProps {
  selectedMap: number;
  initialName: string;
  initialDifficulty: DifficultyIndex;
  onStart: (playerName: string, difficulty: DifficultyIndex) => void;
  onClose: () => void;
}

export const PlayerNameModal: React.FC<PlayerNameModalProps> = ({
  selectedMap,
  initialName,
  initialDifficulty,
  onStart,
  onClose,
}) => {
  const [name, setName] = useState(initialName);
  const [difficulty, setDifficulty] = useState<DifficultyIndex>(initialDifficulty);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = inputRef.current;
    if (el) {
      el.focus();
      el.select();
    }
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('PLEASE ENTER A NAME');
      return;
    }
    if (trimmed.length > 12) {
      setError('NAME MUST BE 12 CHARACTERS OR LESS');
      return;
    }
    setError('');
    onStart(trimmed, difficulty);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="player-name-title">
      <div className="modal-panel modal-panel--purple">
        <div className="crt-scanlines" />
        <form className="name-modal-content" onSubmit={handleSubmit}>
          <h2 id="player-name-title" className="name-modal-title font-pixel">
            ENTER YOUR NAME
          </h2>

          <div className="name-modal-map font-vt">MAP: {MAP_NAMES[selectedMap]}</div>

          <input
            ref={inputRef}
            type="text"
            className="name-input"
            value={name}
            maxLength={12}
            onChange={(e) => {
              setName(e.target.value.slice(0, 12));
              if (error) setError('');
            }}
            aria-label="Player Name"
          />

          <div className="name-error font-vt" role="alert">
            {error || '\u00A0'}
          </div>

          <div className="difficulty-label font-vt">DIFFICULTY:</div>
          <div className="difficulty-radios" role="radiogroup" aria-label="Difficulty">
            {DIFFICULTY_LABELS.map((label, idx) => (
              <label key={label} className="difficulty-option font-vt">
                <input
                  type="radio"
                  name="difficulty"
                  checked={difficulty === idx}
                  onChange={() => setDifficulty(idx as DifficultyIndex)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <button
            type="submit"
            className="arcade-btn arcade-btn--menu"
            style={{ maxWidth: 320, height: 54, fontSize: 13 }}
          >
            <span>START GAME</span>
            <ArcadeIcon type="play" size={13} />
          </button>

          <button type="button" className="arcade-btn arcade-btn--small" onClick={onClose}>
            &lt; BACK
          </button>
        </form>
      </div>
    </div>
  );
};
