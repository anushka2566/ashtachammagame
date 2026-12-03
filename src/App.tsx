import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BookOpen,
  Bot,
  FileText,
  History,
  LogOut,
  MoreVertical,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  User as UserIcon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AccountSheet } from './components/AccountSheet';
import { AuthPage } from './components/AuthPages';
import {
  AshtaChoiceSheet,
  NewGameSheet,
  PauseDialog,
  RulesSheet,
  StoppedDialog,
  WinDialog,
} from './components/BottomSheets';
import { CowrieShell } from './components/CowrieShell';
import { GameBoard } from './components/GameBoard';
import { PrivacyPolicyPage, TermsConditionsPage } from './components/LegalPages';
import { PlayerHudStrip } from './components/PlayerHudStrip';
import {
  auth,
  recordMatchStats,
  savePreferredTheme,
  signOutAccount,
  subscribeUserProfile,
  syncUserToFirestore,
  type UserPublicProfile,
} from './firebase';
import { AudioFx } from './game/audio';
import {
  createInitialTokens,
  getScoreLabel,
  isTokenMovable,
  PATHS,
  pickBestAshtaAction,
  pickSmartBotToken,
  PLAYER_META,
  SAFE_SQUARES,
  type GamePhase,
  type MoveLogEntry,
  type PlayerColor,
  type PlayerConfig,
  type TokenState,
} from './game/constants';
import { adMobService } from './services/admobService';

const DEFAULT_PLAYERS: PlayerConfig[] = [
  { color: 'red', name: 'రెడ్ (Red)', isBot: false, active: true },
  { color: 'blue', name: 'బ్లూ (Blue)', isBot: false, active: true },
  { color: 'green', name: 'గ్రీన్ (Green)', isBot: false, active: true },
  { color: 'yellow', name: 'ఎల్లో (Yellow)', isBot: false, active: true },
];

const INITIAL_SHELL_FACES = [true, false, true, false];

function createInitialPlayerShells(): Record<PlayerColor, boolean[]> {
  return {
    red: [...INITIAL_SHELL_FACES],
    blue: [...INITIAL_SHELL_FACES],
    green: [...INITIAL_SHELL_FACES],
    yellow: [...INITIAL_SHELL_FACES],
  };
}

type AppPage = 'game' | 'login' | 'signup' | 'privacy' | 'terms';

