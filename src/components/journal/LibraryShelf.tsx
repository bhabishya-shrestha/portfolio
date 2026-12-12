import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, ExternalLink, Sparkles } from "lucide-react";
import type { Book } from "../../data/personal";
import BookReviewModal from "../BookReviewModal";

interface LibraryShelfProps {
  books: Book[];
  sortOrder: "newest" | "oldest";
}

interface SpineStyle {
  spineBg: string;
  coverBg: string;
  foilColor: string;
  accentDot: string;
  heightClass: string;
  widthClass: string;
}

const BOOK_PALETTES: Record<string, SpineStyle> = {
  "1": {
    spineBg: "from-slate-700 via-slate-800 to-slate-950 border-slate-500/40",
    coverBg: "from-slate-800 via-slate-900 to-zinc-950",
    foilColor: "text-sky-200 border-sky-300/35",
    accentDot: "bg-sky-400",
    heightClass: "h-56",
    widthClass: "w-12 md:w-14",
  },
  "2": {
    spineBg: "from-rose-800 via-red-900 to-rose-950 border-rose-500/40",
    coverBg: "from-rose-900 via-red-950 to-zinc-950",
    foilColor: "text-amber-200 border-amber-300/35",
    accentDot: "bg-amber-400",
    heightClass: "h-60",
    widthClass: "w-14 md:w-16",
  },
  "3": {
    spineBg: "from-amber-700 via-amber-800 to-stone-950 border-amber-400/40",
    coverBg: "from-amber-800 via-amber-950 to-stone-950",
    foilColor: "text-amber-100 border-amber-200/40",
    accentDot: "bg-amber-300",
    heightClass: "h-52",
    widthClass: "w-11 md:w-12",
  },
  "4": {
    spineBg: "from-zinc-700 via-stone-800 to-zinc-950 border-zinc-500/40",
    coverBg: "from-zinc-800 via-stone-900 to-black",
    foilColor: "text-stone-200 border-stone-400/35",
    accentDot: "bg-stone-300",
    heightClass: "h-64",
    widthClass: "w-14 md:w-16",
  },
  "5": {
    spineBg: "from-emerald-800 via-teal-900 to-slate-950 border-emerald-500/40",
    coverBg: "from-emerald-900 via-teal-950 to-slate-950",
    foilColor: "text-emerald-200 border-emerald-300/35",
    accentDot: "bg-emerald-400",
    heightClass: "h-56",
    widthClass: "w-12 md:w-14",
  },
  "6": {
    spineBg: "from-indigo-800 via-indigo-900 to-slate-950 border-indigo-500/40",
    coverBg: "from-indigo-900 via-slate-900 to-slate-950",
    foilColor: "text-indigo-200 border-indigo-300/35",
    accentDot: "bg-indigo-400",
    heightClass: "h-60",
    widthClass: "w-14 md:w-15",
  },
  "7": {
    spineBg: "from-yellow-800 via-amber-900 to-stone-950 border-yellow-500/40",
    coverBg: "from-yellow-900 via-amber-950 to-stone-950",
    foilColor: "text-yellow-200 border-yellow-300/40",
    accentDot: "bg-yellow-400",
    heightClass: "h-56",
    widthClass: "w-12 md:w-14",
  },
};

const FALLBACK_PALETTE: SpineStyle = {
  spineBg: "from-zinc-700 via-zinc-800 to-zinc-950 border-zinc-500/40",
  coverBg: "from-zinc-800 via-zinc-900 to-black",
  foilColor: "text-zinc-200 border-zinc-400/35",
  accentDot: "bg-zinc-400",
  heightClass: "h-56",
  widthClass: "w-12 md:w-14",
};

function getAuthorShort(author: string): string {
  const parts = author.trim().split(/\s+/);
  return parts[parts.length - 1] || author;
}

