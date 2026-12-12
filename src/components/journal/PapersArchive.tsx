import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Clock,
  FileText,
  FolderOpen,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { Note } from "../../data/notes";
import ArticleModal from "../ArticleModal";

type FolderId = "all" | "msai" | "systems";
type UnitId = "all" | "capstones" | "unit3" | "unit2" | "unit1";

interface PapersArchiveProps {
  notes: Note[];
  sortOrder: "newest" | "oldest";
}

interface NoteMeta {
  folder: Exclude<FolderId, "all">;
  unit: Exclude<UnitId, "all"> | null;
  code: string;
  accentBar: string;
  badgeClass: string;
}

const NOTE_META_MAP: Record<string, NoteMeta> = {
  "msai-final-sora-audit": {
    folder: "msai",
    unit: "capstones",
    code: "FINAL",
    accentBar: "bg-blue-500",
    badgeClass: "bg-blue-500/15 text-blue-400 border-blue-500/25",
  },
  "msai-midterm-dilemma": {
    folder: "msai",
    unit: "capstones",
    code: "MIDTERM",
    accentBar: "bg-blue-500",
    badgeClass: "bg-blue-500/15 text-blue-400 border-blue-500/25",
  },
  "msai-agency": {
    folder: "msai",
    unit: "unit3",
    code: "WK 14",
    accentBar: "bg-indigo-500",
    badgeClass: "bg-indigo-500/15 text-indigo-400 border-indigo-500/25",
  },
  "msai-power": {
    folder: "msai",
    unit: "unit3",
    code: "WK 13",
    accentBar: "bg-indigo-500",
    badgeClass: "bg-indigo-500/15 text-indigo-400 border-indigo-500/25",
  },
  "msai-transparency": {
    folder: "msai",
    unit: "unit3",
    code: "WK 12",
    accentBar: "bg-indigo-500",
    badgeClass: "bg-indigo-500/15 text-indigo-400 border-indigo-500/25",
  },
  "msai-accountability": {
    folder: "msai",
    unit: "unit3",
    code: "WK 11",
    accentBar: "bg-indigo-500",
    badgeClass: "bg-indigo-500/15 text-indigo-400 border-indigo-500/25",
  },
  "msai-fairness": {
    folder: "msai",
    unit: "unit3",
    code: "WK 10",
    accentBar: "bg-indigo-500",
    badgeClass: "bg-indigo-500/15 text-indigo-400 border-indigo-500/25",
  },
  "msai-guidelines": {
    folder: "msai",
    unit: "unit2",
    code: "WK 9",
    accentBar: "bg-amber-500",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/25",
  },
  "msai-codes": {
    folder: "msai",
    unit: "unit2",
    code: "WK 8",
    accentBar: "bg-amber-500",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/25",
  },
  "msai-vsd": {
    folder: "msai",
    unit: "unit2",
    code: "WK 7",
    accentBar: "bg-amber-500",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/25",
  },
  "msai-care-ubuntu": {
    folder: "msai",
    unit: "unit1",
    code: "WK 6",
    accentBar: "bg-emerald-500",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
  },
  "msai-justice-virtue": {
    folder: "msai",
    unit: "unit1",
    code: "WK 5",
    accentBar: "bg-emerald-500",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
  },
  "msai-kant-mill": {
    folder: "msai",
    unit: "unit1",
    code: "WK 4",
    accentBar: "bg-emerald-500",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
  },
  "msai-buddhist-islamic-dartmouth": {
    folder: "msai",
    unit: "unit1",
    code: "WK 3",
    accentBar: "bg-emerald-500",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
  },
  "msai-indian-chinese-babbage": {
    folder: "msai",
    unit: "unit1",
    code: "WK 2",
    accentBar: "bg-emerald-500",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
  },
};

