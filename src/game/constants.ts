export type PlayerColor = 'red' | 'blue' | 'green' | 'yellow';

export interface TokenState {
  id: number;
  step: number; // -1 = outside yard, 0..23 = board path, 24 = center home (పంట)
}

export interface PlayerConfig {
  color: PlayerColor;
  name: string;
  isBot: boolean;
  active: boolean;
}

export interface MoveLogEntry {
  id: string;
  color: PlayerColor;
  playerName: string;
  message: string;
  roll?: number;
  time: string;
}

export type GamePhase = 'PLAYING' | 'PAUSED' | 'STOPPED' | 'GAME_OVER';

export const PLAYERS_ORDER: PlayerColor[] = ['red', 'blue', 'green', 'yellow'];

export const SAFE_SQUARES: readonly string[] = [
  '4,2',
  '3,2', // Red
  '0,2',
  '1,2', // Green
  '2,0',
  '2,1', // Blue
  '2,4',
  '2,3', // Yellow
  '2,2', // Center Panta
];

export const PATHS: Record<PlayerColor, readonly string[]> = {
  red: [
    '4,2', '4,3', '4,4', '3,4', '2,4', '1,4', '0,4', '0,3', '0,2', '0,1', '0,0', '1,0', '2,0', '3,0', '4,0', '4,1',
    '3,1', '2,1', '1,1', '1,2', '1,3', '2,3', '3,3', '3,2',
    '2,2',
  ],
  blue: [
    '2,0', '3,0', '4,0', '4,1', '4,2', '4,3', '4,4', '3,4', '2,4', '1,4', '0,4', '0,3', '0,2', '0,1', '0,0', '1,0',
    '1,1', '1,2', '1,3', '2,3', '3,3', '3,2', '3,1', '2,1',
    '2,2',
  ],
  green: [
    '0,2', '0,1', '0,0', '1,0', '2,0', '3,0', '4,0', '4,1', '4,2', '4,3', '4,4', '3,4', '2,4', '1,4', '0,4', '0,3',
    '1,3', '2,3', '3,3', '3,2', '3,1', '2,1', '1,1', '1,2',
    '2,2',
  ],
  yellow: [
    '2,4', '1,4', '0,4', '0,3', '0,2', '0,1', '0,0', '1,0', '2,0', '3,0', '4,0', '4,1', '4,2', '4,3', '4,4', '3,4',
    '3,3', '3,2', '3,1', '2,1', '1,1', '1,2', '1,3', '2,3',
    '2,2',
  ],
};

export interface PlayerVisualMeta {
  color: PlayerColor;
  teluguLabel: string;
  englishLabel: string;
  defaultName: string;
  hex: string;
  ringClass: string;
  surfaceTint: string;
  badgeBg: string;
  tokenGradient: string;
  tokenText: string;
  entryCoord: string;
  entryArrow: string;
}