export default function LibraryShelf({ books, sortOrder }: LibraryShelfProps) {
  const sortedBooks = useMemo(() => {
    return [...books].sort((a, b) => {
      const tA = new Date(a.date).getTime();
      const tB = new Date(b.date).getTime();
      return sortOrder === "newest" ? tB - tA : tA - tB;
    });
  }, [books, sortOrder]);

  const readingBooks = useMemo(
    () => sortedBooks.filter((b) => b.status === "Reading"),
    [sortedBooks],
  );
  const finishedBooks = useMemo(
    () => sortedBooks.filter((b) => b.status !== "Reading"),
    [sortedBooks],
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reviewBook, setReviewBook] = useState<Book | null>(null);

  const activeBook =
    sortedBooks.find((b) => b.id === selectedId) ??
    sortedBooks.find((b) => Boolean(b.review)) ??
    sortedBooks[0] ??
    null;

  const activePalette = activeBook
    ? (BOOK_PALETTES[activeBook.id] ?? FALLBACK_PALETTE)
    : FALLBACK_PALETTE;

  const renderShelf = (label: string, shelfBooks: Book[]) => {
    if (shelfBooks.length === 0) return null;
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[rgb(var(--text-secondary))]">
            {label}
          </h3>
          <span className="text-xs font-mono text-[rgb(var(--text-secondary))]">
            {shelfBooks.length} {shelfBooks.length === 1 ? "book" : "books"}
          </span>
        </div>

        <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/20 px-4 pt-8 pb-4">
          <div className="overflow-x-auto pb-1">
            <div className="flex min-w-max items-end gap-2.5 sm:gap-3 px-2">
              {shelfBooks.map((book) => {
                const palette = BOOK_PALETTES[book.id] ?? FALLBACK_PALETTE;
                const isSelected = activeBook?.id === book.id;
                return (
                  <motion.button
                    key={book.id}
                    type="button"
                    onClick={() => setSelectedId(book.id)}
                    onMouseEnter={() => setSelectedId(book.id)}
                    aria-pressed={isSelected}
                    aria-label={`${book.title} by ${book.author}`}
                    animate={{
                      y: isSelected ? -14 : 0,
                      rotate: isSelected ? -2 : 0,
                      scale: isSelected ? 1.03 : 1,
                    }}
                    whileHover={{ y: -14, rotate: -2 }}
                    transition={{ type: "spring", stiffness: 360, damping: 24 }}
                    className={`group relative flex ${palette.heightClass} ${palette.widthClass} shrink-0 flex-col items-center justify-between rounded-t-md rounded-b-sm border bg-gradient-to-b ${palette.spineBg} px-1.5 py-3 shadow-md transition-shadow ${
                      isSelected
                        ? "ring-2 ring-[rgb(var(--accent))] shadow-xl shadow-black/30"
                        : "hover:shadow-lg hover:shadow-black/25"
                    }`}
                  >
                    {/* Top Foil Band */}
                    <span
                      aria-hidden="true"
                      className={`w-full border-y py-0.5 ${palette.foilColor} opacity-60`}
                    />

                    {/* Vertical Spine Text */}
                    <div
                      style={{ writingMode: "vertical-rl" }}
                      className="rotate-180 flex items-center gap-2 overflow-hidden py-1"
                    >
                      <span className="truncate text-[11px] md:text-xs font-bold tracking-wide text-white/95">
                        {book.title}
                      </span>
                      <span className="text-[10px] font-medium text-white/60 shrink-0">
                        {getAuthorShort(book.author)}
                      </span>
                    </div>

                    {/* Bottom Review Indicator + Foil Band */}
                    <div className="flex w-full flex-col items-center gap-1.5">
                      {book.review ? (
                        <span
                          title="Interactive review available"
                          className={`h-1.5 w-1.5 rounded-full ${palette.accentDot} shadow-sm`}
                        />
                      ) : (
                        <span className="h-1.5 w-1.5" aria-hidden="true" />
                      )}
                      <span
                        aria-hidden="true"
                        className={`w-full border-t ${palette.foilColor} opacity-50`}
                      />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Shelf Ledge */}
          <div
            aria-hidden="true"
            className="h-2.5 w-full rounded-full bg-gradient-to-b from-stone-400/40 to-stone-700/40 dark:from-zinc-700/80 dark:to-zinc-900 shadow-md border-t border-white/10"
          />
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        {/* Left: Bookshelves */}
        <div className="space-y-6">
          {renderShelf("Currently Reading", readingBooks)}
          {renderShelf("Finished", finishedBooks)}
          <p className="text-xs text-[rgb(var(--text-secondary))] px-1">
            Hover or select a spine to pull it onto the reading desk. Books with
            a glowing dot include interactive reflections.
          </p>
        </div>

        {/* Right: Reading Desk Preview */}
        <div className="lg:sticky lg:top-24 rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/30 p-6 md:p-8 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[rgb(var(--text-secondary))]">
              <BookOpen className="h-4 w-4 text-[rgb(var(--accent))]" />
              Reading Desk
            </span>
            {activeBook?.review && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[rgb(var(--accent))]/10 px-2.5 py-0.5 text-xs font-medium text-[rgb(var(--accent))] border border-[rgb(var(--accent))]/20">
                <Sparkles className="h-3 w-3" />
                Interactive Review
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            {activeBook && (
              <motion.div
                key={activeBook.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row gap-5 items-start">
                  {/* Stylized Miniature Cover */}
                  <div
                    className={`relative flex h-40 w-28 shrink-0 flex-col justify-between rounded-r-xl rounded-l-sm border border-white/10 bg-gradient-to-br ${activePalette.coverBg} p-3.5 shadow-xl`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-1.5 bg-white/15"
                    />
                    <span
                      className={`text-[9px] font-mono uppercase tracking-wider opacity-75 ${activePalette.foilColor}`}
                    >
                      {activeBook.status}
                    </span>
                    <div>
                      <p className="text-xs font-bold leading-snug text-white line-clamp-4">
                        {activeBook.title}
                      </p>
                      <p className="mt-1.5 text-[10px] text-white/65 truncate">
                        {activeBook.author}
                      </p>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="min-w-0 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          activeBook.status === "Reading"
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-blue-500/10 text-blue-500"
                        }`}
                      >
                        {activeBook.status}
                      </span>
                      <span className="text-xs font-mono text-[rgb(var(--text-secondary))]">
                        {activeBook.date}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-bold leading-tight text-[rgb(var(--text-primary))]">
                      {activeBook.title}
                    </h3>
                    <p className="text-sm font-medium text-[rgb(var(--text-secondary))]">
                      by {activeBook.author}
                    </p>
                  </div>
                </div>

                {/* Review Summary or Reading Status Note */}
                <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-primary))]/70 p-4 md:p-5">
                  {activeBook.review ? (
                    <p className="text-sm leading-relaxed text-[rgb(var(--text-secondary))]">
                      {activeBook.review.summary}
                    </p>
                  ) : (
                    <p className="text-sm leading-relaxed text-[rgb(var(--text-secondary))]">
                      Currently reading this title. Notes and interactive
                      takeaways will be added here once finished.
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-3">
                  {activeBook.review && (
                    <button
                      type="button"
                      onClick={() => setReviewBook(activeBook)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[rgb(var(--accent))] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-[rgb(var(--accent))]/20 hover:opacity-90 transition-opacity"
                    >
                      <BookOpen className="h-4 w-4" />
                      Open Interactive Review
                    </button>
                  )}
                  {activeBook.link && (
                    <a
                      href={activeBook.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-primary))] px-4 py-2.5 text-sm font-medium text-[rgb(var(--text-primary))] hover:border-[rgb(var(--accent))]/50 hover:text-[rgb(var(--accent))] transition-colors"
                    >
                      View Book
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <BookReviewModal book={reviewBook} onClose={() => setReviewBook(null)} />
    </>
  );
}