function getInitialPageFromUrl(): AppPage {
  if (typeof window === 'undefined') return 'login';
  const path = window.location.pathname.toLowerCase();
  if (path === '/signup') return 'signup';
  if (path === '/privacy-policy') return 'privacy';
  if (path === '/terms-and-conditions') return 'terms';
  return 'login';
}

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>(getInitialPageFromUrl);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserPublicProfile | null>(null);
  const [showAccountSheet, setShowAccountSheet] = useState(false);
  const [showOverflowMenu, setShowOverflowMenu] = useState(false);

  const [players, setPlayers] = useState<PlayerConfig[]>(DEFAULT_PLAYERS);
  const [boardTheme, setBoardTheme] = useState<'parchment' | 'sandalwood'>('parchment');
  const [tokens, setTokens] = useState<Record<PlayerColor, TokenState[]>>(createInitialTokens);
  const [activeTurnIdx, setActiveTurnIdx] = useState(0);
  const [perPlayerShells, setPerPlayerShells] = useState<Record<PlayerColor, boolean[]>>(
    createInitialPlayerShells,
  );
  const [activeShellColor, setActiveShellColor] = useState<PlayerColor | null>('red');
  const [isTransitioningTurn, setIsTransitioningTurn] = useState(false);
  const [rollScore, setRollScore] = useState<number | null>(null);
  const [hasRolled, setHasRolled] = useState(false);
  const [moveDist, setMoveDist] = useState<number | null>(null);
  const [isTossing, setIsTossing] = useState(false);
  const [awaitTokenSelect, setAwaitTokenSelect] = useState(false);
  const [isMovingAnimation, setIsMovingAnimation] = useState(false);
  const [bonusChance, setBonusChance] = useState(false);
  const [showAshtaSheet, setShowAshtaSheet] = useState(false);
  const [phase, setPhase] = useState<GamePhase>('PLAYING');
  const [winner, setWinner] = useState<PlayerConfig | null>(null);

  const [statusBanner, setStatusBanner] = useState('రెడ్ (Red) వంతు · గవ్వలను టచ్ చేసి వేయండి');
  const [highlightedCell, setHighlightedCell] = useState<{
    coord: string;
    type: 'step' | 'turn';
    seq: number;
  } | null>(null);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showRulesSheet, setShowRulesSheet] = useState(false);
  const [showNewGameSheet, setShowNewGameSheet] = useState(false);
  const [moveLog, setMoveLog] = useState<MoveLogEntry[]>([]);
  const [totalTurns, setTotalTurns] = useState(0);
  const [totalCuts, setTotalCuts] = useState(0);

  // Refs to guarantee fresh state inside async animation loops & timeouts
  const sessionRef = useRef(1);
  const turnSeqRef = useRef(1);
  const hasRolledRef = useRef(false);
  const activeShellColorRef = useRef<PlayerColor | null>(activeShellColor);
  activeShellColorRef.current = activeShellColor;
  const phaseRef = useRef<GamePhase>(phase);
  phaseRef.current = phase;
  const pausedRef = useRef(false);
  pausedRef.current = phase === 'PAUSED';
  const botTimerRef = useRef<number | null>(null);
  const tokensRef = useRef(tokens);
  tokensRef.current = tokens;
  const bonusRef = useRef(bonusChance);
  bonusRef.current = bonusChance;
  const playersRef = useRef(players);
  playersRef.current = players;
  const turnIdxRef = useRef(activeTurnIdx);
  turnIdxRef.current = activeTurnIdx;
  const totalCutsRef = useRef(totalCuts);
  totalCutsRef.current = totalCuts;
  const authUserRef = useRef(authUser);
  authUserRef.current = authUser;

  const clearBotTimer = useCallback(() => {
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
  }, []);

  const waitIfPaused = useCallback(async (sessionNow: number) => {
    while (pausedRef.current && sessionRef.current === sessionNow) {
      await new Promise((res) => setTimeout(res, 120));
    }
    return sessionRef.current === sessionNow && phaseRef.current === 'PLAYING';
  }, []);

  useEffect(() => {
    const unsubBanner = adMobService.subscribeBannerHeight((heightDp) => {
      if (typeof document !== 'undefined') {
        document.documentElement.style.setProperty('--admob-banner-height', `${heightDp}px`);
      }
    });

    void adMobService.initialize().then((ok) => {
      if (ok) {
        void adMobService.showBottomBanner();
        void adMobService.preloadInterstitial();
      }
    });

    return () => {
      unsubBanner();
      if (typeof document !== 'undefined') {
        document.documentElement.style.setProperty('--admob-banner-height', '0px');
      }
      void adMobService.destroy();
    };
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (user) {
        if (user.emailVerified) {
          void syncUserToFirestore(user).catch(() => {});
        }
        setActivePage((prev) => (prev === 'login' || prev === 'signup' ? 'game' : prev));
      } else {
        setUserProfile(null);
        setShowAccountSheet(false);
        setShowOverflowMenu(false);
        setShowNewGameSheet(false);
        setShowRulesSheet(false);
        setShowAshtaSheet(false);
        setActivePage((prev) => (prev === 'game' ? 'login' : prev));
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !authUser || !authUser.emailVerified) {
      return;
    }
    const unsub = subscribeUserProfile(
      authUser.uid,
      (profile) => {
        setUserProfile(profile);
        if (profile?.preferredTheme) {
          setBoardTheme(profile.preferredTheme);
        }
      },
      () => {},
    );
    return () => unsub();
  }, [authReady, authUser]);

  const activePlayers = players.filter((p) => p.active);
  const activeColors = activePlayers.map((p) => p.color);
  const currentPlayer = activePlayers[activeTurnIdx] ?? activePlayers[0];
  const currentTurnColor = currentPlayer.color;
  const currentMeta = PLAYER_META[currentTurnColor];

  const appendLog = useCallback(
    (color: PlayerColor, message: string, roll?: number) => {
      const playerObj = playersRef.current.find((p) => p.color === color);
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMoveLog((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          color,
          playerName: playerObj?.name ?? PLAYER_META[color].defaultName,
          message,
          roll,
          time,
        },
        ...prev.slice(0, 24),
      ]);
    },
    [],
  );

  const toggleSound = () => {
    const next = !soundEnabled;
    AudioFx.enabled = next;
    setSoundEnabled(next);
    if (next) AudioFx.playTap();
  };

  const passTurn = useCallback(() => {
    const sessionNow = sessionRef.current;
    turnSeqRef.current += 1;
    const transitionSeq = turnSeqRef.current;
    clearBotTimer();
    hasRolledRef.current = false;
    setHasRolled(false);
    setAwaitTokenSelect(false);
    setMoveDist(null);
    setRollScore(null);
    setBonusChance(false);
    bonusRef.current = false;
    setShowAshtaSheet(false);

    // Smoothly return current player's shells to their original position before advancing
    setIsTransitioningTurn(true);
    activeShellColorRef.current = null;
    setActiveShellColor(null);

    setTimeout(async () => {
      if (!(await waitIfPaused(sessionNow)) || turnSeqRef.current !== transitionSeq) return;
      const activeList = playersRef.current.filter((p) => p.active);
      const nextIdx = (turnIdxRef.current + 1) % activeList.length;
      const nextPlayer = activeList[nextIdx];

      turnSeqRef.current += 1;
      turnIdxRef.current = nextIdx;
      hasRolledRef.current = false;
      activeShellColorRef.current = nextPlayer.color;
      setHasRolled(false);
      setRollScore(null);
      setActiveTurnIdx(nextIdx);
      setActiveShellColor(nextPlayer.color);
      setIsTransitioningTurn(false);
      setStatusBanner(
        nextPlayer.isBot
          ? `${nextPlayer.name} (కంప్యూటర్) వంతు · గవ్వలు వేస్తోంది...`
          : `${nextPlayer.name} వంతు · గవ్వలను టచ్ చేసి వేయండి`,
      );
    }, 300);
  }, [clearBotTimer, waitIfPaused]);

  const readyBonusRoll = useCallback(
    (color: PlayerColor) => {
      clearBotTimer();
      turnSeqRef.current += 1;
      hasRolledRef.current = false;
      const pObj = playersRef.current.find((p) => p.color === color);
      setHasRolled(false);
      setAwaitTokenSelect(false);
      setMoveDist(null);
      setRollScore(null);
      setIsMovingAnimation(false);
      setBonusChance(false);
      bonusRef.current = false;
      setShowAshtaSheet(false);
      setStatusBanner(
        pObj?.isBot
          ? `${pObj.name} · బోనస్ వంతు! మళ్ళీ గవ్వలు వేస్తోంది...`
          : `${pObj?.name ?? PLAYER_META[color].defaultName} · బోనస్ వంతు! మళ్ళీ గవ్వలు వేయండి`,
      );
    },
    [clearBotTimer],
  );

  const checkAndApplyCut = useCallback(
    (color: PlayerColor, stepIdx: number, draftTokens: Record<PlayerColor, TokenState[]>): boolean => {
      if (stepIdx < 0 || stepIdx >= 24) return false;
      const targetCoord = PATHS[color][stepIdx];
      if (SAFE_SQUARES.includes(targetCoord)) return false;

      let didCut = false;
      const activeList = playersRef.current.filter((p) => p.active);
      for (const opp of activeList) {
        if (opp.color === color) continue;
        draftTokens[opp.color] = draftTokens[opp.color].map((oppTok) => {
          if (oppTok.step >= 0 && oppTok.step < 24 && PATHS[opp.color][oppTok.step] === targetCoord) {
            didCut = true;
            return { ...oppTok, step: -1 };
          }
          return oppTok;
        });
      }

      if (didCut) {
        AudioFx.playCut();
        bonusRef.current = true;
        setBonusChance(true);
        totalCutsRef.current += 1;
        setTotalCuts((c) => c + 1);
        setStatusBanner('ప్రత్యర్థి కాయను చంపారు! (బోనస్ వంతు)');
        appendLog(color, 'ప్రత్యర్థి కాయను కట్ చేశారు · బోనస్ వంతు');
      }
      return didCut;
    },
    [appendLog],
  );

  const finishMoveSequence = useCallback(
    (color: PlayerColor, updatedTokens: Record<PlayerColor, TokenState[]>, hadBonusRoll: boolean) => {
      const won = updatedTokens[color].every((t) => t.step === 24);
      if (won) {
        const winPlayer = playersRef.current.find((p) => p.color === color) ?? null;
        const completedMatchKey = `match-${sessionRef.current}`;
        setWinner(winPlayer);
        phaseRef.current = 'GAME_OVER';
        setPhase('GAME_OVER');
        setIsMovingAnimation(false);
        AudioFx.playHome();
        appendLog(color, 'అన్ని 4 కాయలు పంటకు చేరాయి · విజేత!');
        if (authUserRef.current && authUserRef.current.emailVerified) {
          void recordMatchStats(
            authUserRef.current,
            !winPlayer?.isBot,
            totalCutsRef.current,
          ).catch(() => {});
        }
        window.setTimeout(() => {
          if (phaseRef.current === 'GAME_OVER') {
            void adMobService.showInterstitialForCompletedGame(completedMatchKey);
          }
        }, 550);
        return;
      }

      const sessionAtEnd = sessionRef.current;
      setTimeout(async () => {
        if (!(await waitIfPaused(sessionAtEnd))) return;
        setIsMovingAnimation(false);
        if (hadBonusRoll || bonusRef.current) {
          readyBonusRoll(color);
        } else {
          passTurn();
        }
      }, 480);
    },
    [appendLog, passTurn, readyBonusRoll, waitIfPaused],
  );

  const stepByStepMove = useCallback(
    async (
      color: PlayerColor,
      tokenId: number,
      fromStep: number,
      toStep: number,
      isBonusTurn: boolean,
    ) => {
      const currentSession = sessionRef.current;
      setIsMovingAnimation(true);
      setAwaitTokenSelect(false);
      setShowAshtaSheet(false);

      let workingTokens: Record<PlayerColor, TokenState[]> = {
        ...tokensRef.current,
        [color]: tokensRef.current[color].map((t) => ({ ...t })),
      };

      for (let s = fromStep + 1; s <= toStep; s++) {
        while (pausedRef.current && sessionRef.current === currentSession) {
          await new Promise((res) => setTimeout(res, 120));
        }
        if (sessionRef.current !== currentSession) return;

        workingTokens = {
          ...workingTokens,
          [color]: workingTokens[color].map((t) => (t.id === tokenId ? { ...t, step: s } : t)),
        };
        tokensRef.current = workingTokens;
        setTokens(workingTokens);

        const isTurningPhase = s >= 15 && s <= 17;
        if (isTurningPhase) {
          AudioFx.playTurnStep();
        } else {
          AudioFx.playStep();
        }

        const coord = PATHS[color][s];
        setHighlightedCell({
          coord,
          type: isTurningPhase ? 'turn' : 'step',
          seq: Date.now() + s,
        });

        let delay = 210;
        if (s === 15) {
          setStatusBanner('15వ గడి చేరింది · ప్రారంభ గడి దాటకుండా ఆగుతోంది');
          delay = 720;
        } else if (s === 16) {
          setStatusBanner('15 నుండి 16వ గడికి నిదానంగా లోపలికి మలుపు తిరిగింది!');
          delay = 820;
        } else if (s >= 17 && s <= 22) {
          setStatusBanner(`లోపలి గది (${s}) లో సాగుతోంది...`);
          delay = 420;
        } else if (s === 23) {
          setStatusBanner('23వ గడి చేరింది! పంట గది ముంగిట ఉంది!');
          delay = 760;
        } else if (s === 24) {
          setStatusBanner('23 నుండి నేరుగా పంట గదికి చేరింది!');
          delay = 520;
        }

        await new Promise((res) => setTimeout(res, delay));
      }

      while (pausedRef.current && sessionRef.current === currentSession) {
        await new Promise((res) => setTimeout(res, 120));
      }
      if (sessionRef.current !== currentSession) return;

      if (toStep === 24) {
        bonusRef.current = true;
        setBonusChance(true);
        AudioFx.playHome();
        setStatusBanner('పంట పండింది! కాయ సింహాసనం చేరింది (బోనస్ వంతు)');
        appendLog(color, `కాయ #${tokenId + 1} పంట గదికి చేరింది ★`);
      }

      const nextCopy: Record<PlayerColor, TokenState[]> = {
        red: workingTokens.red.map((t) => ({ ...t })),
        blue: workingTokens.blue.map((t) => ({ ...t })),
        green: workingTokens.green.map((t) => ({ ...t })),
        yellow: workingTokens.yellow.map((t) => ({ ...t })),
      };
      checkAndApplyCut(color, toStep, nextCopy);
      tokensRef.current = nextCopy;
      setTokens(nextCopy);

      finishMoveSequence(color, nextCopy, isBonusTurn);
    },
    [appendLog, checkAndApplyCut, finishMoveSequence],
  );

  const moveToken = useCallback(
    (color: PlayerColor, tokenId: number, dist: number) => {
      if (isMovingAnimation || pausedRef.current || phaseRef.current !== 'PLAYING') return;
      const tok = tokensRef.current[color].find((t) => t.id === tokenId);
      if (!tok || !isTokenMovable(tok, dist)) return;

      setAwaitTokenSelect(false);
      setShowAshtaSheet(false);
      setMoveDist(null);

      const willHaveBonus = dist === 4 || dist === 8;

      if (tok.step === -1) {
        const nextTokens: Record<PlayerColor, TokenState[]> = {
          red: tokensRef.current.red.map((t) => ({ ...t })),
          blue: tokensRef.current.blue.map((t) => ({ ...t })),
          green: tokensRef.current.green.map((t) => ({ ...t })),
          yellow: tokensRef.current.yellow.map((t) => ({ ...t })),
        };
        nextTokens[color] = nextTokens[color].map((t) =>
          t.id === tokenId ? { ...t, step: 0 } : t,
        );
        AudioFx.playStep();
        setStatusBanner(`కాయ #${tokenId + 1} బోర్డు పైకి ప్రవేశించింది!`);
        appendLog(color, `కాయ #${tokenId + 1} బోర్డు లోనికి దిగింది`, dist);
        checkAndApplyCut(color, 0, nextTokens);
        tokensRef.current = nextTokens;
        setTokens(nextTokens);
        setIsMovingAnimation(true);
        finishMoveSequence(color, nextTokens, willHaveBonus);
      } else {
        appendLog(color, `కాయ #${tokenId + 1} ని ${dist} గడులు జరిపారు`, dist);
        void stepByStepMove(color, tokenId, tok.step, tok.step + dist, willHaveBonus);
      }
    },
    [appendLog, checkAndApplyCut, finishMoveSequence, isMovingAnimation, stepByStepMove],
  );

  const applyAshtaChoice = useCallback(
    (choice: 'enter2' | 'enter1_move4' | 'move8') => {
      const activeList = playersRef.current.filter((p) => p.active);
      const color = (activeList[turnIdxRef.current] ?? activeList[0]).color;
      const pTokens = tokensRef.current[color];
      const turnSeqNow = turnSeqRef.current;
      setShowAshtaSheet(false);

      if (choice === 'enter2') {
        let count = 0;
        const nextTokens: Record<PlayerColor, TokenState[]> = {
          red: tokensRef.current.red.map((t) => ({ ...t })),
          blue: tokensRef.current.blue.map((t) => ({ ...t })),
          green: tokensRef.current.green.map((t) => ({ ...t })),
          yellow: tokensRef.current.yellow.map((t) => ({ ...t })),
        };
        nextTokens[color] = nextTokens[color].map((t) => {
          if (t.step === -1 && count < 2) {
            count++;
            return { ...t, step: 0 };
          }
          return t;
        });
        AudioFx.playStep();
        setStatusBanner('2 కాయలు బోర్డు పైకి వచ్చాయి! (అష్టా బోనస్ వంతు)');
        appendLog(color, 'అష్టా (8) తో 2 కాయలు దింపారు', 8);
        checkAndApplyCut(color, 0, nextTokens);
        tokensRef.current = nextTokens;
        setTokens(nextTokens);
        setAwaitTokenSelect(false);
        setMoveDist(null);
        setIsMovingAnimation(true);

        const sessionNow = sessionRef.current;
        setTimeout(async () => {
          if (!(await waitIfPaused(sessionNow)) || turnSeqRef.current !== turnSeqNow) return;
          setIsMovingAnimation(false);
          readyBonusRoll(color);
        }, 620);
      } else if (choice === 'enter1_move4') {
        const yardTok = pTokens.find((t) => t.step === -1);
        if (!yardTok) return;
        const nextTokens: Record<PlayerColor, TokenState[]> = {
          red: tokensRef.current.red.map((t) => ({ ...t })),
          blue: tokensRef.current.blue.map((t) => ({ ...t })),
          green: tokensRef.current.green.map((t) => ({ ...t })),
          yellow: tokensRef.current.yellow.map((t) => ({ ...t })),
        };
        nextTokens[color] = nextTokens[color].map((t) =>
          t.id === yardTok.id ? { ...t, step: 0 } : t,
        );
        AudioFx.playStep();
        tokensRef.current = nextTokens;
        setTokens(nextTokens);
        setAwaitTokenSelect(false);
        setMoveDist(null);
        setIsMovingAnimation(true);
        setStatusBanner('1 కాయ దిగింది · ఇప్పుడు 4 గడులు ముందుకు నడుస్తుంది');
        appendLog(color, `అష్టా (8): కాయ #${yardTok.id + 1} దింపి + 4 నడిపారు`, 8);

        const sessionNow = sessionRef.current;
        setTimeout(async () => {
          if (!(await waitIfPaused(sessionNow)) || turnSeqRef.current !== turnSeqNow) return;
          void stepByStepMove(color, yardTok.id, 0, 4, true);
        }, 320);
      } else if (choice === 'move8') {
        setAwaitTokenSelect(true);
        setMoveDist(8);
        setStatusBanner('బోర్డు పై ఉన్న కాయను తాకి 8 గడులు జరపండి');
      }
    },
    [appendLog, checkAndApplyCut, readyBonusRoll, stepByStepMove, waitIfPaused],
  );

  const processRoll = useCallback(
    (score: number, expectedColor: PlayerColor, turnSeqNow: number) => {
      if (turnSeqRef.current !== turnSeqNow) return;
      const activeList = playersRef.current.filter((p) => p.active);
      const curPlayer = activeList[turnIdxRef.current] ?? activeList[0];
      if (!curPlayer || curPlayer.color !== expectedColor) return;
      const curColor = curPlayer.color;
      const pTokens = tokensRef.current[curColor];
      const yardTokens = pTokens.filter((t) => t.step === -1);
      const movableTokens = pTokens.filter((t) => isTokenMovable(t, score));

      const hasBonus = score === 4 || score === 8;
      bonusRef.current = hasBonus;
      setBonusChance(hasBonus);

      if (score === 8) {
        const movable8 = pTokens.filter((t) => t.step >= 0 && t.step + 8 <= 24);
        if (yardTokens.length === 0 && movable8.length === 0) {
          setStatusBanner('అష్టా (8) పడింది · కదిలే కాయలు లేవు!');
          appendLog(curColor, '8 పడింది కానీ కదిలే కాయలు లేవు', 8);
          const sessionNow = sessionRef.current;
          setTimeout(async () => {
            if (!(await waitIfPaused(sessionNow)) || turnSeqRef.current !== turnSeqNow) return;
            passTurn();
          }, 850);
          return;
        }

        if (curPlayer.isBot) {
          setMoveDist(8);
          setAwaitTokenSelect(true);
          setStatusBanner(`${curPlayer.name} అష్టా (8) ఉత్తమ కదలికను ఆలోచిస్తోంది...`);
          const sessionNow = sessionRef.current;
          setTimeout(async () => {
            if (!(await waitIfPaused(sessionNow)) || turnSeqRef.current !== turnSeqNow) return;
            const action = pickBestAshtaAction(
              curColor,
              tokensRef.current,
              activeList.map((a) => a.color),
            );
            if (!action) {
              passTurn();
            } else if (action.choice === 'enter2') {
              applyAshtaChoice('enter2');
            } else if (action.choice === 'enter1_move4') {
              applyAshtaChoice('enter1_move4');
            } else {
              moveToken(curColor, action.tokenId, 8);
            }
          }, 650);
          return;
        }

        setMoveDist(8);
        setAwaitTokenSelect(true);
        if (yardTokens.length >= 1) {
          setShowAshtaSheet(true);
          setStatusBanner('అష్టా (8)! బోనస్ ఆప్షన్‌ను ఎంచుకోండి');
        } else {
          setStatusBanner('అష్టా (8)! కాయను తాకి 8 గడులు జరపండి');
        }
        return;
      }

      if (movableTokens.length === 0) {
        const label = getScoreLabel(score);
        setStatusBanner(`${label.telugu} (${score}) పడింది · కదిలే కాయలు లేవు!`);
        appendLog(curColor, `${score} పడింది · కదిలే కాయలు లేవు`, score);
        const sessionNow = sessionRef.current;
        setTimeout(async () => {
          if (!(await waitIfPaused(sessionNow)) || turnSeqRef.current !== turnSeqNow) return;
          passTurn();
        }, 850);
        return;
      }

      setAwaitTokenSelect(true);
      setMoveDist(score);

      if (curPlayer.isBot) {
        setStatusBanner(`${curPlayer.name} (${score}) · ఉత్తమ కదలికను ఎంచుకుంటోంది...`);
        const sessionNow = sessionRef.current;
        setTimeout(async () => {
          if (!(await waitIfPaused(sessionNow)) || turnSeqRef.current !== turnSeqNow) return;
          const bestId = pickSmartBotToken(
            curColor,
            tokensRef.current,
            activeList.map((a) => a.color),
            score,
          );
          if (bestId !== null) {
            moveToken(curColor, bestId, score);
          } else {
            passTurn();
          }
        }, 620);
        return;
      }

      if (score === 4) {
        setStatusBanner('చెమ్మా (4)! కాయను దింపండి లేదా 4 గడులు నడపండి (బోనస్)');
      } else {
        setStatusBanner(`${score} పడింది · మెరుస్తున్న కాయను ఎంచుకోండి`);
      }
    },
    [appendLog, applyAshtaChoice, moveToken, passTurn, waitIfPaused],
  );

  const executeToss = useCallback(
    (expectedBot: boolean, expectedColor?: PlayerColor) => {
      if (
        isTossing ||
        isTransitioningTurn ||
        awaitTokenSelect ||
        isMovingAnimation ||
        hasRolledRef.current ||
        pausedRef.current ||
        phaseRef.current !== 'PLAYING'
      ) {
        return;
      }

      const activeList = playersRef.current.filter((p) => p.active);
      const curPlayer = activeList[turnIdxRef.current] ?? activeList[0];
      // Strict guard: human turns NEVER auto-roll, bot timers NEVER roll on human turns
      if (
        !curPlayer ||
        curPlayer.isBot !== expectedBot ||
        (expectedColor && curPlayer.color !== expectedColor) ||
        activeShellColorRef.current !== curPlayer.color
      ) {
        return;
      }

      clearBotTimer();
      hasRolledRef.current = true;
      const curColor = curPlayer.color;
      const sessionNow = sessionRef.current;
      const turnSeqNow = turnSeqRef.current;
      setIsTossing(true);
      setHasRolled(false);
      setRollScore(null);
      setMoveDist(null);
      setAwaitTokenSelect(false);
      setShowAshtaSheet(false);
      setTotalTurns((t) => t + 1);
      AudioFx.playRattle();

      setTimeout(async () => {
        while (pausedRef.current && sessionRef.current === sessionNow) {
          await new Promise((res) => setTimeout(res, 120));
        }
        if (
          sessionRef.current !== sessionNow ||
          turnSeqRef.current !== turnSeqNow ||
          phaseRef.current !== 'PLAYING'
        ) {
          setIsTossing(false);
          hasRolledRef.current = false;
          return;
        }

        const latestList = playersRef.current.filter((p) => p.active);
        const latestPlayer = latestList[turnIdxRef.current];
        if (!latestPlayer || latestPlayer.color !== curColor || latestPlayer.isBot !== expectedBot) {
          setIsTossing(false);
          hasRolledRef.current = false;
          return;
        }

        let openCount = 0;
        const nextShells: boolean[] = [];
        for (let i = 0; i < 4; i++) {
          const isOpen = Math.random() < 0.5;
          nextShells.push(isOpen);
          if (isOpen) openCount++;
        }
        const score = openCount === 0 ? 8 : openCount;

        setPerPlayerShells((prev) => ({
          ...prev,
          [curColor]: nextShells,
        }));
        setHasRolled(true);
        setRollScore(score);
        setIsTossing(false);
        processRoll(score, curColor, turnSeqNow);
      }, 480);
    },
    [awaitTokenSelect, clearBotTimer, isMovingAnimation, isTossing, isTransitioningTurn, processRoll],
  );

  const handleHumanToss = useCallback(() => {
    clearBotTimer();
    const activeList = playersRef.current.filter((p) => p.active);
    const curPlayer = activeList[turnIdxRef.current] ?? activeList[0];
    if (
      !curPlayer ||
      curPlayer.isBot ||
      hasRolledRef.current ||
      pausedRef.current ||
      phaseRef.current !== 'PLAYING'
    ) {
      return;
    }
    executeToss(false, curPlayer.color);
  }, [clearBotTimer, executeToss]);

  // Auto-trigger cowrie toss ONLY when it's a CPU Bot's turn and its shells have moved forward
  useEffect(() => {
    clearBotTimer();
    if (
      phase === 'PLAYING' &&
      currentPlayer.isBot &&
      activeShellColor === currentTurnColor &&
      !isTransitioningTurn &&
      !isTossing &&
      !hasRolled &&
      rollScore === null &&
      !awaitTokenSelect &&
      !isMovingAnimation
    ) {
      const sessionNow = sessionRef.current;
      const turnSeqNow = turnSeqRef.current;
      const botColor = currentTurnColor;
      botTimerRef.current = window.setTimeout(() => {
        botTimerRef.current = null;
        if (
          sessionRef.current === sessionNow &&
          turnSeqRef.current === turnSeqNow &&
          !pausedRef.current &&
          phaseRef.current === 'PLAYING'
        ) {
          executeToss(true, botColor);
        }
      }, 680);
      return () => clearBotTimer();
    }
  }, [
    activeShellColor,
    awaitTokenSelect,
    clearBotTimer,
    currentPlayer.isBot,
    currentTurnColor,
    executeToss,
    hasRolled,
    isMovingAnimation,
    isTossing,
    isTransitioningTurn,
    phase,
    rollScore,
  ]);

  const startFreshGame = (
    nextPlayers: PlayerConfig[] = players,
    nextTheme: 'parchment' | 'sandalwood' = boardTheme,
  ) => {
    sessionRef.current += 1;
    turnSeqRef.current += 1;
    clearBotTimer();
    hasRolledRef.current = false;
    pausedRef.current = false;
    phaseRef.current = 'PLAYING';
    const fresh = createInitialTokens();
    const firstPlayer = nextPlayers.find((p) => p.active) ?? nextPlayers[0];
    tokensRef.current = fresh;
    playersRef.current = nextPlayers;
    turnIdxRef.current = 0;
    bonusRef.current = false;
    totalCutsRef.current = 0;
    activeShellColorRef.current = firstPlayer.color;
    setPlayers(nextPlayers);
    setBoardTheme(nextTheme);
    setTokens(fresh);
    setActiveTurnIdx(0);
    setPerPlayerShells(createInitialPlayerShells());
    setActiveShellColor(firstPlayer.color);
    setIsTransitioningTurn(false);
    setHasRolled(false);
    setRollScore(null);
    setMoveDist(null);
    setIsTossing(false);
    setAwaitTokenSelect(false);
    setIsMovingAnimation(false);
    setBonusChance(false);
    setShowAshtaSheet(false);
    setShowNewGameSheet(false);
    setWinner(null);
    setPhase('PLAYING');
    setHighlightedCell(null);
    setMoveLog([]);
    setTotalTurns(0);
    setTotalCuts(0);

    if (authUser && authUser.emailVerified && nextTheme !== boardTheme) {
      void savePreferredTheme(authUser, nextTheme).catch(() => {});
    }

    setStatusBanner(
      firstPlayer.isBot
        ? `${firstPlayer.name} (కంప్యూటర్) వంతు · గవ్వలు వేస్తోంది...`
        : `${firstPlayer.name} వంతు · గవ్వలను టచ్ చేసి వేయండి`,
    );
  };

  const pauseGame = () => {
    if (phaseRef.current !== 'PLAYING') return;
    AudioFx.playTap();
    clearBotTimer();
    pausedRef.current = true;
    phaseRef.current = 'PAUSED';
    setPhase('PAUSED');
    setStatusBanner('ఆట పాజ్ చేయబడింది (Game Paused)');
  };

  const resumeGame = () => {
    if (phaseRef.current !== 'PAUSED') return;
    AudioFx.playTap();
    pausedRef.current = false;
    phaseRef.current = 'PLAYING';
    setPhase('PLAYING');
    setStatusBanner(
      currentPlayer.isBot
        ? `${currentPlayer.name} (కంప్యూటర్) వంతు కొనసాగుతోంది...`
        : `${currentPlayer.name} వంతు · గవ్వలను టచ్ చేసి వేయండి`,
    );
  };

  const stopGame = () => {
    AudioFx.playTap();
    sessionRef.current += 1;
    turnSeqRef.current += 1;
    clearBotTimer();
    hasRolledRef.current = false;
    pausedRef.current = false;
    phaseRef.current = 'STOPPED';
    setHasRolled(false);
    setIsTossing(false);
    setIsMovingAnimation(false);
    setIsTransitioningTurn(false);
    setAwaitTokenSelect(false);
    setShowAshtaSheet(false);
    setMoveDist(null);
    setRollScore(null);
    setWinner(null);
    setPhase('STOPPED');
    setStatusBanner('ఆట ఆపబడింది · Reconduct లేదా కొత్త ఆట ఎంచుకోండి');
  };

  const currentYardCount = tokens[currentTurnColor].filter((t) => t.step === -1).length;
  const currentHasMovable8 = tokens[currentTurnColor].some(
    (t) => t.step >= 0 && t.step + 8 <= 24,
  );
  const scoreDisplay = hasRolled && rollScore !== null ? getScoreLabel(rollScore) : null;
  const activeShellFaces = perPlayerShells[currentTurnColor];
  const canToss =
    phase === 'PLAYING' &&
    !currentPlayer.isBot &&
    activeShellColor === currentTurnColor &&
    !isTransitioningTurn &&
    !isTossing &&
    !hasRolled &&
    rollScore === null &&
    !awaitTokenSelect &&
    !isMovingAnimation;

  const handleLogout = async () => {
    AudioFx.playTap();
    setShowOverflowMenu(false);
    setShowAccountSheet(false);
    try {
      await signOutAccount();
      setActivePage('login');
    } catch {
      setStatusBanner('Could not sign out right now. Please try again.');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[100dvh] w-full bg-[#160E09] text-[#F7EFE6] flex flex-col items-center justify-center px-6 admob-banner-safe">
        <div className="w-full max-w-xs flex flex-col items-center text-center gap-4">
          <div className="w-full overflow-hidden rounded-2xl border border-amber-400/35 shadow-2xl bg-[#22150E]">
            <img
              src="/assets/aistudio/astachammalogo_2d75e915.png"
              alt="Ashta Chamma"
              className="w-full h-40 object-cover"
            />
          </div>
          <p className="text-sm font-bold text-amber-200 animate-pulse">
            అష్టా చమ్మా · Loading...
          </p>
        </div>
      </div>
    );
  }

  if (activePage === 'privacy') {
    return (
      <PrivacyPolicyPage
        onBack={() => setActivePage(authUser ? 'game' : 'login')}
        onNavigateOther={() => setActivePage('terms')}
      />
    );
  }

  if (activePage === 'terms') {
    return (
      <TermsConditionsPage
        onBack={() => setActivePage(authUser ? 'game' : 'login')}
        onNavigateOther={() => setActivePage('privacy')}
      />
    );
  }

  if (!authUser || activePage === 'login' || activePage === 'signup') {
    const authMode: 'login' | 'signup' = activePage === 'signup' ? 'signup' : 'login';
    return (
      <AuthPage
        mode={authMode}
        onSwitchMode={(next) => setActivePage(next)}
        onBack={authUser ? () => setActivePage('game') : undefined}
        onSuccess={(msg) => {
          if (msg) setStatusBanner(msg);
          setActivePage('game');
        }}
        onOpenPrivacy={() => setActivePage('privacy')}
        onOpenTerms={() => setActivePage('terms')}
      />
    );
  }

  const userDisplayLabel =
    userProfile?.displayName ||
    authUser?.displayName ||
    authUser?.email?.split('@')[0] ||
    'Account';

  return (
    <div className="min-h-[100dvh] lg:min-h-screen w-full bg-[#160E09] text-[#F7EFE6] flex flex-col admob-banner-safe">
      {/* Android Material 3 Top App Bar */}
      <header className="sticky top-0 z-30 h-14 px-3 sm:px-4 lg:px-8 bg-[#1F130C]/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/assets/aistudio/astachammalogo_2d75e915.png"
            alt="Ashta Chamma logo"
            className="w-10 h-8 rounded-lg object-cover border border-amber-400/40 shrink-0 shadow-sm"
          />
          <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-[#F7EFE6] whitespace-nowrap truncate">
            అష్టా చమ్మా<span className="hidden sm:inline"> · Ashta Chamma</span>
          </h1>
        </div>

        <div className="flex items-center gap-1 shrink-0 relative">
          <button
            type="button"
            onClick={toggleSound}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-amber-100/85 hover:bg-white/10 transition-colors"
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-amber-200/45" />}
          </button>

          <button
            type="button"
            onClick={() => {
              AudioFx.playTap();
              setShowAccountSheet(true);
            }}
            className="min-h-[40px] px-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-amber-100 flex items-center gap-1.5 max-w-[130px]"
            aria-label="Player account"
          >
            {authUser.photoURL ? (
              <img
                src={authUser.photoURL}
                alt={userDisplayLabel}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover shrink-0"
              />
            ) : (
              <UserIcon className="w-4 h-4 text-amber-300 shrink-0" />
            )}
            <span className="hidden sm:inline truncate">{userDisplayLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              AudioFx.playTap();
              setShowNewGameSheet(true);
            }}
            className="min-h-[40px] px-3 rounded-full bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>కొత్త ఆట</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="hidden sm:flex min-h-[40px] px-3 rounded-full bg-red-500/10 hover:bg-red-500/20 border border-red-400/25 text-red-200 text-xs font-bold items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            aria-label="Logout"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>

          {/* Android Overflow Menu Trigger */}
          <button
            type="button"
            onClick={() => {
              AudioFx.playTap();
              setShowOverflowMenu((prev) => !prev);
            }}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-amber-100/85 hover:bg-white/10 transition-colors"
            aria-label="More options"
            aria-expanded={showOverflowMenu}
          >
            <MoreVertical className="w-5 h-5" />
          </button>

          {showOverflowMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowOverflowMenu(false)}
              />
              <div className="absolute right-0 top-12 z-50 w-56 rounded-2xl bg-[#271810] border border-white/15 shadow-2xl py-1.5 overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setShowOverflowMenu(false);
                    startFreshGame(
                      [
                        { color: 'red', name: 'మీరు (You)', isBot: false, active: true },
                        { color: 'blue', name: PLAYER_META.blue.defaultName, isBot: false, active: false },
                        { color: 'green', name: 'కంప్యూటర్ (CPU)', isBot: true, active: true },
                        { color: 'yellow', name: PLAYER_META.yellow.defaultName, isBot: false, active: false },
                      ],
                      boardTheme,
                    );
                  }}
                  className="w-full min-h-[44px] px-4 text-left text-xs font-semibold text-amber-200 hover:bg-white/10 flex items-center gap-2.5"
                >
                  <Bot className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Play vs Computer (1v1)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowOverflowMenu(false);
                    setShowRulesSheet(true);
                  }}
                  className="w-full min-h-[44px] px-4 text-left text-xs font-semibold text-amber-100 hover:bg-white/10 flex items-center gap-2.5"
                >
                  <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>ఆట నియమాలు (Rules)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowOverflowMenu(false);
                    setShowAccountSheet(true);
                  }}
                  className="w-full min-h-[44px] px-4 text-left text-xs font-semibold text-amber-100 hover:bg-white/10 flex items-center gap-2.5"
                >
                  <UserIcon className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Account &amp; Cloud Stats</span>
                </button>
                <div className="my-1 border-t border-white/10" />
                <button
                  type="button"
                  onClick={() => {
                    setShowOverflowMenu(false);
                    setActivePage('privacy');
                  }}
                  className="w-full min-h-[44px] px-4 text-left text-xs font-semibold text-amber-100 hover:bg-white/10 flex items-center gap-2.5"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Privacy Policy</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowOverflowMenu(false);
                    setActivePage('terms');
                  }}
                  className="w-full min-h-[44px] px-4 text-left text-xs font-semibold text-amber-100 hover:bg-white/10 flex items-center gap-2.5"
                >
                  <FileText className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Terms &amp; Conditions</span>
                </button>
                <div className="my-1 border-t border-white/10" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full min-h-[44px] px-4 text-left text-xs font-bold text-red-300 hover:bg-red-500/15 flex items-center gap-2.5"
                >
                  <LogOut className="w-4 h-4 text-red-300 shrink-0" />
                  <span>Logout · లాగ్ అవుట్</span>
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Main Content Area: Full Android App on Mobile, Tabletop Studio on Desktop */}
      <main className="flex-1 w-full max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-6 overflow-x-hidden">
        {/* Left / Center Stage: HUD + 5x5 Board + Thumb-Zone Cowrie Deck */}
        <section className="flex-1 flex flex-col justify-between lg:col-span-7 xl:col-span-8">
          {/* Player HUD Strip */}
          <div className="px-3 pt-2.5 lg:px-0 lg:pt-0 shrink-0 space-y-2">
            <PlayerHudStrip
              players={players}
              tokens={tokens}
              currentTurn={currentTurnColor}
              bonusChance={bonusChance}
            />

            {/* Match Gameplay Controls: Pause, Stop, and Reconduct */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={phase === 'PAUSED' ? resumeGame : pauseGame}
                disabled={phase === 'STOPPED' || phase === 'GAME_OVER'}
                className="m3-pressable min-h-[38px] px-2.5 rounded-xl bg-[#22150E] hover:bg-[#2d1c13] border border-white/10 text-amber-200 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-45"
              >
                {phase === 'PAUSED' ? (
                  <>
                    <Play className="w-3.5 h-3.5 text-emerald-300 fill-current" />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3.5 h-3.5 text-amber-300" />
                    <span>Pause</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={stopGame}
                disabled={phase === 'STOPPED' || phase === 'GAME_OVER'}
                className="m3-pressable min-h-[38px] px-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-400/25 text-red-200 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-45"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Stop</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  AudioFx.playTap();
                  startFreshGame(players, boardTheme);
                }}
                className="m3-pressable min-h-[38px] px-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reconduct</span>
              </button>
            </div>
          </div>

          {/* Board & Status Banner */}
          <div className="flex-1 flex flex-col items-center justify-center px-2 py-2 sm:py-4">
            <GameBoard
              tokens={tokens}
              activeColors={activeColors}
              currentTurn={currentTurnColor}
              activeShellColor={activeShellColor}
              perPlayerShells={perPlayerShells}
              isTossing={isTossing}
              canToss={canToss}
              hasRolled={hasRolled}
              rollScore={rollScore}
              awaitTokenSelect={phase === 'PLAYING' && awaitTokenSelect && !currentPlayer.isBot}
              moveDist={moveDist}
              isMovingAnimation={isMovingAnimation}
              highlightedCell={highlightedCell}
              boardTheme={boardTheme}
              onTokenClick={(color, id) => {
                if (phase !== 'PLAYING' || currentPlayer.isBot) return;
                if (moveDist === 8 && tokens[color].find((t) => t.id === id)?.step === -1) {
                  setShowAshtaSheet(true);
                  return;
                }
                if (moveDist !== null) moveToken(color, id, moveDist);
              }}
              onTossShells={handleHumanToss}
            />

            {/* Clean Material 3 Status Bar (never overlapping board tokens) */}
            <div className="mt-2.5 w-full max-w-[420px] px-3.5 py-2 rounded-2xl bg-[#24160E] border border-white/10 flex items-center justify-center gap-2 text-center shadow-sm">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${currentMeta.badgeBg}`}
                aria-hidden="true"
              />
              <p className="text-xs font-semibold text-amber-100 truncate">{statusBanner}</p>
            </div>
          </div>

          {/* Android Thumb-Zone Cowrie Action Dock */}
          <div className="shrink-0 bg-[#1F130C]/95 backdrop-blur-md border-t lg:border lg:rounded-3xl border-white/10 px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:pb-3 shadow-[0_-8px_24px_rgba(0,0,0,0.4)]">
            <div className="max-w-lg mx-auto flex items-center justify-between gap-3">
              {/* Synchronized 4-Cowrie Shell Throwing Area */}
              <button
                type="button"
                disabled={!canToss}
                onClick={(e) => {
                  e.stopPropagation();
                  handleHumanToss();
                }}
                aria-label="Toss 4 cowrie shells"
                className={`relative m3-pressable flex items-center gap-1.5 sm:gap-2 px-3 py-2 rounded-2xl border transition-all ${
                  canToss
                    ? `bg-[#2D1A10] ${currentMeta.ringClass} shadow-[0_0_16px_rgba(245,158,11,0.25)] cursor-pointer`
                    : 'bg-[#190F09] border-white/10 opacity-85 cursor-default'
                }`}
              >
                {activeShellFaces.map((isOpen, idx) => (
                  <CowrieShell
                    key={idx}
                    isOpen={isOpen}
                    tossing={isTossing}
                    size="sm"
                  />
                ))}
                {canToss && rollScore === null && !isTossing && (
                  <span className="ml-0.5 text-[10px] font-extrabold text-amber-300 uppercase tracking-wide">
                    Tap
                  </span>
                )}
              </button>

              {/* Score Readout + Primary Material 3 Action Button */}
              <div className="flex items-center gap-2.5 shrink-0">
                {scoreDisplay && (
                  <div className="text-right hidden sm:block">
                    <div className="text-sm font-extrabold text-amber-300 leading-tight tabular-nums">
                      {rollScore} · {scoreDisplay.telugu}
                    </div>
                    <div className="text-[11px] text-amber-200/65">{scoreDisplay.english}</div>
                  </div>
                )}

                {awaitTokenSelect && rollScore === 8 && currentYardCount >= 1 && !currentPlayer.isBot && phase === 'PLAYING' ? (
                  <button
                    type="button"
                    onClick={() => setShowAshtaSheet(true)}
                    className="m3-pressable min-h-[48px] px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-extrabold text-xs sm:text-sm flex items-center gap-1.5 shadow-lg whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>అష్టా ఆప్షన్లు</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canToss}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleHumanToss();
                    }}
                    className={`m3-pressable min-h-[48px] px-4 sm:px-5 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
                      canToss
                        ? 'bg-amber-400 hover:bg-amber-300 text-amber-950 shadow-lg'
                        : 'bg-[#2D1D14] text-amber-100/60 border border-white/10'
                    }`}
                  >
                    {phase === 'PAUSED' ? (
                      <span>పాజ్ (Paused)</span>
                    ) : phase === 'STOPPED' ? (
                      <span>ఆగింది (Stopped)</span>
                    ) : isTossing ? (
                      <span>గవ్వలు పడుతున్నాయి...</span>
                    ) : currentPlayer.isBot ? (
                      <span>కంప్యూటర్ ఆడుతోంది...</span>
                    ) : awaitTokenSelect ? (
                      <span>కాయ తాకండి ({rollScore})</span>
                    ) : (
                      <span>{bonusChance ? 'బోనస్ వేయండి' : 'గవ్వలు వేయండి'}</span>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Desktop Companion Panel (Visible on lg+ so desktop 1440px feels rich & purposeful) */}
        <aside className="hidden lg:flex lg:col-span-5 xl:col-span-4 flex-col gap-5">
          {/* Quick Match Overview & Controls */}
          <div className="p-5 rounded-3xl bg-[#21150E] border border-white/10">
            <div className="flex items-center justify-between mb-4 gap-2">
              <div>
                <h2 className="text-base font-bold text-[#F7EFE6]">ఆట నియంత్రణ (Match Panel)</h2>
                <p className="text-xs text-amber-200/65">
                  వంతులు: <span className="tabular-nums font-semibold text-amber-300">{totalTurns}</span>
                  {' · '}
                  కటింగ్స్: <span className="tabular-nums font-semibold text-amber-300">{totalCuts}</span>
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    startFreshGame(
                      [
                        { color: 'red', name: 'మీరు (You)', isBot: false, active: true },
                        { color: 'blue', name: PLAYER_META.blue.defaultName, isBot: false, active: false },
                        { color: 'green', name: 'కంప్యూటర్ (CPU)', isBot: true, active: true },
                        { color: 'yellow', name: PLAYER_META.yellow.defaultName, isBot: false, active: false },
                      ],
                      boardTheme,
                    )
                  }
                  className="min-h-[40px] px-3 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-xs font-bold text-amber-300 flex items-center gap-1.5"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>vs CPU</span>
                </button>
                <button
                  type="button"
                  onClick={() => startFreshGame(players, boardTheme)}
                  className="min-h-[40px] px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-amber-100 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reconduct</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-2xl bg-[#180F09] border border-white/5">
                <div className="text-amber-200/60 mb-0.5">ప్రస్తుత వంతు</div>
                <div className="font-bold text-amber-300 truncate">{currentPlayer.name}</div>
              </div>
              <div className="p-3 rounded-2xl bg-[#180F09] border border-white/5">
                <div className="text-amber-200/60 mb-0.5">చివరి గవ్వల సంఖ్య</div>
                <div className="font-bold text-white tabular-nums">
                  {scoreDisplay ? `${rollScore} (${scoreDisplay.telugu})` : '—'}
                </div>
              </div>
            </div>
          </div>

          {/* Cowrie Quick Guide */}
          <div className="p-5 rounded-3xl bg-[#21150E] border border-white/10">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-[#F7EFE6]">గవ్వల లెక్క & నియమాలు</h2>
              <button
                type="button"
                onClick={() => setShowRulesSheet(true)}
                className="text-xs font-semibold text-amber-300 hover:underline"
              >
                పూర్తి నియమాలు
              </button>
            </div>
            <div className="space-y-2 text-xs text-amber-100/80">
              <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                <span>0 తెరుచుకుంటే · అష్టా</span>
                <span className="font-bold text-amber-300 tabular-nums">8 గడులు + బోనస్</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                <span>4 తెరుచుకుంటే · చెమ్మా</span>
                <span className="font-bold text-amber-300 tabular-nums">4 గడులు + బోనస్</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span>1, 2, 3 తెరుచుకుంటే</span>
                <span className="font-semibold text-white tabular-nums">1, 2, 3 గడులు</span>
              </div>
            </div>
          </div>

          {/* Live Move Feed */}
          <div className="p-5 rounded-3xl bg-[#21150E] border border-white/10 flex-1 flex flex-col min-h-[240px] max-h-[340px]">
            <div className="flex items-center gap-2 mb-3">
              <History className="w-4 h-4 text-amber-300" />
              <h2 className="text-sm font-bold text-[#F7EFE6]">ఆట గమనం (Move History)</h2>
            </div>

            {moveLog.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-xs text-amber-200/50 text-center px-4">
                గవ్వలు వేయగానే కదలికల వివరాలు ఇక్కడ కనిపిస్తాయి.
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {moveLog.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start justify-between gap-2 text-xs py-2 border-b border-white/5 last:border-none"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${PLAYER_META[entry.color].badgeBg}`}
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-white truncate">{entry.playerName}</div>
                        <div className="text-amber-100/75">{entry.message}</div>
                      </div>
                    </div>
                    <span className="text-[11px] text-amber-200/50 shrink-0 tabular-nums">
                      {entry.time}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Legal Links Footer in Companion Panel */}
          <div className="px-2 flex items-center justify-between text-xs text-amber-200/65">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActivePage('privacy')}
                className="hover:text-amber-300 hover:underline"
              >
                Privacy Policy
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActivePage('terms')}
                className="hover:text-amber-300 hover:underline"
              >
                Terms &amp; Conditions
              </button>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="text-red-300 font-semibold hover:underline flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </aside>
      </main>

      {/* Material 3 Bottom Sheets & Modals */}
      <AshtaChoiceSheet
        open={showAshtaSheet}
        yardCount={currentYardCount}
        hasMovable8={currentHasMovable8}
        onSelect={applyAshtaChoice}
        onDismissToBoard={() => setShowAshtaSheet(false)}
      />

      {showNewGameSheet && (
        <NewGameSheet
          open={showNewGameSheet}
          players={players}
          boardTheme={boardTheme}
          onClose={() => setShowNewGameSheet(false)}
          onStartGame={(nextPlayers, nextTheme) => startFreshGame(nextPlayers, nextTheme)}
        />
      )}

      <RulesSheet
        open={showRulesSheet}
        onClose={() => setShowRulesSheet(false)}
        onOpenPrivacy={() => {
          setShowRulesSheet(false);
          setActivePage('privacy');
        }}
        onOpenTerms={() => {
          setShowRulesSheet(false);
          setActivePage('terms');
        }}
      />

      <AccountSheet
        open={showAccountSheet}
        user={authUser}
        profile={userProfile}
        onClose={() => setShowAccountSheet(false)}
        onStatusToast={(msg) => setStatusBanner(msg)}
      />

      <PauseDialog
        open={phase === 'PAUSED'}
        currentPlayerName={currentPlayer.name}
        totalTurns={totalTurns}
        totalCuts={totalCuts}
        onResume={resumeGame}
        onReconduct={() => startFreshGame(players, boardTheme)}
        onStop={stopGame}
      />

      <StoppedDialog
        open={phase === 'STOPPED'}
        totalTurns={totalTurns}
        totalCuts={totalCuts}
        onReconduct={() => startFreshGame(players, boardTheme)}
        onOpenNewSetup={() => setShowNewGameSheet(true)}
      />

      <WinDialog
        winner={phase === 'GAME_OVER' ? winner : null}
        totalTurns={totalTurns}
        totalCuts={totalCuts}
        onRestart={() => startFreshGame(players, boardTheme)}
        onOpenNewSetup={() => setShowNewGameSheet(true)}
        onStopMatch={stopGame}
      />
    </div>
  );
}