export const PLAYER_META: Record<PlayerColor, PlayerVisualMeta> = {
  red: {
    color: 'red',
    teluguLabel: 'రెడ్',
    englishLabel: 'Red',
    defaultName: 'రెడ్ (Red)',
    hex: '#EF4444',
    ringClass: 'ring-red-400 border-red-400/70',
    surfaceTint: 'bg-red-500/15',
    badgeBg: 'bg-red-600 text-white',
    tokenGradient: 'bg-gradient-to-tr from-red-700 to-rose-400 border border-red-100',
    tokenText: 'text-white',
    entryCoord: '4,2',
    entryArrow: '▲',
  },
  blue: {
    color: 'blue',
    teluguLabel: 'బ్లూ',
    englishLabel: 'Blue',
    defaultName: 'బ్లూ (Blue)',
    hex: '#3B82F6',
    ringClass: 'ring-blue-400 border-blue-400/70',
    surfaceTint: 'bg-blue-500/15',
    badgeBg: 'bg-blue-600 text-white',
    tokenGradient: 'bg-gradient-to-tr from-blue-700 to-cyan-400 border border-blue-100',
    tokenText: 'text-white',
    entryCoord: '2,0',
    entryArrow: '▶',
  },
  green: {
    color: 'green',
    teluguLabel: 'గ్రీన్',
    englishLabel: 'Green',
    defaultName: 'గ్రీన్ (Green)',
    hex: '#22C55E',
    ringClass: 'ring-emerald-400 border-emerald-400/70',
    surfaceTint: 'bg-emerald-500/15',
    badgeBg: 'bg-emerald-600 text-white',
    tokenGradient: 'bg-gradient-to-tr from-green-700 to-emerald-400 border border-green-100',
    tokenText: 'text-white',
    entryCoord: '0,2',
    entryArrow: '▼',
  },
  yellow: {
    color: 'yellow',
    teluguLabel: 'ఎల్లో',
    englishLabel: 'Yellow',
    defaultName: 'ఎల్లో (Yellow)',
    hex: '#EAB308',
    ringClass: 'ring-amber-400 border-amber-400/70',
    surfaceTint: 'bg-amber-500/15',
    badgeBg: 'bg-amber-500 text-amber-950',
    tokenGradient: 'bg-gradient-to-tr from-amber-600 to-yellow-300 border border-yellow-100',
    tokenText: 'text-amber-950',
    entryCoord: '2,4',
    entryArrow: '◀',
  },
};

export function isTokenMovable(token: TokenState, dist: number | null): boolean {
  if (!dist) return false;
  if (token.step === -1) {
    return dist === 4 || dist === 8;
  }
  return token.step + dist <= 24;
}

export function getScoreLabel(score: number): { telugu: string; english: string } {
  if (score === 8) return { telugu: 'అష్టా', english: 'Ashta' };
  if (score === 4) return { telugu: 'చెమ్మా', english: 'Chamma' };
  if (score === 1) return { telugu: 'ఒకటి', english: 'One' };
  if (score === 2) return { telugu: 'రెండు', english: 'Two' };
  return { telugu: 'మూడు', english: 'Three' };
}

export function createInitialTokens(): Record<PlayerColor, TokenState[]> {
  return {
    red: [
      { id: 0, step: -1 },
      { id: 1, step: -1 },
      { id: 2, step: -1 },
      { id: 3, step: -1 },
    ],
    blue: [
      { id: 0, step: -1 },
      { id: 1, step: -1 },
      { id: 2, step: -1 },
      { id: 3, step: -1 },
    ],
    green: [
      { id: 0, step: -1 },
      { id: 1, step: -1 },
      { id: 2, step: -1 },
      { id: 3, step: -1 },
    ],
    yellow: [
      { id: 0, step: -1 },
      { id: 1, step: -1 },
      { id: 2, step: -1 },
      { id: 3, step: -1 },
    ],
  };
}

const ROLL_PROBS: ReadonlyArray<{ dist: number; prob: number }> = [
  { dist: 1, prob: 0.25 },
  { dist: 2, prob: 0.375 },
  { dist: 3, prob: 0.25 },
  { dist: 4, prob: 0.0625 },
  { dist: 8, prob: 0.0625 },
];

function cloneTokensMap(
  tokens: Record<PlayerColor, TokenState[]>,
): Record<PlayerColor, TokenState[]> {
  return {
    red: tokens.red.map((t) => ({ ...t })),
    blue: tokens.blue.map((t) => ({ ...t })),
    green: tokens.green.map((t) => ({ ...t })),
    yellow: tokens.yellow.map((t) => ({ ...t })),
  };
}

function simulateCutOnSquare(
  moverColor: PlayerColor,
  stepIdx: number,
  draft: Record<PlayerColor, TokenState[]>,
  activeColors: PlayerColor[],
): { cutCount: number; cutValue: number } {
  if (stepIdx < 0 || stepIdx >= 24) return { cutCount: 0, cutValue: 0 };
  const targetCoord = PATHS[moverColor][stepIdx];
  if (SAFE_SQUARES.includes(targetCoord)) return { cutCount: 0, cutValue: 0 };

  let cutCount = 0;
  let cutValue = 0;

  for (const opp of activeColors) {
    if (opp === moverColor) continue;
    const oppHomeCount = draft[opp].filter((t) => t.step === 24).length;
    draft[opp] = draft[opp].map((oppTok) => {
      if (oppTok.step >= 0 && oppTok.step < 24 && PATHS[opp][oppTok.step] === targetCoord) {
        cutCount += 1;
        // Cutting deeper inner-ring tokens or leading opponents is much more valuable
        cutValue += 140 + oppTok.step * 6 + oppHomeCount * 35;
        return { ...oppTok, step: -1 };
      }
      return oppTok;
    });
  }

  return { cutCount, cutValue };
}

