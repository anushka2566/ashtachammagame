import { useState } from 'react';
import {
  Bot,
  Check,
  FileText,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Square,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { CowrieShell } from './CowrieShell';
import { PLAYER_META, PLAYERS_ORDER, type PlayerColor, type PlayerConfig } from '../game/constants';

interface AshtaChoiceSheetProps {
  open: boolean;
  yardCount: number;
  hasMovable8: boolean;
  onSelect: (choice: 'enter2' | 'enter1_move4' | 'move8') => void;
  onDismissToBoard: () => void;
}

export function AshtaChoiceSheet({
  open,
  yardCount,
  hasMovable8,
  onSelect,
  onDismissToBoard,
}: AshtaChoiceSheetProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 admob-banner-safe">
      <div className="w-full sm:max-w-md bg-[#261810] border-t sm:border border-amber-500/40 rounded-t-[28px] sm:rounded-3xl p-5 pb-7 shadow-2xl">
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-amber-300">అష్టా (8) పడింది!</h2>
            <p className="text-xs text-amber-100/75 mt-0.5">
              బోనస్ వంతు లభించింది · మీకు నచ్చిన ఆప్షన్‌ను ఎంచుకోండి
            </p>
          </div>
          {hasMovable8 && (
            <button
              type="button"
              onClick={onDismissToBoard}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-amber-200/70 hover:bg-white/10"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          {yardCount >= 2 && (
            <button
              type="button"
              onClick={() => onSelect('enter2')}
              className="m3-pressable w-full min-h-[52px] px-4 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold text-sm flex items-center justify-between shadow-md"
            >
              <span>2 కాయలు బోర్డు పైకి దింపు</span>
              <span className="text-xs font-semibold opacity-80">Enter 2</span>
            </button>
          )}

          {yardCount >= 1 && (
            <button
              type="button"
              onClick={() => onSelect('enter1_move4')}
              className="m3-pressable w-full min-h-[52px] px-4 py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm flex items-center justify-between shadow-md"
            >
              <span>1 కాయ దింపి + 4 గడులు నడుపు</span>
              <span className="text-xs font-semibold opacity-90">1 + 4</span>
            </button>
          )}

          {hasMovable8 && (
            <button
              type="button"
              onClick={() => onSelect('move8')}
              className="m3-pressable w-full min-h-[52px] px-4 py-3 rounded-2xl bg-[#382317] hover:bg-[#462b1c] border border-amber-500/40 text-amber-100 font-bold text-sm flex items-center justify-between"
            >
              <span>ఉన్న కాయను 8 గడులు జరుపు</span>
              <span className="text-xs font-semibold text-amber-300">Move 8</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface NewGameSheetProps {
  open: boolean;
  players: PlayerConfig[];
  boardTheme: 'parchment' | 'sandalwood';
  onClose: () => void;
  onStartGame: (nextPlayers: PlayerConfig[], nextTheme: 'parchment' | 'sandalwood') => void;
}

export function NewGameSheet({
  open,
  players,
  boardTheme,
  onClose,
  onStartGame,
}: NewGameSheetProps) {
  const activeCountInitial = players.filter((p) => p.active).length;
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(
    activeCountInitial === 2 ? 2 : activeCountInitial === 3 ? 3 : 4,
  );
  const [draftPlayers, setDraftPlayers] = useState<PlayerConfig[]>(players);
  const [draftTheme, setDraftTheme] = useState<'parchment' | 'sandalwood'>(boardTheme);

  if (!open) return null;

  const getActiveColorsForCount = (count: 2 | 3 | 4): PlayerColor[] => {
    if (count === 2) return ['red', 'green'];
    if (count === 3) return ['red', 'blue', 'green'];
    return ['red', 'blue', 'green', 'yellow'];
  };

  const handleCountChange = (count: 2 | 3 | 4) => {
    setPlayerCount(count);
    const allowed = getActiveColorsForCount(count);
    setDraftPlayers((prev) =>
      prev.map((p) => ({
        ...p,
        active: allowed.includes(p.color),
      })),
    );
  };

  const toggleBot = (color: PlayerColor) => {
    setDraftPlayers((prev) =>
      prev.map((p) => {
        if (p.color !== color) return p;
        const nextIsBot = !p.isBot;
        const defaultHumanName = PLAYER_META[color].defaultName;
        const defaultBotName = `${PLAYER_META[color].teluguLabel} · CPU`;
        const nextName =
          nextIsBot && p.name === defaultHumanName
            ? defaultBotName
            : !nextIsBot && p.name === defaultBotName
              ? defaultHumanName
              : p.name;
        return { ...p, isBot: nextIsBot, name: nextName };
      }),
    );
  };

  const applyPreset = (preset: '1v1_cpu' | 'friends_4p') => {
    if (preset === '1v1_cpu') {
      setPlayerCount(2);
      setDraftPlayers([
        { color: 'red', name: 'మీరు (You)', isBot: false, active: true },
        { color: 'blue', name: PLAYER_META.blue.defaultName, isBot: false, active: false },
        { color: 'green', name: 'కంప్యూటర్ (CPU)', isBot: true, active: true },
        { color: 'yellow', name: PLAYER_META.yellow.defaultName, isBot: false, active: false },
      ]);
    } else {
      setPlayerCount(4);
      setDraftPlayers([
        { color: 'red', name: PLAYER_META.red.defaultName, isBot: false, active: true },
        { color: 'blue', name: PLAYER_META.blue.defaultName, isBot: false, active: true },
        { color: 'green', name: PLAYER_META.green.defaultName, isBot: false, active: true },
        { color: 'yellow', name: PLAYER_META.yellow.defaultName, isBot: false, active: true },
      ]);
    }
  };

  const activeDraft = draftPlayers.filter((p) => p.active);
  const humanCount = activeDraft.filter((p) => !p.isBot).length;
  const botCount = activeDraft.filter((p) => p.isBot).length;
  const activePreset =
    activeDraft.length === 2 && humanCount === 1 && botCount === 1
      ? '1v1_cpu'
      : botCount === 0
        ? 'friends_4p'
        : null;

  const updateName = (color: PlayerColor, name: string) => {
    setDraftPlayers((prev) =>
      prev.map((p) => (p.color === color ? { ...p, name } : p)),
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs admob-banner-safe"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[88vh] overflow-y-auto bg-[#22150E] border-t sm:border border-white/10 rounded-t-[28px] sm:rounded-3xl p-5 pb-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-[#F7EFE6]">కొత్త ఆట సెటప్</h2>
            <p className="text-xs text-amber-200/65">కంప్యూటర్ vs మానవుడు లేదా స్నేహితులతో ఆడండి</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-amber-200/75 hover:bg-white/10"
            aria-label="Close setup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Mode Presets (Computer vs Human & Pass-and-Play) */}
        <div className="mb-5">
          <div className="text-xs font-semibold text-amber-200/80 mb-2">
            ఆట విధానం (Quick Mode)
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => applyPreset('1v1_cpu')}
              className={`min-h-[54px] px-3 py-2 rounded-2xl border text-center flex flex-col items-center justify-center gap-0.5 transition-colors ${
                activePreset === '1v1_cpu'
                  ? 'bg-amber-400 text-amber-950 border-amber-300 shadow-sm'
                  : 'bg-[#1A100A] text-amber-100/80 border-white/10 hover:bg-white/5'
              }`}
            >
              <span className="text-xs font-extrabold leading-tight">vs Computer</span>
              <span className="text-[10px] opacity-80">1v1 · కంప్యూటర్</span>
            </button>
            <button
              type="button"
              onClick={() => applyPreset('friends_4p')}
              className={`min-h-[54px] px-3 py-2 rounded-2xl border text-center flex flex-col items-center justify-center gap-0.5 transition-colors ${
                activePreset === 'friends_4p'
                  ? 'bg-amber-400 text-amber-950 border-amber-300 shadow-sm'
                  : 'bg-[#1A100A] text-amber-100/80 border-white/10 hover:bg-white/5'
              }`}
            >
              <span className="text-xs font-extrabold leading-tight">Pass &amp; Play</span>
              <span className="text-[10px] opacity-80">స్నేహితులతో</span>
            </button>
          </div>
        </div>

        {/* Player Count Segmented Buttons */}
        <div className="mb-5">
          <div className="text-xs font-semibold text-amber-200/80 mb-2">ఆటగాళ్ల సంఖ్య (Players)</div>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#160D08] rounded-2xl border border-white/10">
            {([2, 3, 4] as const).map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => handleCountChange(cnt)}
                className={`min-h-[44px] rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                  playerCount === cnt
                    ? 'bg-amber-400 text-amber-950 shadow-sm'
                    : 'text-amber-100/70 hover:text-white'
                }`}
              >
                {cnt} మంది ({cnt}P)
              </button>
            ))}
          </div>
        </div>

        {/* Player Seats List */}
        <div className="mb-5 space-y-2">
          <div className="text-xs font-semibold text-amber-200/80 mb-2">సీట్లు & బాట్ నియంత్రణ</div>
          {PLAYERS_ORDER.map((color) => {
            const p = draftPlayers.find((item) => item.color === color)!;
            const meta = PLAYER_META[color];
            if (!p.active) return null;

            return (
              <div
                key={color}
                className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#1A100A] border border-white/10"
              >
                <div
                  className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${meta.badgeBg}`}
                >
                  {p.isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>
                <input
                  type="text"
                  value={p.name}
                  maxLength={18}
                  onChange={(e) => updateName(color, e.target.value)}
                  className="flex-1 min-w-0 bg-transparent text-sm font-semibold text-[#F7EFE6] border-b border-transparent focus:border-amber-400 focus:outline-none py-1"
                  aria-label={`${meta.englishLabel} player name`}
                />
                <button
                  type="button"
                  onClick={() => toggleBot(color)}
                  className={`min-h-[40px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors shrink-0 ${
                    p.isBot
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                      : 'bg-white/5 border-white/15 text-amber-100/80 hover:bg-white/10'
                  }`}
                >
                  {p.isBot ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                  <span>{p.isBot ? 'CPU Bot' : 'Human'}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Board Theme Selector */}
        <div className="mb-6">
          <div className="text-xs font-semibold text-amber-200/80 mb-2">బోర్డు థీమ్ (Board Surface)</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDraftTheme('parchment')}
              className={`min-h-[48px] px-3 py-2 rounded-2xl border flex items-center justify-between text-xs font-bold ${
                draftTheme === 'parchment'
                  ? 'bg-[#ecd4ac] text-[#3d1b06] border-amber-300'
                  : 'bg-[#1A100A] text-amber-100/75 border-white/10'
              }`}
            >
              <span>పార్చ్‌మెంట్ (Classic)</span>
              {draftTheme === 'parchment' && <Check className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setDraftTheme('sandalwood')}
              className={`min-h-[48px] px-3 py-2 rounded-2xl border flex items-center justify-between text-xs font-bold ${
                draftTheme === 'sandalwood'
                  ? 'bg-[#dfbe89] text-[#2e1202] border-amber-300'
                  : 'bg-[#1A100A] text-amber-100/75 border-white/10'
              }`}
            >
              <span>గంధం చెక్క (Sandalwood)</span>
              {draftTheme === 'sandalwood' && <Check className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onStartGame(
              draftPlayers.map((p) => ({
                ...p,
                name: p.name.trim() || PLAYER_META[p.color].defaultName,
              })),
              draftTheme,
            )
          }
          className="m3-pressable w-full min-h-[52px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg"
        >
          <RotateCcw className="w-4 h-4" />
          <span>కొత్త ఆట ప్రారంభించు (Start Game)</span>
        </button>
      </div>
    </div>
  );
}

interface RulesSheetProps {
  open: boolean;
  onClose: () => void;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
}

export function RulesSheet({ open, onClose, onOpenPrivacy, onOpenTerms }: RulesSheetProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs admob-banner-safe"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[85vh] overflow-y-auto bg-[#22150E] border-t sm:border border-white/10 rounded-t-[28px] sm:rounded-3xl p-5 pb-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-[#F7EFE6]">ఆట నియమాలు · Game Rules</h2>
            <p className="text-xs text-amber-200/65">సాంప్రదాయ అష్టా చమ్మా గవ్వల ఆట విధానం</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-amber-200/75 hover:bg-white/10"
            aria-label="Close rules"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cowrie Legend */}
        <div className="p-3.5 rounded-2xl bg-[#1A100A] border border-white/10 mb-4">
          <div className="text-xs font-bold text-amber-300 mb-3">గవ్వల లెక్క (Cowrie Scoring)</div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <CowrieShell isOpen={false} size="sm" />
              <div>
                <div className="font-bold text-white">0 ఓపెన్ = 8 (అష్టా)</div>
                <div className="text-[11px] text-amber-200/70">బోనస్ వంతు · 2 కాయలు దింపొచ్చు</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <CowrieShell isOpen={true} size="sm" />
              <div>
                <div className="font-bold text-white">4 ఓపెన్ = 4 (చెమ్మా)</div>
                <div className="text-[11px] text-amber-200/70">బోనస్ వంతు · 1 కాయ దింపొచ్చు</div>
              </div>
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-white/10 text-[11px] text-amber-100/80">
            1, 2 లేదా 3 గవ్వలు తెరుచుకుంటే అదే సంఖ్య గడులు ముందుకు నడుస్తారు.
          </div>
        </div>

        {/* Key Rules */}
        <div className="space-y-3 text-xs text-amber-100/85 leading-relaxed">
          <div className="p-3 rounded-2xl bg-[#1A100A] border border-white/10">
            <div className="font-bold text-amber-300 mb-1">1. ప్రవేశం (Entry)</div>
            <p>బయటి యార్డులో ఉన్న కాయలు బోర్డు పైకి రావాలంటే <strong>చెమ్మా (4)</strong> లేదా <strong>అష్టా (8)</strong> పడాలి.</p>
          </div>
          <div className="p-3 rounded-2xl bg-[#1A100A] border border-white/10">
            <div className="font-bold text-amber-300 mb-1">2. సేఫ్ జోన్లు (×) & కటింగ్</div>
            <p>
              <strong>×</strong> గుర్తు ఉన్న గడులలో ఎవరూ ఎవరినీ చంపలేరు. ఇతర గడులలో ప్రత్యర్థి కాయపై ఆగితే ఆ కాయ బయటి యార్డుకు వెళ్తుంది మరియు మీకు <strong>బోనస్ వంతు</strong> వస్తుంది.
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-[#1A100A] border border-white/10">
            <div className="font-bold text-amber-300 mb-1">3. 15వ గడి మలుపు & పంట (★)</div>
            <p>
              బయటి వలయం 15 గడులు పూర్తయిన తర్వాత ప్రారంభ గడిని దాటకుండా లోపలి వలయంలోకి మలుపు తిరిగి, చివరకు మధ్యలోని <strong>★ పంట</strong> గదికి చేరుకోవాలి. 4 కాయలు చేరిన వారు విజేత!
            </p>
          </div>
          {(onOpenPrivacy || onOpenTerms) && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              {onOpenPrivacy && (
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="m3-pressable min-h-[44px] px-3 py-2 rounded-2xl bg-[#1A100A] hover:bg-[#281910] border border-white/10 text-amber-300 font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span className="truncate">Privacy Policy</span>
                </button>
              )}
              {onOpenTerms && (
                <button
                  type="button"
                  onClick={onOpenTerms}
                  className="m3-pressable min-h-[44px] px-3 py-2 rounded-2xl bg-[#1A100A] hover:bg-[#281910] border border-white/10 text-amber-300 font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span className="truncate">Terms &amp; Conditions</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface WinDialogProps {
  winner: PlayerConfig | null;
  totalTurns: number;
  totalCuts: number;
  onRestart: () => void;
  onOpenNewSetup: () => void;
  onStopMatch: () => void;
}

export function WinDialog({
  winner,
  totalTurns,
  totalCuts,
  onRestart,
  onOpenNewSetup,
  onStopMatch,
}: WinDialogProps) {
  if (!winner) return null;
  const meta = PLAYER_META[winner.color];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 admob-banner-safe">
      <div className="w-full max-w-sm bg-[#24160E] border border-amber-400/50 rounded-[28px] p-6 text-center shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-amber-400/20 border border-amber-400/50 flex items-center justify-center mx-auto mb-4">
          <Trophy className="w-8 h-8 text-amber-300" />
        </div>
        <h2 className="text-xl font-extrabold text-amber-300 mb-1">
          {winner.name} విజేత!
        </h2>
        <p className="text-xs text-amber-100/75 mb-5">
          {meta.englishLabel} ఆటగాడి అన్ని 4 కాయలు విజయవంతంగా పంట గదికి చేరాయి.
        </p>

        <div className="grid grid-cols-2 gap-2.5 mb-5 text-left">
          <div className="p-3 rounded-2xl bg-[#190F09] border border-white/10">
            <div className="text-[11px] text-amber-200/65">మొత్తం వంతులు</div>
            <div className="text-lg font-extrabold text-white tabular-nums">{totalTurns}</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#190F09] border border-white/10">
            <div className="text-[11px] text-amber-200/65">కాయల కటింగ్స్</div>
            <div className="text-lg font-extrabold text-white tabular-nums">{totalCuts}</div>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onRestart}
            className="m3-pressable w-full min-h-[50px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg"
          >
            <RotateCcw className="w-4 h-4" />
            <span>మళ్ళీ ఆడండి (Reconduct Game)</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenNewSetup}
              className="m3-pressable min-h-[44px] px-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-amber-100 font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-300" />
              <span>కొత్త సెటప్</span>
            </button>
            <button
              type="button"
              onClick={onStopMatch}
              className="m3-pressable min-h-[44px] px-3 rounded-2xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/30 text-red-200 font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Stop Game</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PauseDialogProps {
  open: boolean;
  currentPlayerName: string;
  totalTurns: number;
  totalCuts: number;
  onResume: () => void;
  onReconduct: () => void;
  onStop: () => void;
}

export function PauseDialog({
  open,
  currentPlayerName,
  totalTurns,
  totalCuts,
  onResume,
  onReconduct,
  onStop,
}: PauseDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 admob-banner-safe">
      <div className="w-full max-w-sm bg-[#24160E] border border-amber-400/40 rounded-[28px] p-6 text-center shadow-2xl">
        <div className="w-14 h-14 rounded-full bg-amber-400/15 border border-amber-400/40 flex items-center justify-center mx-auto mb-3">
          <Pause className="w-7 h-7 text-amber-300" />
        </div>
        <h2 className="text-xl font-extrabold text-[#F7EFE6] mb-1">
          ఆట పాజ్ చేయబడింది · Game Paused
        </h2>
        <p className="text-xs text-amber-200/75 mb-5">
          ప్రస్తుత వంతు: <span className="font-bold text-amber-300">{currentPlayerName}</span>
        </p>

        <div className="grid grid-cols-2 gap-2.5 mb-5 text-left">
          <div className="p-3 rounded-2xl bg-[#190F09] border border-white/10">
            <div className="text-[11px] text-amber-200/65">వంతులు (Turns)</div>
            <div className="text-lg font-extrabold text-white tabular-nums">{totalTurns}</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#190F09] border border-white/10">
            <div className="text-[11px] text-amber-200/65">కటింగ్స్ (Cuts)</div>
            <div className="text-lg font-extrabold text-white tabular-nums">{totalCuts}</div>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="m3-pressable w-full min-h-[50px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>కొనసాగించు (Resume Game)</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onReconduct}
              className="m3-pressable min-h-[46px] px-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-amber-100 font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
              <span>Reconduct</span>
            </button>
            <button
              type="button"
              onClick={onStop}
              className="m3-pressable min-h-[46px] px-3 rounded-2xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/30 text-red-200 font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Stop Game</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface StoppedDialogProps {
  open: boolean;
  totalTurns: number;
  totalCuts: number;
  onReconduct: () => void;
  onOpenNewSetup: () => void;
}

export function StoppedDialog({
  open,
  totalTurns,
  totalCuts,
  onReconduct,
  onOpenNewSetup,
}: StoppedDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 admob-banner-safe">
      <div className="w-full max-w-sm bg-[#24160E] border border-red-400/35 rounded-[28px] p-6 text-center shadow-2xl">
        <div className="w-14 h-14 rounded-full bg-red-500/15 border border-red-400/40 flex items-center justify-center mx-auto mb-3">
          <Square className="w-6 h-6 text-red-300" />
        </div>
        <h2 className="text-xl font-extrabold text-[#F7EFE6] mb-1">
          ఆట ఆపబడింది · Game Stopped
        </h2>
        <p className="text-xs text-amber-200/75 mb-5">
          మీరు ఈ ఆటను మళ్ళీ ప్రారంభించవచ్చు లేదా కొత్త సెటప్‌ను ఎంచుకోవచ్చు.
        </p>

        <div className="grid grid-cols-2 gap-2.5 mb-5 text-left">
          <div className="p-3 rounded-2xl bg-[#190F09] border border-white/10">
            <div className="text-[11px] text-amber-200/65">వంతులు (Turns)</div>
            <div className="text-lg font-extrabold text-white tabular-nums">{totalTurns}</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#190F09] border border-white/10">
            <div className="text-[11px] text-amber-200/65">కటింగ్స్ (Cuts)</div>
            <div className="text-lg font-extrabold text-white tabular-nums">{totalCuts}</div>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onReconduct}
            className="m3-pressable w-full min-h-[50px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg"
          >
            <RotateCcw className="w-4 h-4" />
            <span>మళ్ళీ ఆడండి (Reconduct Game)</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewSetup}
            className="m3-pressable w-full min-h-[46px] px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-amber-100 font-bold text-xs flex items-center justify-center gap-2"
          >
            <SlidersHorizontal className="w-4 h-4 text-amber-300" />
            <span>కొత్త ఆట సెటప్ (New Setup)</span>
          </button>
        </div>
      </div>
    </div>
  );
}

