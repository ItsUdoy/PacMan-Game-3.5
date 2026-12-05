import React, { useEffect } from 'react';
import { COLORS } from '../game/GameConfig';
import { ArcadeIcon } from './ArcadeIcon';
import type { LeaderboardEntry } from '../types/game';

interface LeaderboardModalProps {
  entries: LeaderboardEntry[];
  highlightedEntryId: string | null;
  onReturnToMenu: () => void;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  entries,
  highlightedEntryId,
  onReturnToMenu,
  onClose,
}) => {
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

  const rows = Array.from({ length: 10 }, (_, idx) => entries[idx] ?? null);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="leaderboard-title">
      <div className="modal-panel modal-panel--purple">
        <div className="crt-scanlines" />
        <div className="leaderboard-content">
          <div className="leaderboard-heading">
            <span style={{ color: COLORS.YELLOW400 }}>
              <ArcadeIcon type="trophy" size={20} />
            </span>
            <h2 id="leaderboard-title" className="leaderboard-title font-pixel">
              TOP 10 LEADERBOARD
            </h2>
          </div>

          <div className="leaderboard-table-wrap">
            <table className="leaderboard-table">
              <colgroup>
                <col style={{ width: '6%' }} />
                <col style={{ width: '28%' }} />
                <col style={{ width: '13%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '9%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '18%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>#</th>
                  <th style={{ textAlign: 'left', paddingLeft: 10 }}>PLAYER</th>
                  <th>SCORE</th>
                  <th>MAP</th>
                  <th>DIFF</th>
                  <th>MAZES</th>
                  <th>HEARTS</th>
                  <th>DATE</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((entry, idx) => {
                  if (!entry) {
                    return (
                      <tr key={`empty-${idx}`} className="leaderboard-empty">
                        <td>{idx + 1}</td>
                        <td>---</td>
                        <td>---</td>
                        <td>---</td>
                        <td>---</td>
                        <td>---</td>
                        <td>---</td>
                        <td>--/--/--</td>
                      </tr>
                    );
                  }

                  const isHighlighted = entry.id === highlightedEntryId;
                  const rankColor =
                    idx === 0
                      ? COLORS.YELLOW400
                      : idx === 1
                        ? COLORS.SLATE300
                        : idx === 2
                          ? COLORS.PINK400
                          : COLORS.CYAN300;
                  const scoreColor = idx < 3 ? rankColor : COLORS.CYAN300;
                  const playerColor = isHighlighted ? COLORS.YELLOW300 : '#FFFFFF';

                  return (
                    <tr key={entry.id} className={isHighlighted ? 'leaderboard-row-highlight' : undefined}>
                      <td style={{ color: rankColor }}>{idx + 1}</td>
                      <td className="col-player" style={{ color: playerColor }}>
                        {(isHighlighted ? '> ' : '') + entry.playerName}
                      </td>
                      <td style={{ color: scoreColor }}>{entry.score.toLocaleString('en-US')}</td>
                      <td style={{ color: COLORS.SLATE300 }}>{entry.map}</td>
                      <td style={{ color: COLORS.SLATE300 }}>{entry.difficulty}</td>
                      <td style={{ color: COLORS.SLATE300 }}>{entry.mazesCleared}</td>
                      <td style={{ color: COLORS.SLATE300 }}>{entry.extraHeartsEarned}</td>
                      <td style={{ color: COLORS.SLATE300 }}>{entry.date}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            className="arcade-btn arcade-btn--small"
            style={{ width: 170, height: 46 }}
            onClick={onReturnToMenu}
          >
            RETURN
          </button>
        </div>
      </div>
    </div>
  );
};