function evaluateBotBoardState(
  botColor: PlayerColor,
  board: Record<PlayerColor, TokenState[]>,
  activeColors: PlayerColor[],
  cutValue: number,
  earnedBonusRoll: boolean,
  newlyHomeCount: number,
): number {
  const myTokens = board[botColor];

  // 1. Immediate win takes absolute top priority
  if (myTokens.every((t) => t.step === 24)) {
    return 100000;
  }

  let score = cutValue + newlyHomeCount * 260;
  if (earnedBonusRoll) {
    score += 48;
  }

  // Count how many tokens are currently on the board (0..23) for flexibility
  const activeOnBoard = myTokens.filter((t) => t.step >= 0 && t.step < 24).length;
  if (activeOnBoard >= 2) {
    score += 22;
  }

  // Build quick lookup of opponent non-safe coordinates for chasing bonus
  const oppExposedCoords = new Map<string, number>();
  for (const opp of activeColors) {
    if (opp === botColor) continue;
    for (const ot of board[opp]) {
      if (ot.step >= 0 && ot.step < 24) {
        const coord = PATHS[opp][ot.step];
        if (!SAFE_SQUARES.includes(coord)) {
          const prevMax = oppExposedCoords.get(coord) ?? 0;
          if (ot.step > prevMax) oppExposedCoords.set(coord, ot.step);
        }
      }
    }
  }

  for (const tok of myTokens) {
    if (tok.step === -1) {
      // Yard penalty encourages getting pieces onto the board when 4 or 8 rolls
      score -= 22;
      continue;
    }

    if (tok.step === 24) {
      score += 360;
      continue;
    }

    const myCoord = PATHS[botColor][tok.step];
    const isSafe = SAFE_SQUARES.includes(myCoord);

    // Positional progress along path; inner ring (16+) is worth a strong boost
    score += tok.step * 5.5;
    if (tok.step >= 16) {
      score += 28;
    }
    // Step 23 is a safe square just 1 step away from winning Home ★
    if (tok.step === 23) {
      score += 45;
    }

    if (isSafe) {
      score += 34 + tok.step * 1.1;
    } else {
      // Exact capture threat from all active opponents on the board
      let threatProb = 0;
      for (const opp of activeColors) {
        if (opp === botColor) continue;
        for (const ot of board[opp]) {
          if (ot.step < 0 || ot.step >= 24) continue;
          for (const { dist, prob } of ROLL_PROBS) {
            const reachStep = ot.step + dist;
            if (reachStep < 24 && PATHS[opp][reachStep] === myCoord) {
              threatProb += prob;
            }
          }
        }
      }
      // Losing a deeper piece hurts much more than losing an early piece
      score -= threatProb * (55 + tok.step * 7.5);
    }

    // Tactical pressure: reward sitting 1-3 steps behind an exposed opponent
    for (let lookAhead = 1; lookAhead <= 3; lookAhead++) {
      if (tok.step + lookAhead < 24) {
        const targetCoord = PATHS[botColor][tok.step + lookAhead];
        const oppStep = oppExposedCoords.get(targetCoord);
        if (oppStep !== undefined) {
          score += (lookAhead === 2 ? 16 : 12) + oppStep * 0.6;
        }
      }
    }
  }

  return score;
}

/**
 * Evaluates the best single token move for a roll distance (1, 2, 3, 4, or 8).
 */
