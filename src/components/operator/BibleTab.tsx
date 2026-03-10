import { useState, useEffect, useCallback } from 'react';
import { useBibleStore } from '../../stores/bibleStore';
import { usePresentationStore } from '../../stores/presentationStore';
import { usePlaylistStore } from '../../stores/playlistStore';
import { BIBLE_BOOKS, getBookById } from '../../data/bibleStructure';
import type { BibleVerse, BibleBook, LyricsConfig, ResolvedScene } from '../../types';

const defaultLyricsConfig: LyricsConfig = {
  text: '',
  fontFamily: 'Arial',
  fontSize: 64,
  color: '#ffffff',
  align: 'center',
  lineHeight: 80,
  dropShadow: true,
  shadowColor: '#000000',
  shadowBlur: 6,
  verticalAlign: 'center',
  padding: 60,
};

type BibleView = 'books' | 'chapters' | 'verses' | 'search';

export function BibleTab() {
  const {
    versions,
    activeVersionId,
    verses,
    searchResults,
    selectedBook,
    selectedChapter,
    loadVersions,
    setActiveVersion,
    addVersion,
    loadChapter,
    searchVerses,
    setSelectedBook,
    clearSearch,
  } = useBibleStore();

  const { setSlides, goLive } = usePresentationStore();
  const { addItem, activePlaylist } = usePlaylistStore();

  const [view, setView] = useState<BibleView>('books');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVerses, setSelectedVerses] = useState<Set<number>>(new Set());
  const [showAddVersion, setShowAddVersion] = useState(false);
  const [newVersionName, setNewVersionName] = useState('');
  const [newVersionAbbr, setNewVersionAbbr] = useState('');

  useEffect(() => {
    loadVersions();
  }, [loadVersions]);

  const currentBook = selectedBook ? getBookById(selectedBook) : null;
  const otBooks = BIBLE_BOOKS.filter((b) => b.testament === 'OT');
  const ntBooks = BIBLE_BOOKS.filter((b) => b.testament === 'NT');

  const handleSelectBook = useCallback(
    (book: BibleBook) => {
      setSelectedBook(book.id);
      setView('chapters');
      setSelectedVerses(new Set());
    },
    [setSelectedBook]
  );

  const handleSelectChapter = useCallback(
    (chapter: number) => {
      if (!selectedBook) return;
      loadChapter(selectedBook, chapter);
      setView('verses');
      setSelectedVerses(new Set());
    },
    [selectedBook, loadChapter]
  );

  const handleSearch = useCallback(
    (q: string) => {
      setSearchQuery(q);
      if (q.trim().length >= 3) {
        searchVerses(q);
        setView('search');
      } else if (q.trim().length === 0) {
        clearSearch();
      }
    },
    [searchVerses, clearSearch]
  );

  const toggleVerseSelection = (verseNum: number) => {
    setSelectedVerses((prev) => {
      const next = new Set(prev);
      if (next.has(verseNum)) next.delete(verseNum);
      else next.add(verseNum);
      return next;
    });
  };

  const handleGoLive = useCallback(() => {
    const selected = Array.from(selectedVerses).sort((a, b) => a - b);
    if (selected.length === 0) return;

    const selectedVersesText = verses
      .filter((v) => selected.includes(v.verse))
      .map((v) => v);

    if (selectedVersesText.length === 0) return;

    const bookName = currentBook?.name ?? '';
    const versionAbbr = versions.find((v) => v.id === activeVersionId)?.abbreviation ?? '';
    const refLabel = `${bookName} ${selectedChapter}:${selected[0]}${selected.length > 1 ? `-${selected[selected.length - 1]}` : ''} (${versionAbbr})`;

    // Create slides from selected verses
    const slides = selectedVersesText.map((v, i) => ({
      id: `bible-${v.book}-${v.chapter}-${v.verse}`,
      index: i,
      text: `${v.verse} ${v.text}`,
      sectionTag: 'scripture',
      sectionLabel: refLabel,
      playlistItemId: 'bible-live',
    }));

    if (slides.length > 0) {
      const scene: ResolvedScene = {
        background: { type: 'solid', color: '#000000' },
        media: null,
        lyrics: { ...defaultLyricsConfig, text: slides[0].text },
        overlay: null,
      };
      setSlides(slides);
      goLive(0, scene);
    }
  }, [selectedVerses, verses, currentBook, selectedChapter, versions, activeVersionId, setSlides, goLive]);

  const handleAddToPlaylist = useCallback(async () => {
    if (!activePlaylist || selectedVerses.size === 0) return;

    const selected = Array.from(selectedVerses).sort((a, b) => a - b);
    const bookName = currentBook?.name ?? '';
    const versionAbbr = versions.find((v) => v.id === activeVersionId)?.abbreviation ?? '';
    const refLabel = `${bookName} ${selectedChapter}:${selected[0]}${selected.length > 1 ? `-${selected[selected.length - 1]}` : ''} (${versionAbbr})`;

    const verseTexts = verses
      .filter((v) => selected.includes(v.verse))
      .map((v) => `${v.verse} ${v.text}`)
      .join('\n');

    await addItem('scripture', refLabel, {
      contentJson: JSON.stringify({
        book: bookName,
        chapter: selectedChapter,
        verseStart: selected[0],
        verseEnd: selected[selected.length - 1],
        text: verseTexts,
        translation: versionAbbr,
      }),
    });
  }, [activePlaylist, selectedVerses, verses, currentBook, selectedChapter, versions, activeVersionId, addItem]);

  const handleAddVersion = async () => {
    if (!newVersionName.trim() || !newVersionAbbr.trim()) return;
    await addVersion(newVersionName.trim(), newVersionAbbr.trim().toUpperCase());
    setNewVersionName('');
    setNewVersionAbbr('');
    setShowAddVersion(false);
  };

  const handleSingleVerseGoLive = (verse: BibleVerse) => {
    const bookName = getBookById(verse.book)?.name ?? '';
    const versionAbbr = versions.find((v) => v.id === activeVersionId)?.abbreviation ?? '';
    const refLabel = `${bookName} ${verse.chapter}:${verse.verse} (${versionAbbr})`;

    const slides = [{
      id: `bible-${verse.book}-${verse.chapter}-${verse.verse}`,
      index: 0,
      text: `${verse.verse} ${verse.text}`,
      sectionTag: 'scripture',
      sectionLabel: refLabel,
      playlistItemId: 'bible-live',
    }];

    const scene: ResolvedScene = {
      background: { type: 'solid', color: '#000000' },
      media: null,
      lyrics: { ...defaultLyricsConfig, text: slides[0].text },
      overlay: null,
    };
    setSlides(slides);
    goLive(0, scene);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header: version selector + search */}
      <div className="px-3 py-2 border-b border-[var(--border)] flex items-center gap-2">
        <select
          value={activeVersionId ?? ''}
          onChange={(e) => setActiveVersion(e.target.value)}
          className="px-2 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border)] rounded text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
        >
          {versions.length === 0 && <option value="">No versions</option>}
          {versions.map((v) => (
            <option key={v.id} value={v.id}>
              {v.abbreviation}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search Bible..."
          className="flex-1 px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border)] rounded text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:border-[var(--accent)]"
        />

        <button
          onClick={() => setShowAddVersion(!showAddVersion)}
          className="px-2 py-1 text-[10px] rounded bg-[var(--bg-tertiary)] hover:bg-[var(--accent)] transition-colors font-medium shrink-0"
        >
          + Version
        </button>
      </div>

      {/* Add version form */}
      {showAddVersion && (
        <div className="px-3 py-2 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex items-center gap-2">
          <input
            type="text"
            value={newVersionName}
            onChange={(e) => setNewVersionName(e.target.value)}
            placeholder="Version name (e.g. King James Version)"
            className="flex-1 px-2 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border)] rounded text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
          <input
            type="text"
            value={newVersionAbbr}
            onChange={(e) => setNewVersionAbbr(e.target.value)}
            placeholder="Abbr (KJV)"
            className="w-20 px-2 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border)] rounded text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
          <button
            onClick={handleAddVersion}
            className="px-3 py-1.5 text-xs rounded bg-[var(--accent)] text-white hover:opacity-90 font-medium"
          >
            Add
          </button>
        </div>
      )}

      {/* Breadcrumb navigation */}
      <div className="px-3 py-1.5 border-b border-[var(--border)]/50 flex items-center gap-1 text-[10px]">
        <button
          onClick={() => { setView('books'); setSelectedVerses(new Set()); }}
          className={`hover:text-[var(--accent)] transition-colors ${view === 'books' ? 'text-[var(--accent)] font-medium' : 'text-[var(--text-secondary)]'}`}
        >
          Books
        </button>
        {currentBook && (
          <>
            <span className="text-[var(--text-secondary)]">/</span>
            <button
              onClick={() => { setView('chapters'); setSelectedVerses(new Set()); }}
              className={`hover:text-[var(--accent)] transition-colors ${view === 'chapters' ? 'text-[var(--accent)] font-medium' : 'text-[var(--text-secondary)]'}`}
            >
              {currentBook.name}
            </button>
          </>
        )}
        {selectedChapter !== null && (
          <>
            <span className="text-[var(--text-secondary)]">/</span>
            <span className="text-[var(--accent)] font-medium">Chapter {selectedChapter}</span>
          </>
        )}
        {view === 'search' && (
          <>
            <span className="text-[var(--text-secondary)]">/</span>
            <span className="text-[var(--accent)] font-medium">Search Results</span>
          </>
        )}
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-y-auto">
        {versions.length === 0 ? (
          <div className="flex items-center justify-center h-full text-[var(--text-secondary)]">
            <div className="text-center px-6">
              <p className="text-sm mb-2">No Bible versions added</p>
              <p className="text-xs text-[var(--text-secondary)]/60">
                Click "+ Version" above to register a Bible version,<br />
                then import verse data to start browsing.
              </p>
            </div>
          </div>
        ) : view === 'books' ? (
          <BookGrid otBooks={otBooks} ntBooks={ntBooks} onSelect={handleSelectBook} />
        ) : view === 'chapters' && currentBook ? (
          <ChapterGrid book={currentBook} onSelect={handleSelectChapter} />
        ) : view === 'verses' ? (
          <VerseList
            verses={verses}
            selected={selectedVerses}
            onToggle={toggleVerseSelection}
            onDoubleClick={handleSingleVerseGoLive}
          />
        ) : view === 'search' ? (
          <SearchResults results={searchResults} onGoLive={handleSingleVerseGoLive} />
        ) : null}
      </div>

      {/* Action bar (when verses selected) */}
      {view === 'verses' && selectedVerses.size > 0 && (
        <div className="px-3 py-2 border-t border-[var(--border)] bg-[var(--bg-secondary)] flex items-center gap-2">
          <span className="text-[10px] text-[var(--text-secondary)]">
            {selectedVerses.size} verse{selectedVerses.size > 1 ? 's' : ''} selected
          </span>
          <div className="flex-1" />
          {activePlaylist && (
            <button
              onClick={handleAddToPlaylist}
              className="px-2.5 py-1 text-[10px] rounded bg-[var(--bg-tertiary)] hover:bg-[var(--accent)] transition-colors font-medium"
            >
              + Playlist
            </button>
          )}
          <button
            onClick={handleGoLive}
            className="px-3 py-1 text-[10px] rounded bg-[var(--accent)] text-white hover:opacity-90 font-medium"
          >
            Go Live
          </button>
        </div>
      )}
    </div>
  );
}

function BookGrid({
  otBooks,
  ntBooks,
  onSelect,
}: {
  otBooks: BibleBook[];
  ntBooks: BibleBook[];
  onSelect: (b: BibleBook) => void;
}) {
  return (
    <div className="p-2 space-y-3">
      <div>
        <h4 className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider px-1 mb-1.5">
          Old Testament
        </h4>
        <div className="grid grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-1">
          {otBooks.map((book) => (
            <button
              key={book.id}
              onClick={() => onSelect(book)}
              className="px-2 py-1.5 text-[10px] text-left rounded border border-[var(--border)]/30 hover:border-[var(--accent)]/50 hover:bg-[var(--bg-tertiary)]/30 transition-colors truncate"
            >
              {book.name}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h4 className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider px-1 mb-1.5">
          New Testament
        </h4>
        <div className="grid grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-1">
          {ntBooks.map((book) => (
            <button
              key={book.id}
              onClick={() => onSelect(book)}
              className="px-2 py-1.5 text-[10px] text-left rounded border border-[var(--border)]/30 hover:border-[var(--accent)]/50 hover:bg-[var(--bg-tertiary)]/30 transition-colors truncate"
            >
              {book.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChapterGrid({
  book,
  onSelect,
}: {
  book: BibleBook;
  onSelect: (chapter: number) => void;
}) {
  const chapters = Array.from({ length: book.chapterCount }, (_, i) => i + 1);

  return (
    <div className="p-3">
      <div className="grid grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-1.5">
        {chapters.map((ch) => (
          <button
            key={ch}
            onClick={() => onSelect(ch)}
            className="aspect-square flex items-center justify-center text-xs rounded border border-[var(--border)]/30 hover:border-[var(--accent)]/50 hover:bg-[var(--bg-tertiary)]/30 transition-colors font-mono"
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  );
}

function VerseList({
  verses,
  selected,
  onToggle,
  onDoubleClick,
}: {
  verses: BibleVerse[];
  selected: Set<number>;
  onToggle: (verse: number) => void;
  onDoubleClick: (verse: BibleVerse) => void;
}) {
  if (verses.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-[var(--text-secondary)]">
        <div className="text-center px-6">
          <p className="text-xs">No verses loaded for this chapter.</p>
          <p className="text-[10px] text-[var(--text-secondary)]/60 mt-1">
            Import Bible data for this version to see verses.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 space-y-0.5">
      {verses.map((v) => (
        <div
          key={v.id}
          className={`flex gap-2 px-2 py-1.5 rounded cursor-pointer transition-colors ${
            selected.has(v.verse)
              ? 'bg-[var(--accent)]/20 border border-[var(--accent)]/40'
              : 'hover:bg-[var(--bg-tertiary)]/30 border border-transparent'
          }`}
          onClick={() => onToggle(v.verse)}
          onDoubleClick={() => onDoubleClick(v)}
        >
          <span className="text-[10px] text-[var(--accent)] font-bold w-5 shrink-0 text-right pt-0.5">
            {v.verse}
          </span>
          <span className="text-xs leading-relaxed">{v.text}</span>
        </div>
      ))}
    </div>
  );
}

function SearchResults({
  results,
  onGoLive,
}: {
  results: BibleVerse[];
  onGoLive: (verse: BibleVerse) => void;
}) {
  if (results.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-[var(--text-secondary)]">
        <p className="text-xs">No results found. Try a different search term.</p>
      </div>
    );
  }

  return (
    <div className="p-2 space-y-0.5">
      {results.map((v) => {
        const book = getBookById(v.book);
        return (
          <div
            key={v.id}
            className="flex gap-2 px-2 py-1.5 rounded cursor-pointer hover:bg-[var(--bg-tertiary)]/30 transition-colors"
            onDoubleClick={() => onGoLive(v)}
          >
            <span className="text-[10px] text-[var(--accent)] font-medium shrink-0 w-24 text-right pt-0.5">
              {book?.name} {v.chapter}:{v.verse}
            </span>
            <span className="text-xs leading-relaxed">{v.text}</span>
          </div>
        );
      })}
    </div>
  );
}