const DEFAULT_SYSTEMS_META: NoteMeta = {
  folder: "systems",
  unit: null,
  code: "PAPER",
  accentBar: "bg-cyan-500",
  badgeClass: "bg-cyan-500/15 text-cyan-400 border-cyan-500/25",
};

function getNoteMeta(note: Note): NoteMeta {
  if (NOTE_META_MAP[note.id]) return NOTE_META_MAP[note.id];
  if (note.id.startsWith("msai-")) {
    return {
      folder: "msai",
      unit: "unit3",
      code: "MSAI",
      accentBar: "bg-indigo-500",
      badgeClass: "bg-indigo-500/15 text-indigo-400 border-indigo-500/25",
    };
  }
  return DEFAULT_SYSTEMS_META;
}

const UNIT_FILTERS: { id: UnitId; label: string }[] = [
  { id: "all", label: "All Units" },
  { id: "capstones", label: "Capstones" },
  { id: "unit3", label: "Unit 3: Technical" },
  { id: "unit2", label: "Unit 2: Values & Policy" },
  { id: "unit1", label: "Unit 1: Foundations" },
];

export default function PapersArchive({ notes, sortOrder }: PapersArchiveProps) {
  const [activeFolder, setActiveFolder] = useState<FolderId>("all");
  const [activeUnit, setActiveUnit] = useState<UnitId>("all");
  const [query, setQuery] = useState("");
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  const counts = useMemo(() => {
    let msai = 0;
    let systems = 0;
    for (const n of notes) {
      if (getNoteMeta(n).folder === "msai") msai += 1;
      else systems += 1;
    }
    return { all: notes.length, msai, systems };
  }, [notes]);

  const folderTabs: { id: FolderId; label: string; count: number; icon: React.ElementType }[] = [
    { id: "all", label: "All Papers", count: counts.all, icon: FileText },
    { id: "msai", label: "AI 380E: Ethics in AI", count: counts.msai, icon: Sparkles },
    { id: "systems", label: "SRE & Physics", count: counts.systems, icon: FolderOpen },
  ];

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...notes]
      .filter((note) => {
        const meta = getNoteMeta(note);
        if (activeFolder !== "all" && meta.folder !== activeFolder) return false;
        if (activeFolder === "msai" && activeUnit !== "all" && meta.unit !== activeUnit) {
          return false;
        }
        if (!q) return true;
        return (
          note.title.toLowerCase().includes(q) ||
          note.abstract.toLowerCase().includes(q) ||
          note.tags.some((t) => t.toLowerCase().includes(q)) ||
          meta.code.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const tA = new Date(a.isoDate).getTime();
        const tB = new Date(b.isoDate).getTime();
        return sortOrder === "newest" ? tB - tA : tA - tB;
      });
  }, [notes, activeFolder, activeUnit, query, sortOrder]);

  const handleFolderSelect = (folder: FolderId) => {
    setActiveFolder(folder);
    if (folder !== "msai") {
      setActiveUnit("all");
    }
  };

  const resetFilters = () => {
    setActiveFolder("all");
    setActiveUnit("all");
    setQuery("");
  };

  return (
    <>
      <div className="space-y-6">
        {/* Controls Header: Tabbed Folders & Search */}
        <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/25 p-4 md:p-5 space-y-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Folder Pills */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Paper folders">
              {folderTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeFolder === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleFolderSelect(tab.id)}
                    className={`relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs md:text-sm font-medium transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))] bg-[rgb(var(--bg-primary))]/60 border border-[rgb(var(--border))]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="papers-folder-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[rgb(var(--accent))] shadow-md shadow-[rgb(var(--accent))]/20"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{tab.label}</span>
                    <span
                      className={`relative z-10 rounded-full px-1.5 py-0.5 text-[11px] font-mono ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-[rgb(var(--bg-secondary))] text-[rgb(var(--text-secondary))]"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Inline Search */}
            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--text-secondary))]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, topic, or WK 13..."
                aria-label="Search engineering papers and notes"
                className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-primary))] py-2 pl-9 pr-8 text-sm text-[rgb(var(--text-primary))] placeholder:text-[rgb(var(--text-secondary))]/70 focus:border-[rgb(var(--accent))] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Secondary Course Unit Pills */}
          <AnimatePresence initial={false}>
            {activeFolder === "msai" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap items-center gap-2 border-t border-[rgb(var(--border))] pt-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[rgb(var(--text-secondary))] mr-1">
                    Course Units:
                  </span>
                  {UNIT_FILTERS.map((unit) => {
                    const isUnitActive = activeUnit === unit.id;
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        onClick={() => setActiveUnit(unit.id)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                          isUnitActive
                            ? "bg-[rgb(var(--text-primary))] text-[rgb(var(--bg-primary))]"
                            : "bg-[rgb(var(--bg-primary))]/70 text-[rgb(var(--text-secondary))] border border-[rgb(var(--border))] hover:text-[rgb(var(--text-primary))]"
                        }`}
                      >
                        {unit.label}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Stacked Dossier Archive */}
        {filteredNotes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/20 p-10 text-center">
            <p className="text-sm text-[rgb(var(--text-secondary))]">
              No papers matched your current filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg bg-[rgb(var(--accent))] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 transition-opacity"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredNotes.map((note, idx) => {
                const meta = getNoteMeta(note);
                return (
                  <motion.div
                    key={note.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, delay: Math.min(idx * 0.02, 0.2) }}
                    className="relative pl-1.5 pt-1"
                  >
                    {/* Subtle underlying sheet effect */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-3 bottom-0 top-2 rounded-2xl border border-[rgb(var(--border))]/60 bg-[rgb(var(--bg-secondary))]/20 translate-y-1 translate-x-1"
                    />

                    <motion.button
                      type="button"
                      onClick={() => setSelectedNote(note)}
                      whileHover={{ y: -3, x: 2 }}
                      whileTap={{ scale: 0.995 }}
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="group relative flex w-full overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-primary))] p-4 md:p-5 text-left shadow-sm transition-colors hover:border-[rgb(var(--accent))]/60 hover:bg-[rgb(var(--bg-secondary))]/40 hover:shadow-lg hover:shadow-[rgb(var(--accent))]/5"
                    >
                      {/* Color-coded dossier spine bar */}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-y-0 left-0 w-1.5 ${meta.accentBar} opacity-80 group-hover:opacity-100 transition-opacity`}
                      />

                      <div className="flex w-full flex-col gap-3 pl-2.5 md:flex-row md:items-center md:justify-between md:gap-6">
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2.5 text-xs">
                            <span
                              className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider ${meta.badgeClass}`}
                            >
                              {meta.code}
                            </span>
                            <span className="font-medium text-[rgb(var(--text-secondary))]">
                              {note.date}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[rgb(var(--text-secondary))]">
                              <Clock className="h-3 w-3" />
                              {note.readTime}
                            </span>
                          </div>

                          <h3 className="text-base md:text-lg font-bold leading-snug text-[rgb(var(--text-primary))] group-hover:text-[rgb(var(--accent))] transition-colors">
                            {note.title}
                          </h3>

                          <p className="text-xs md:text-sm leading-relaxed text-[rgb(var(--text-secondary))] line-clamp-2">
                            {note.abstract}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 md:flex-col md:items-end">
                          <div className="flex flex-wrap gap-1.5 md:justify-end">
                            {note.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-[rgb(var(--bg-secondary))] px-2.5 py-0.5 text-[11px] font-medium text-[rgb(var(--text-secondary))] border border-[rgb(var(--border))]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>

                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[rgb(var(--accent))] opacity-80 group-hover:opacity-100 transition-opacity">
                            Open notes
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </div>
                    </motion.button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      <ArticleModal note={selectedNote} onClose={() => setSelectedNote(null)} />
    </>
  );
}