export function pickSmartBotToken(
  botColor: PlayerColor,
  allTokens: Record<PlayerColor, TokenState[]>,
  activeColors: PlayerColor[],
  dist: number,
): number | null {
  const myTokens = allTokens[botColor];
  const movable = myTokens.filter((t) => isTokenMovable(t, dist));
  if (movable.length === 0) return null;

  let bestId = movable[0].id;
  let bestScore = -Infinity;

  for (const tok of movable) {
    const draft = cloneTokensMap(allTokens);
    const nextStep = tok.step === -1 ? 0 : tok.step + dist;
    draft[botColor] = draft[botColor].map((t) =>
      t.id === tok.id ? { ...t, step: nextStep } : t,
    );

    const { cutCount, cutValue } = simulateCutOnSquare(botColor, nextStep, draft, activeColors);
    const earnedBonus = dist === 4 || dist === 8 || nextStep === 24 || cutCount > 0;
    const newlyHome = nextStep === 24 ? 1 : 0;

    const total =
      evaluateBotBoardState(botColor, draft, activeColors, cutValue, earnedBonus, newlyHome) +
      Math.random() * 0.25;

    if (total > bestScore) {
      bestScore = total;
      bestId = tok.id;
    }
  }

  return bestId;
}

export type BotAshtaAction =
  | { choice: 'enter2' }
  | { choice: 'enter1_move4' }
  | { choice: 'move8'; tokenId: number };

/**
 * Evaluates all legal Ashta (8) options ('enter2', 'enter1_move4', and 'move8' for every movable token)
 * so the Computer picks the objectively strongest Ashta play.
 */
export function pickBestAshtaAction(
  botColor: PlayerColor,
  allTokens: Record<PlayerColor, TokenState[]>,
  activeColors: PlayerColor[],
): BotAshtaAction | null {
  const myTokens = allTokens[botColor];
  const yardTokens = myTokens.filter((t) => t.step === -1);
  const movable8 = myTokens.filter((t) => t.step >= 0 && t.step + 8 <= 24);

  let bestAction: BotAshtaAction | null = null;
  let bestScore = -Infinity;

  // Option 1: Enter 2 tokens from yard onto step 0 (safe square)
  if (yardTokens.length >= 2) {
    const draft = cloneTokensMap(allTokens);
    let entered = 0;
    draft[botColor] = draft[botColor].map((t) => {
      if (t.step === -1 && entered < 2) {
        entered += 1;
        return { ...t, step: 0 };
      }
      return t;
    });
    const score =
      evaluateBotBoardState(botColor, draft, activeColors, 0, true, 0) + Math.random() * 0.25;
    if (score > bestScore) {
      bestScore = score;
      bestAction = { choice: 'enter2' };
    }
  }

  // Option 2: Enter 1 token from yard and move it +4 steps to step 4
  if (yardTokens.length >= 1) {
    const targetYard = yardTokens[0];
    const draft = cloneTokensMap(allTokens);
    draft[botColor] = draft[botColor].map((t) =>
      t.id === targetYard.id ? { ...t, step: 4 } : t,
    );
    const { cutValue } = simulateCutOnSquare(botColor, 4, draft, activeColors);
    const score =
      evaluateBotBoardState(botColor, draft, activeColors, cutValue, true, 0) +
      Math.random() * 0.25;
    if (score > bestScore) {
      bestScore = score;
      bestAction = { choice: 'enter1_move4' };
    }
  }

  // Option 3: Move any existing on-board token by 8 steps
  for (const tok of movable8) {
    const nextStep = tok.step + 8;
    const draft = cloneTokensMap(allTokens);
    draft[botColor] = draft[botColor].map((t) =>
      t.id === tok.id ? { ...t, step: nextStep } : t,
    );
    const { cutValue } = simulateCutOnSquare(botColor, nextStep, draft, activeColors);
    const newlyHome = nextStep === 24 ? 1 : 0;
    const score =
      evaluateBotBoardState(botColor, draft, activeColors, cutValue, true, newlyHome) +
      Math.random() * 0.25;
    if (score > bestScore) {
      bestScore = score;
      bestAction = { choice: 'move8', tokenId: tok.id };
    }
  }

  return bestAction;
}

