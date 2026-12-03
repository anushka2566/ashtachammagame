import { Bot, User } from 'lucide-react';
import { PLAYER_META, type PlayerConfig, type TokenState } from '../game/constants';

interface PlayerHudGridProps {
  players: PlayerConfig[];
  tokens: Record<PlayerConfig['color'], TokenState[]>;
  currentTurn: PlayerConfig['color'];
  bonusChance: boolean;
}

export function PlayerHudStrip({ players, tokens, currentTurn, bonusChance }: PlayerHudGridProps) {
  const activePlayers = players.filter((p) => p.active);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
      {activePlayers.map((player) => {
        const meta = PLAYER_META[player.color];
        const isTurn = player.color === currentTurn;
        const pTokens = tokens[player.color];
        const homeCount = pTokens.filter((t) => t.step === 24).length;

        return (
          <div
            key={player.color}
            className={`relative flex items-center justify-between gap-2 px-3 py-2 rounded-2xl border transition-all duration-200 ${
              isTurn
                ? `bg-[#2B1B12] ${meta.ringClass} ring-1 shadow-md`
                : 'bg-[#21150E]/85 border-white/10 opacity-80'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div
                className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center ${meta.badgeBg} shadow-sm`}
              >
                {player.isBot ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#F7EFE6] truncate">{player.name}</div>
                <div className="text-[11px] text-amber-200/70 flex items-center gap-1 tabular-nums">
                  <span>
                    {isTurn
                      ? player.isBot
                        ? bonusChance
                          ? 'CPU బోనస్'
                          : 'CPU వంతు'
                        : bonusChance
                          ? 'బోనస్ వంతు'
                          : 'మీ వంతు'
                      : player.isBot
                        ? 'కంప్యూటర్'
                        : 'వేచి ఉంది'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>★ {homeCount}/4</span>
                </div>
              </div>
            </div>

            {/* 4 mini token progress pips */}
            <div className="grid grid-cols-2 gap-1 shrink-0" aria-label={`${homeCount} of 4 home`}>
              {pTokens.map((t) => (
                <span
                  key={t.id}
                  className={`w-2 h-2 rounded-full border ${
                    t.step === 24
                      ? 'bg-amber-400 border-amber-200'
                      : t.step >= 0
                        ? `${meta.badgeBg} border-white/40`
                        : 'bg-white/10 border-white/20'
                  }`}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
