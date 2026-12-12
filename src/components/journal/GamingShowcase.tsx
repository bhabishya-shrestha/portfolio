import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Gamepad2,
  Trophy,
} from "lucide-react";
import type { Game } from "../../data/personal";

interface GamingShowcaseProps {
  games: Game[];
  sortOrder: "newest" | "oldest";
}

interface GameTheme {
  monogram: string;
  tileBg: string;
  glowBg: string;
  barColor: string;
  accentText: string;
}

const GAME_THEMES: Record<string, GameTheme> = {
  "5": {
    monogram: "VI",
    tileBg: "from-fuchsia-900 via-purple-950 to-slate-950",
    glowBg: "from-fuchsia-500/15 via-purple-500/5 to-transparent",
    barColor: "bg-fuchsia-500",
    accentText: "text-fuchsia-400",
  },
  "2": {
    monogram: "RDR2",
    tileBg: "from-red-900 via-rose-950 to-zinc-950",
    glowBg: "from-red-500/15 via-amber-500/5 to-transparent",
    barColor: "bg-red-500",
    accentText: "text-red-400",
  },
  "3": {
    monogram: "HADES",
    tileBg: "from-orange-900 via-red-950 to-stone-950",
    glowBg: "from-orange-500/15 via-red-500/5 to-transparent",
    barColor: "bg-orange-500",
    accentText: "text-orange-400",
  },
  "4": {
    monogram: "HADES II",
    tileBg: "from-emerald-900 via-teal-950 to-slate-950",
    glowBg: "from-emerald-500/15 via-teal-500/5 to-transparent",
    barColor: "bg-emerald-500",
    accentText: "text-emerald-400",
  },
  "6": {
    monogram: "UNITY",
    tileBg: "from-sky-900 via-indigo-950 to-slate-950",
    glowBg: "from-sky-500/15 via-indigo-500/5 to-transparent",
    barColor: "bg-sky-500",
    accentText: "text-sky-400",
  },
  "1": {
    monogram: "GOW",
    tileBg: "from-blue-900 via-slate-900 to-zinc-950",
    glowBg: "from-blue-500/15 via-slate-500/5 to-transparent",
    barColor: "bg-blue-500",
    accentText: "text-blue-400",
  },
};

const FALLBACK_THEME: GameTheme = {
  monogram: "PS5",
  tileBg: "from-purple-900 via-slate-900 to-zinc-950",
  glowBg: "from-purple-500/15 via-slate-500/5 to-transparent",
  barColor: "bg-purple-500",
  accentText: "text-purple-400",
};

