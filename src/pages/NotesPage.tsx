import { useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, Gamepad2, Terminal } from "lucide-react";
import JournalLayout from "../components/JournalLayout";
import PapersArchive from "../components/journal/PapersArchive";
import LibraryShelf from "../components/journal/LibraryShelf";
import GamingShowcase from "../components/journal/GamingShowcase";
import ArticleModal from "../components/ArticleModal";
import BookReviewModal from "../components/BookReviewModal";
import { notes, type Note } from "../data/notes";
import { books, games, type Book } from "../data/personal";

export default function NotesPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const toggleSort = () => {
    setSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"));
  };

  const sortedNotes = useMemo(() => {
    return [...notes].sort((a, b) => {
      const tA = new Date(a.isoDate).getTime();
      const tB = new Date(b.isoDate).getTime();
      return sortOrder === "newest" ? tB - tA : tA - tB;
    });
  }, [sortOrder]);

  const sortedBooks = useMemo(() => {
    return [...books].sort((a, b) => {
      const tA = new Date(a.date).getTime();
      const tB = new Date(b.date).getTime();
      return sortOrder === "newest" ? tB - tA : tA - tB;
    });
  }, [sortOrder]);

  const sortedGames = useMemo(() => {
    return [...games].sort((a, b) => {
      const tA = new Date(a.date).getTime();
      const tB = new Date(b.date).getTime();
      return sortOrder === "newest" ? tB - tA : tA - tB;
    });
  }, [sortOrder]);

  return (
    <>
      <JournalLayout
        activeTab={activeTab}
        onTabChange={setActiveTab}
        sortOrder={sortOrder}
        onSortChange={toggleSort}
      >
        {activeTab === "engineering" ? (
          <PapersArchive notes={notes} sortOrder={sortOrder} />
        ) : activeTab === "library" ? (
          <LibraryShelf books={books} sortOrder={sortOrder} />
        ) : activeTab === "gaming" ? (
          <GamingShowcase games={games} sortOrder={sortOrder} />
        ) : (
          <div className="space-y-12">
            {/* Band 1: Engineering & Papers */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <Terminal className="h-4 w-4 text-[rgb(var(--accent))]" />
                  <h2 className="font-display text-xl font-bold text-[rgb(var(--text-primary))]">
                    Engineering &amp; Papers
                  </h2>
                  <span className="rounded-full bg-[rgb(var(--bg-secondary))] px-2.5 py-0.5 text-xs font-mono text-[rgb(var(--text-secondary))]">
                    {notes.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("engineering")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[rgb(var(--accent))] hover:opacity-80 transition-opacity"
                >
                  Open Archive
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {sortedNotes.slice(0, 3).map((note) => (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setSelectedNote(note)}
                    className="group flex flex-col justify-between rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/30 p-5 text-left transition-all hover:border-[rgb(var(--accent))]/50 hover:bg-[rgb(var(--bg-secondary))]/50"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-[rgb(var(--text-secondary))]">
                        <span>{note.date}</span>
                        <span>{note.readTime}</span>
                      </div>
                      <h3 className="mt-2.5 text-base font-bold leading-snug text-[rgb(var(--text-primary))] group-hover:text-[rgb(var(--accent))] transition-colors">
                        {note.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[rgb(var(--text-secondary))] line-clamp-2">
                        {note.abstract}
                      </p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {note.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[rgb(var(--accent))]/10 px-2 py-0.5 text-[11px] font-medium text-[rgb(var(--accent))]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Band 2: Library Bookshelf */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <BookOpen className="h-4 w-4 text-emerald-500" />
                  <h2 className="font-display text-xl font-bold text-[rgb(var(--text-primary))]">
                    Library Bookshelf
                  </h2>
                  <span className="rounded-full bg-[rgb(var(--bg-secondary))] px-2.5 py-0.5 text-xs font-mono text-[rgb(var(--text-secondary))]">
                    {books.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("library")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[rgb(var(--accent))] hover:opacity-80 transition-opacity"
                >
                  Open Bookshelf
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="overflow-x-auto pb-1">
                <div className="flex min-w-max items-end gap-3 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/20 px-5 pt-6 pb-4">
                  {sortedBooks.map((book) => (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => {
                        if (book.review) setSelectedBook(book);
                        else setActiveTab("library");
                      }}
                      className="group relative flex h-40 w-12 shrink-0 flex-col items-center justify-between rounded-t-md rounded-b-sm border border-[rgb(var(--border))] bg-gradient-to-b from-zinc-800 to-zinc-950 px-1.5 py-2.5 transition-transform hover:-translate-y-2 hover:border-[rgb(var(--accent))]"
                      title={`${book.title} by ${book.author}`}
                    >
                      <span className="w-full border-t border-white/20" />
                      <span
                        style={{ writingMode: "vertical-rl" }}
                        className="rotate-180 truncate text-[11px] font-semibold text-white/90 group-hover:text-white"
                      >
                        {book.title}
                      </span>
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          book.review ? "bg-emerald-400" : "bg-transparent"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Band 3: Gaming Rotation */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <Gamepad2 className="h-4 w-4 text-purple-400" />
                  <h2 className="font-display text-xl font-bold text-[rgb(var(--text-primary))]">
                    Gaming Rotation
                  </h2>
                  <span className="rounded-full bg-[rgb(var(--bg-secondary))] px-2.5 py-0.5 text-xs font-mono text-[rgb(var(--text-secondary))]">
                    {games.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("gaming")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[rgb(var(--accent))] hover:opacity-80 transition-opacity"
                >
                  Open Showcase
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {sortedGames.slice(0, 3).map((game) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => setActiveTab("gaming")}
                    className="group flex items-center justify-between rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/30 p-5 text-left transition-all hover:border-[rgb(var(--accent))]/50 hover:bg-[rgb(var(--bg-secondary))]/50"
                  >
                    <div className="min-w-0 pr-3">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[rgb(var(--accent))]">
                        {game.platform}
                      </span>
                      <h3 className="mt-1 truncate text-base font-bold text-[rgb(var(--text-primary))] group-hover:text-[rgb(var(--accent))] transition-colors">
                        {game.title}
                      </h3>
                      {game.hoursPlayed !== undefined && (
                        <p className="mt-1 text-xs text-[rgb(var(--text-secondary))]">
                          {game.hoursPlayed} hrs logged
                        </p>
                      )}
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[rgb(var(--text-secondary))] group-hover:text-[rgb(var(--accent))] transition-colors" />
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </JournalLayout>

      <ArticleModal note={selectedNote} onClose={() => setSelectedNote(null)} />
      <BookReviewModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
      />
    </>
  );
}
