import { motion } from 'motion/react';
import { CowrieShell } from './CowrieShell';
import {
  PATHS,
  PLAYER_META,
  PLAYERS_ORDER,
  SAFE_SQUARES,
  isTokenMovable,
  type PlayerColor,
  type TokenState,
} from '../game/constants';

interface GameBoardProps {
  tokens: Record<PlayerColor, TokenState[]>;
  activeColors: PlayerColor[];
  currentTurn: PlayerColor;
  activeShellColor: PlayerColor | null;
  perPlayerShells: Record<PlayerColor, boolean[]>;
  isTossing: boolean;
  canToss: boolean;
  hasRolled: boolean;
  rollScore: number | null;
  awaitTokenSelect: boolean;
  moveDist: number | null;
  isMovingAnimation: boolean;
  highlightedCell: { coord: string; type: 'step' | 'turn'; seq: number } | null;
  boardTheme: 'parchment' | 'sandalwood';
  onTokenClick: (color: PlayerColor, tokenId: number) => void;
  onTossShells: () => void;
}

export function GameBoard({
  tokens,
  activeColors,
  currentTurn,
  activeShellColor,
  perPlayerShells,
  isTossing,
  canToss,
  hasRolled,
  rollScore,
  awaitTokenSelect,
  moveDist,
  isMovingAnimation,
  highlightedCell,
  boardTheme,
  onTokenClick,
  onTossShells,
}: GameBoardProps) {
  const canClickToken = (color: PlayerColor, token: TokenState) =>
    awaitTokenSelect &&
    !isMovingAnimation &&
    color === currentTurn &&
    isTokenMovable(token, moveDist);

  // Build map of board cells -> tokens on that cell
  const cellTokensMap = new Map<string, Array<{ color: PlayerColor; token: TokenState }>>();
  for (const color of activeColors) {
    for (const tok of tokens[color]) {
      if (tok.step >= 0) {
        const coord = PATHS[color][tok.step];
        const existing = cellTokensMap.get(coord) ?? [];
        existing.push({ color, token: tok });
        cellTokensMap.set(coord, existing);
      }
    }
  }

  // Destination preview coordinates for movable tokens of active player
  const previewCoords = new Set<string>();
  if (awaitTokenSelect && moveDist && !isMovingAnimation) {
    for (const tok of tokens[currentTurn]) {
      if (isTokenMovable(tok, moveDist)) {
        const nextStep = tok.step === -1 ? 0 : tok.step + moveDist;
        previewCoords.add(PATHS[currentTurn][nextStep]);
      }
    }
  }

  const renderYard = (color: PlayerColor, orientation: 'horizontal' | 'vertical') => {
    if (!activeColors.includes(color)) return null;
    const yardTokens = tokens[color].filter((t) => t.step === -1);
    const isTurn = currentTurn === color;
    const meta = PLAYER_META[color];

    return (
      <div
        className={`flex ${
          orientation === 'horizontal' ? 'flex-row px-2.5 py-1' : 'flex-col py-2 px-1'
        } items-center justify-center gap-1.5 rounded-2xl border transition-all duration-200 ${
          isTurn
            ? `bg-[#2b1509]/95 ${meta.ringClass} shadow-[0_0_16px_rgba(245,158,11,0.35)]`
            : 'bg-[#1d0e06]/85 border-amber-900/50'
        }`}
      >
        {yardTokens.length === 0 ? (
          <span className="text-[10px] font-medium text-amber-200/45 px-1">0</span>
        ) : (
          yardTokens.map((tok) => {
            const movable = canClickToken(color, tok);
            return (
              <button
                key={`${color}-yard-${tok.id}`}
                type="button"
                disabled={!movable}
                onClick={() => movable && onTokenClick(color, tok.id)}
                aria-label={`${meta.englishLabel} token ${tok.id + 1} in yard`}
                className={`token-pawn w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center text-[10px] font-bold ${meta.tokenGradient} ${meta.tokenText} ${
                  movable ? 'token-glow cursor-pointer ring-2 ring-yellow-300' : 'cursor-default opacity-90'
                }`}
              >
                {tok.id + 1}
              </button>
            );
          })
        )}
      </div>
    );
  };

  const renderShellStation = (color: PlayerColor, orientation: 'horizontal' | 'vertical') => {
    if (!activeColors.includes(color)) return null;

    const meta = PLAYER_META[color];
    const isShellForward = activeShellColor === color;
    const isTurnOwner = currentTurn === color;
    const playerShellFaces = perPlayerShells[color];
    const isInteractive = isShellForward && isTurnOwner && canToss && !hasRolled;
    const showTossing = isShellForward && isTurnOwner && isTossing;
    const showScoreBadge = isShellForward && isTurnOwner && hasRolled && rollScore !== null && !isTossing;

    // Forward vector from player's resting position toward the board throwing area
    const forwardTarget =
      color === 'red'
        ? { x: 0, y: -10 }
        : color === 'green'
          ? { x: 0, y: 10 }
          : color === 'blue'
            ? { x: 10, y: 0 }
            : { x: -10, y: 0 };

    return (
      <div className="relative flex items-center justify-center">
        {/* Resting slot backdrop + active throwing zone outline */}
        <div
          className={`relative rounded-2xl border border-dashed transition-colors duration-300 ${
            orientation === 'horizontal' ? 'px-1.5 py-1' : 'p-1'
          } ${
            isShellForward
              ? `${meta.ringClass} bg-[#2b170c]/75`
              : 'border-white/10 bg-[#180e08]/60'
          }`}
        >
          <motion.button
            type="button"
            disabled={!isInteractive}
            onClick={(e) => {
              e.stopPropagation();
              if (isInteractive) onTossShells();
            }}
            aria-label={
              isInteractive
                ? `${meta.englishLabel} throw cowrie shells`
                : `${meta.englishLabel} cowrie shells`
            }
            initial={false}
            animate={
              isShellForward
                ? {
                    x: forwardTarget.x,
                    y: forwardTarget.y,
                    scale: 1.06,
                    opacity: 1,
                  }
                : {
                    x: 0,
                    y: 0,
                    scale: 0.88,
                    opacity: 0.62,
                  }
            }
            transition={{
              type: 'spring',
              stiffness: 280,
              damping: 24,
            }}
            className={`relative rounded-xl border transition-shadow duration-200 ${
              orientation === 'horizontal'
                ? 'flex items-center gap-1 px-2 py-1'
                : 'grid grid-cols-2 gap-1 p-1.5'
            } ${
              isShellForward
                ? `bg-[#2c170b] ${meta.ringClass} shadow-[0_0_18px_rgba(245,158,11,0.4)] ${
                    isInteractive ? 'cursor-pointer ring-2 ring-amber-400/80' : 'cursor-default'
                  }`
                : 'bg-[#1c1009] border-white/10 pointer-events-none cursor-default'
            }`}
          >
            {playerShellFaces.map((isOpen, idx) => (
              <CowrieShell key={idx} isOpen={isOpen} tossing={showTossing} size="xs" />
            ))}

            {/* Score Result Badge ONLY after active player clicks & throws, or '?' prompt when waiting */}
            {showScoreBadge ? (
              <span
                className={`absolute -top-2.5 -right-2.5 min-w-[22px] h-[22px] px-1.5 rounded-full text-[11px] font-extrabold flex items-center justify-center shadow-md tabular-nums ${meta.badgeBg}`}
              >
                {rollScore}
              </span>
            ) : (
              isInteractive &&
              !showTossing && (
                <span className="absolute -top-2.5 -right-2.5 min-w-[20px] h-[20px] px-1 rounded-full bg-amber-400 text-amber-950 text-[10px] font-extrabold flex items-center justify-center shadow-md">
                  ?
                </span>
              )
            )}
          </motion.button>
        </div>
      </div>
    );
  };

  return (
    <div className="relative flex flex-col items-center justify-center w-full">
      {/* Top Player Zone (Green) */}
      <div className="mb-2.5 min-h-[46px] flex items-center justify-center gap-3">
        {renderYard('green', 'horizontal')}
        {renderShellStation('green', 'horizontal')}
      </div>

      {/* Middle Row: Left Zone (Blue) + 5x5 Board + Right Zone (Yellow) */}
      <div className="flex items-center justify-center gap-2 sm:gap-3.5 w-full">
        <div className="min-w-[54px] sm:min-w-[68px] flex flex-col items-center justify-center gap-2.5">
          {renderYard('blue', 'vertical')}
          {renderShellStation('blue', 'vertical')}
        </div>

        {/* 5x5 Wooden Board */}
        <div className="wood-frame p-2 sm:p-2.5 rounded-2xl w-[62vw] h-[62vw] max-w-[336px] max-h-[336px] sm:w-[70vw] sm:h-[70vw] sm:max-w-[376px] sm:max-h-[376px] relative shrink-0">
          <div
            className={`${
              boardTheme === 'sandalwood' ? 'sandalwood-board' : 'parchment-board'
            } w-full h-full border-2 border-[#5c2a0a] grid grid-cols-5 grid-rows-5 rounded-xl shadow-inner overflow-hidden relative`}
          >
            {Array.from({ length: 5 }, (_, r) =>
              Array.from({ length: 5 }, (_, c) => {
                const coord = `${r},${c}`;
                const isCenter = coord === '2,2';
                const isSafe = SAFE_SQUARES.includes(coord);
                const cellItems = cellTokensMap.get(coord) ?? [];
                const isHighlighted = highlightedCell?.coord === coord;
                const isPreview = previewCoords.has(coord);

                const entryOwner = PLAYERS_ORDER.find((p) => PLAYER_META[p].entryCoord === coord);

                const animClass = isHighlighted
                  ? highlightedCell.type === 'turn'
                    ? 'turn-slow-cell'
                    : 'step-active-cell'
                  : '';

                const compactSize =
                  cellItems.length >= 4
                    ? 'w-4 h-4 sm:w-5 sm:h-5 text-[8px]'
                    : cellItems.length >= 2
                      ? 'w-5 h-5 sm:w-6 sm:h-6 text-[9px]'
                      : 'w-6 h-6 sm:w-7 sm:h-7 text-[10px]';

                return (
                  <div
                    key={coord}
                    data-cell={coord}
                    className={`relative border border-[#7c3f17]/55 flex items-center justify-center ${
                      isCenter ? 'bg-amber-400/25' : ''
                    } ${isSafe && !isCenter ? 'cell-cross' : ''} ${animClass}`}
                  >
                    {/* Center Throne (పంట) */}
                    {isCenter && (
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-tr from-amber-600 to-amber-300 rounded-lg rotate-45 flex items-center justify-center shadow-md border border-amber-800 pointer-events-none">
                        <span className="-rotate-45 text-amber-950 font-extrabold text-xs sm:text-sm">★</span>
                      </div>
                    )}

                    {/* Entry Direction Indicator */}
                    {entryOwner && (
                      <span
                        className={`absolute pointer-events-none font-black text-[9px] sm:text-[10px] opacity-80 ${
                          entryOwner === 'red'
                            ? 'bottom-0.5 text-red-800'
                            : entryOwner === 'green'
                              ? 'top-0.5 text-emerald-800'
                              : entryOwner === 'blue'
                                ? 'left-0.5 text-blue-800'
                                : 'right-0.5 text-amber-900'
                        }`}
                      >
                        {PLAYER_META[entryOwner].entryArrow}
                      </span>
                    )}

                    {/* Subtle destination indicator */}
                    {isPreview && (
                      <span className="absolute inset-1.5 rounded-lg border-2 border-dashed border-amber-700/80 bg-yellow-300/25 pointer-events-none" />
                    )}

                    {/* Tokens on this square */}
                    <div className="absolute inset-0 flex items-center justify-center flex-wrap gap-0.5 p-0.5 z-10 pointer-events-none">
                      {cellItems.map(({ color, token }) => {
                        const movable = canClickToken(color, token);
                        const meta = PLAYER_META[color];
                        return (
                          <button
                            key={`${color}-${token.id}`}
                            type="button"
                            disabled={!movable}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (movable) onTokenClick(color, token.id);
                            }}
                            aria-label={`${meta.englishLabel} token ${token.id + 1}`}
                            className={`token-pawn pointer-events-auto flex items-center justify-center font-extrabold ${compactSize} ${meta.tokenGradient} ${meta.tokenText} ${
                              movable
                                ? 'token-glow cursor-pointer ring-2 ring-yellow-200'
                                : 'cursor-default'
                            }`}
                          >
                            {token.step === 24 ? '★' : token.id + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              }),
            )}
          </div>
        </div>

        <div className="min-w-[54px] sm:min-w-[68px] flex flex-col items-center justify-center gap-2.5">
          {renderYard('yellow', 'vertical')}
          {renderShellStation('yellow', 'vertical')}
        </div>
      </div>

      {/* Bottom Player Zone (Red) */}
      <div className="mt-2.5 min-h-[46px] flex items-center justify-center gap-3">
        {renderYard('red', 'horizontal')}
        {renderShellStation('red', 'horizontal')}
      </div>
    </div>
  );
}