export default function GamingShowcase({ games, sortOrder }: GamingShowcaseProps) {
  const sortedGames = useMemo(() => {
    return [...games].sort((a, b) => {
      const tA = new Date(a.date).getTime();
      const tB = new Date(b.date).getTime();
      return sortOrder === "newest" ? tB - tA : tA - tB;
    });
  }, [games, sortOrder]);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeGame =
    sortedGames.find((g) => g.id === selectedId) ?? sortedGames[0] ?? null;

  const totalHours = useMemo(
    () => sortedGames.reduce((sum, g) => sum + (g.hoursPlayed ?? 0), 0),
    [sortedGames],
  );

  const rankByHours = useMemo(() => {
    const byHours = [...sortedGames].sort(
      (a, b) => (b.hoursPlayed ?? 0) - (a.hoursPlayed ?? 0),
    );
    const map: Record<string, number> = {};
    byHours.forEach((g, idx) => {
      map[g.id] = idx + 1;
    });
    return map;
  }, [sortedGames]);

  useEffect(() => {
    if (sortedGames.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      const currentIdx = sortedGames.findIndex(
        (g) => g.id === activeGame?.id,
      );
      if (currentIdx === -1) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        const nextIdx = (currentIdx + 1) % sortedGames.length;
        setSelectedId(sortedGames[nextIdx].id);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prevIdx =
          (currentIdx - 1 + sortedGames.length) % sortedGames.length;
        setSelectedId(sortedGames[prevIdx].id);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sortedGames, activeGame?.id]);

  if (!activeGame) return null;

  const activeTheme = GAME_THEMES[activeGame.id] ?? FALLBACK_THEME;
  const activeHours = activeGame.hoursPlayed ?? 0;
  const sharePercent =
    totalHours > 0 ? Math.round((activeHours / totalHours) * 100) : 0;
  const activeRank = rankByHours[activeGame.id] ?? 1;

  const stepGame = (delta: number) => {
    const currentIdx = sortedGames.findIndex((g) => g.id === activeGame.id);
    if (currentIdx === -1) return;
    const nextIdx =
      (currentIdx + delta + sortedGames.length) % sortedGames.length;
    setSelectedId(sortedGames[nextIdx].id);
  };

  return (
    <div className="space-y-8">
      {/* Top PS5-Inspired Tile Bar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[rgb(var(--text-secondary))]">
            <Gamepad2 className="h-4 w-4 text-[rgb(var(--accent))]" />
            <span>Console Rotation</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-xs text-[rgb(var(--text-secondary))]">
              Use Left / Right keys or click a tile
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => stepGame(-1)}
                aria-label="Previous game"
                className="rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/40 p-1.5 text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))] transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepGame(1)}
                aria-label="Next game"
                className="rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/40 p-1.5 text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))] transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-max gap-3.5 px-1 py-2">
            {sortedGames.map((game) => {
              const theme = GAME_THEMES[game.id] ?? FALLBACK_THEME;
              const isActive = game.id === activeGame.id;
              return (
                <motion.button
                  key={game.id}
                  type="button"
                  onClick={() => setSelectedId(game.id)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  animate={{ scale: isActive ? 1.04 : 1 }}
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  aria-pressed={isActive}
                  className={`relative flex h-32 w-44 shrink-0 flex-col justify-between overflow-hidden rounded-2xl border bg-gradient-to-br ${theme.tileBg} p-4 text-left transition-all ${
                    isActive
                      ? "border-white/40 shadow-xl shadow-black/30"
                      : "border-white/10 opacity-75 hover:opacity-100"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-game-frame"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-[rgb(var(--accent))]"
                    />
                  )}

                  {/* Subtle Gloss Highlight */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/10 blur-xl"
                  />

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-white/85">
                      {game.platform}
                    </span>
                    {game.hoursPlayed !== undefined && (
                      <span className="text-[11px] font-mono text-white/75">
                        {game.hoursPlayed}h
                      </span>
                    )}
                  </div>

                  <div className="relative z-10 space-y-1">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-white/50">
                      {theme.monogram}
                    </div>
                    <p className="truncate text-sm font-bold text-white">
                      {game.title}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Spotlight Panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeGame.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="relative overflow-hidden rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/30 p-6 md:p-8"
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${activeTheme.glowBg}`}
          />

          <div className="relative z-10 space-y-6">
            {/* Header Row */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[rgb(var(--accent))]/10 px-2.5 py-0.5 text-xs font-mono font-bold uppercase tracking-wider text-[rgb(var(--accent))] border border-[rgb(var(--accent))]/20">
                    {activeGame.platform}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      activeGame.status === "Playing"
                        ? "bg-purple-500/10 text-purple-400"
                        : activeGame.status === "Completed"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-zinc-500/10 text-zinc-400"
                    }`}
                  >
                    {activeGame.status}
                  </span>
                  <span className="text-xs font-mono text-[rgb(var(--text-secondary))]">
                    Last played {activeGame.date}
                  </span>
                </div>

                <h2 className="font-display text-2xl md:text-4xl font-bold text-[rgb(var(--text-primary))]">
                  {activeGame.title}
                </h2>
              </div>

              {activeGame.link && (
                <a
                  href={activeGame.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-primary))] px-4 py-2 text-sm font-medium text-[rgb(var(--text-primary))] hover:border-[rgb(var(--accent))]/50 hover:text-[rgb(var(--accent))] transition-colors"
                >
                  Game Page
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            {/* Playtime Metric & Share Bar */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-primary))]/75 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[rgb(var(--text-secondary))]">
                    <Clock className="h-4 w-4 text-[rgb(var(--accent))]" />
                    Playtime Share
                  </span>
                  <span
                    className={`text-xs font-mono font-semibold ${activeTheme.accentText}`}
                  >
                    #{activeRank} Most Played
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-bold text-[rgb(var(--text-primary))]">
                    {activeHours} hrs
                  </span>
                  <span className="text-xs text-[rgb(var(--text-secondary))]">
                    ({sharePercent}% of {totalHours.toFixed(1)} total hrs)
                  </span>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[rgb(var(--bg-secondary))]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(sharePercent, 4)}%` }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className={`h-full rounded-full ${activeTheme.barColor}`}
                  />
                </div>
              </div>

              {/* Trophy Case (shown when trophies exist) or Library Summary */}
              {activeGame.trophies ? (
                <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-primary))]/75 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[rgb(var(--text-secondary))]">
                      <Trophy className="h-4 w-4 text-amber-400" />
                      Trophy Case
                    </span>
                    <span className="text-xs font-mono font-semibold text-[rgb(var(--text-primary))]">
                      {activeGame.trophies.total ?? 0} Earned
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/40 p-3">
                      <div className="text-xs text-amber-400 font-medium">
                        Gold
                      </div>
                      <div className="mt-1 text-xl font-bold text-[rgb(var(--text-primary))]">
                        {activeGame.trophies.gold ?? 0}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/40 p-3">
                      <div className="text-xs text-slate-300 font-medium">
                        Silver
                      </div>
                      <div className="mt-1 text-xl font-bold text-[rgb(var(--text-primary))]">
                        {activeGame.trophies.silver ?? 0}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/40 p-3">
                      <div className="text-xs text-amber-600 font-medium">
                        Bronze
                      </div>
                      <div className="mt-1 text-xl font-bold text-[rgb(var(--text-primary))]">
                        {activeGame.trophies.bronze ?? 0}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col justify-between rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-primary))]/75 p-5">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[rgb(var(--text-secondary))]">
                    <Gamepad2 className="h-4 w-4 text-[rgb(var(--accent))]" />
                    Rotation Comparison
                  </span>
                  <div className="mt-3 space-y-2">
                    {sortedGames.slice(0, 3).map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setSelectedId(g.id)}
                        className="flex w-full items-center justify-between text-xs text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))] transition-colors"
                      >
                        <span className="truncate pr-2 font-medium">
                          {g.title}
                        </span>
                        <span className="font-mono shrink-0">
                          {g.hoursPlayed ?? 0} hrs
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
