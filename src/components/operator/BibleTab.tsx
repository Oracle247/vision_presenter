import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { open } from '@tauri-apps/plugin-dialog';
import { useBibleStore } from '../../stores/bibleStore';
import { usePresentationStore } from '../../stores/presentationStore';
import { usePlaylistStore } from '../../stores/playlistStore';
import { BIBLE_BOOKS, getBookById } from '../../data/bibleStructure';
import { parseBibleXml } from '../../bible/parser/xmlBibleParser';
import { parseReferenceInput, getBookSuggestions } from '../../bible/reference/referenceParser';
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

type SearchMode = 'scripture' | 'word';
type BibleView = 'books' | 'chapters' | 'verses' | 'search';

export function BibleTab() {
  const {
    versions,
    activeVersionId,
    verses,
    searchResults,
    selectedBook,
    selectedChapter,
    importProgress,
    loadVersions,
    setActiveVersion,
    loadChapter,
    searchVerses,
    importBible,
    setSelectedBook,
    clearSearch,
  } = useBibleStore();

  const { setSlides, goLive } = usePresentationStore();
  const { addItem, activePlaylist } = usePlaylistStore();

  const [view, setView] = useState<BibleView>('books');
  const [searchMode, setSearchMode] = useState<SearchMode>('scripture');
  const [searchInput, setSearchInput] = useState('');
  const [selectedVerses, setSelectedVerses] = useState<Set<number>>(new Set());
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadVersions();
  }, [loadVersions]);

  const currentBook = selectedBook ? getBookById(selectedBook) : null;
  const otBooks = BIBLE_BOOKS.filter((b) => b.testament === 'OT');
  const ntBooks = BIBLE_BOOKS.filter((b) => b.testament === 'NT');

  // Scripture mode: reference parsing + suggestions
  const parsedRef = useMemo(() => {
    if (searchMode !== 'scripture') return null;
    return parseReferenceInput(searchInput);
  }, [searchMode, searchInput]);

  const suggestions = useMemo(() => {
    if (!parsedRef || parsedRef.phase !== 'book' || !searchInput.trim()) return [];
    const parts = searchInput.trim().split(/\s+/);
    // For numbered books like "1 J", use full input
    if (parts.length >= 1 && /^\d$/.test(parts[0]) && parts.length < 3) {
      return getBookSuggestions(searchInput.trim());
    }
    return getBookSuggestions(parts[0]);
  }, [parsedRef, searchInput]);

  // Scripture mode: show parsed state as hint
  const scriptureHint = useMemo(() => {
    if (!parsedRef) return '';
    if (parsedRef.book && parsedRef.chapter && parsedRef.verse) {
      return `${parsedRef.book.name} ${parsedRef.chapter}:${parsedRef.verse}`;
    }
    if (parsedRef.book && parsedRef.chapter) {
      return `${parsedRef.book.name} ${parsedRef.chapter}: ...`;
    }
    if (parsedRef.book && parsedRef.phase === 'chapter') {
      return `${parsedRef.book.name} — enter chapter`;
    }
    if (parsedRef.book) {
      return parsedRef.book.name;
    }
    return '';
  }, [parsedRef]);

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

  const toggleVerseSelection = (verseNum: number) => {
    setSelectedVerses((prev) => {
      const next = new Set(prev);
      if (next.has(verseNum)) next.delete(verseNum);
      else next.add(verseNum);
      return next;
    });
  };

  // Unified input change handler
  const handleInputChange = useCallback(
    (value: string) => {
      setSearchInput(value);
      if (searchMode === 'scripture') {
        setShowSuggestions(true);
      } else {
        // Word search: live search as you type
        if (value.trim().length >= 3) {
          searchVerses(value);
          setView('search');
        } else if (value.trim().length === 0) {
          clearSearch();
          if (view === 'search') setView('books');
        }
      }
    },
    [searchMode, searchVerses, clearSearch, view]
  );

  // Scripture mode: keyboard navigation
  const handleScriptureKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (searchMode !== 'scripture') return;

      const ref = parseReferenceInput(searchInput);

      if (e.key === ' ') {
        // Space: auto-complete book if in book phase
        if (ref.phase === 'book' && ref.book && !searchInput.endsWith(' ')) {
          e.preventDefault();
          setSearchInput(ref.book.name + ' ');
          setShowSuggestions(false);
          return;
        }
        // Space after chapter: add colon for verse entry
        if (ref.phase === 'chapter' && ref.chapter !== null) {
          e.preventDefault();
          setSearchInput(`${ref.book!.name} ${ref.chapter}:`);
          setShowSuggestions(false);
          return;
        }
      }

      if (e.key === 'Enter') {
        if (ref.book && ref.chapter) {
          setSelectedBook(ref.book.id);
          loadChapter(ref.book.id, ref.chapter).then(() => {
            if (ref.verse) {
              // Auto go-live with the verse
              const loadedVerses = useBibleStore.getState().verses;
              const target = loadedVerses.find((v) => v.verse === ref.verse);
              if (target) {
                const bookName = ref.book!.name;
                const versionAbbr = versions.find((v) => v.id === activeVersionId)?.abbreviation ?? '';
                const refLabel = `${bookName} ${ref.chapter}:${ref.verse} (${versionAbbr})`;
                const slides = [{
                  id: `bible-${target.book}-${target.chapter}-${target.verse}`,
                  index: 0,
                  text: `${target.verse} ${target.text}`,
                  sectionTag: 'scripture',
                  sectionLabel: refLabel,
                  playlistItemId: 'bible-live',
                }];
                const scene: ResolvedScene = {
                  background: { type: 'solid', color: '#000000' },
                  media: null,
                  lyrics: { ...defaultLyricsConfig, text: slides[0].text, reference: refLabel },
                  overlay: null,
                };
                setSlides(slides);
                goLive(0, scene);
              }
              setSelectedVerses(new Set([ref.verse]));
            }
          });
          setView('verses');
          setSelectedVerses(new Set());
          setShowSuggestions(false);
        } else if (ref.book) {
          setSelectedBook(ref.book.id);
          setView('chapters');
          setShowSuggestions(false);
        }
        return;
      }

      if (e.key === 'Tab' && suggestions.length > 0) {
        e.preventDefault();
        setSearchInput(suggestions[0].name + ' ');
        setShowSuggestions(false);
      }

      if (e.key === 'Escape') {
        setShowSuggestions(false);
      }
    },
    [searchMode, searchInput, suggestions, setSelectedBook, loadChapter, versions, activeVersionId, setSlides, goLive]
  );

  // Word search mode: enter to search
  const handleWordKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (searchMode !== 'word') return;
      if (e.key === 'Enter' && searchInput.trim().length >= 2) {
        searchVerses(searchInput);
        setView('search');
      }
    },
    [searchMode, searchInput, searchVerses]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (searchMode === 'scripture') handleScriptureKeyDown(e);
      else handleWordKeyDown(e);
    },
    [searchMode, handleScriptureKeyDown, handleWordKeyDown]
  );

  const handleSuggestionClick = useCallback(
    (book: BibleBook) => {
      setSearchInput(book.name + ' ');
      setShowSuggestions(false);
      inputRef.current?.focus();
    },
    []
  );

  const handleModeSwitch = useCallback(
    (mode: SearchMode) => {
      setSearchMode(mode);
      setSearchInput('');
      setShowSuggestions(false);
      if (mode === 'word') clearSearch();
      inputRef.current?.focus();
    },
    [clearSearch]
  );

  // Import Bible XML
  const handleImport = useCallback(async () => {
    const selected = await open({
      multiple: true,
      filters: [{ name: 'Bible XML', extensions: ['xml'] }],
    });
    if (!selected) return;

    const files = Array.isArray(selected) ? selected : [selected];
    for (const filePath of files) {
      try {
        const xmlContent = await invoke<string>('read_text_file', { path: filePath });
        const fileName = filePath.split(/[/\\]/).pop() || 'bible.xml';
        const parsed = parseBibleXml(xmlContent, fileName);
        const abbr = parsed.versionName
          .split(/\s+/)
          .map((w) => w[0])
          .join('')
          .toUpperCase()
          .slice(0, 5);
        await importBible(fileName, parsed.versionName, abbr, parsed.verses);
      } catch (e) {
        console.error('Bible import error:', e);
        useBibleStore.getState().setImportProgress({
          fileName: filePath.split(/[/\\]/).pop() || '',
          versionName: '',
          totalVerses: 0,
          importedVerses: 0,
          status: 'error',
          error: e instanceof Error ? e.message : String(e),
        });
      }
    }
  }, [importBible]);

  const handleGoLive = useCallback(() => {
    const selected = Array.from(selectedVerses).sort((a, b) => a - b);
    if (selected.length === 0) return;

    const selectedVersesText = verses.filter((v) => selected.includes(v.verse));
    if (selectedVersesText.length === 0) return;

    const bookName = currentBook?.name ?? '';
    const versionAbbr = versions.find((v) => v.id === activeVersionId)?.abbreviation ?? '';
    const refLabel = `${bookName} ${selectedChapter}:${selected[0]}${selected.length > 1 ? `-${selected[selected.length - 1]}` : ''} (${versionAbbr})`;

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
        lyrics: { ...defaultLyricsConfig, text: slides[0].text, reference: refLabel },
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
      lyrics: { ...defaultLyricsConfig, text: slides[0].text, reference: refLabel },
      overlay: null,
    };
    setSlides(slides);
    goLive(0, scene);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header row 1: version + mode tabs + import */}
      <div className="px-3 py-1.5 border-b border-[var(--border)] flex items-center gap-2">
        <select
          value={activeVersionId ?? ''}
          onChange={(e) => setActiveVersion(e.target.value)}
          className="px-2 py-1 text-xs bg-[var(--bg-primary)] border border-[var(--border)] rounded text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
        >
          {versions.length === 0 && <option value="">No versions</option>}
          {versions.map((v) => (
            <option key={v.id} value={v.id}>
              {v.abbreviation}
            </option>
          ))}
        </select>

        {/* Search mode toggle */}
        <div className="flex bg-[var(--bg-tertiary)] rounded overflow-hidden">
          <button
            onClick={() => handleModeSwitch('scripture')}
            className={`px-2.5 py-1 text-[10px] font-medium transition-colors ${
              searchMode === 'scripture'
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Scripture
          </button>
          <button
            onClick={() => handleModeSwitch('word')}
            className={`px-2.5 py-1 text-[10px] font-medium transition-colors ${
              searchMode === 'word'
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Word
          </button>
        </div>

        <div className="flex-1" />

        <button
          onClick={handleImport}
          className="px-2 py-1 text-[10px] rounded bg-[var(--bg-tertiary)] hover:bg-[var(--accent)] hover:text-white transition-colors font-medium shrink-0"
          title="Import Bible XML files"
        >
          Import
        </button>
      </div>

      {/* Header row 2: unified search input */}
      <div className="px-3 py-1.5 border-b border-[var(--border)] flex items-center gap-2">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={searchInput}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => searchMode === 'scripture' && setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            placeholder={
              searchMode === 'scripture'
                ? 'Genesis 1:1 or John 3:16'
                : 'Search words... (e.g. faith, love, "kingdom of God")'
            }
            className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border)] rounded text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:border-[var(--accent)]"
          />

          {/* Scripture mode: parsed reference hint */}
          {searchMode === 'scripture' && scriptureHint && searchInput.trim() && (
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-[var(--text-secondary)]/60 pointer-events-none">
              {scriptureHint}
            </span>
          )}

          {/* Autocomplete dropdown */}
          {searchMode === 'scripture' && showSuggestions && suggestions.length > 0 && parsedRef?.phase === 'book' && (
            <div className="absolute top-full left-0 right-0 mt-0.5 bg-[var(--bg-secondary)] border border-[var(--border)] rounded shadow-lg z-50 max-h-40 overflow-y-auto">
              {suggestions.map((book) => (
                <button
                  key={book.id}
                  className="w-full text-left px-2.5 py-1.5 text-xs hover:bg-[var(--accent)] hover:text-white transition-colors"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSuggestionClick(book)}
                >
                  {book.name}
                  <span className="ml-2 text-[var(--text-secondary)] text-[10px]">{book.abbreviation}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Import progress bar */}
      {importProgress && (
        <div className="px-3 py-1.5 border-b border-[var(--border)] bg-[var(--bg-secondary)]">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-[var(--text-secondary)]">
              {importProgress.status === 'parsing' && `Parsing ${importProgress.fileName}...`}
              {importProgress.status === 'importing' && `Importing ${importProgress.versionName}...`}
              {importProgress.status === 'indexing' && 'Building search index...'}
              {importProgress.status === 'done' && `Imported ${importProgress.versionName} successfully!`}
              {importProgress.status === 'error' && `Error: ${importProgress.error}`}
            </span>
            <span className="text-[10px] text-[var(--text-secondary)]">
              {importProgress.importedVerses.toLocaleString()} / {importProgress.totalVerses.toLocaleString()}
            </span>
          </div>
          <div className="h-1 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                importProgress.status === 'error' ? 'bg-red-500' :
                importProgress.status === 'done' ? 'bg-green-500' : 'bg-[var(--accent)]'
              }`}
              style={{
                width: importProgress.totalVerses > 0
                  ? `${(importProgress.importedVerses / importProgress.totalVerses) * 100}%`
                  : '0%',
              }}
            />
          </div>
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
              <p className="text-sm mb-2">No Bible versions imported</p>
              <p className="text-xs text-[var(--text-secondary)]/60 mb-3">
                Import Bible XML files to get started.
              </p>
              <button
                onClick={handleImport}
                className="px-4 py-2 text-xs rounded bg-[var(--accent)] text-white hover:opacity-90 font-medium"
              >
                Import Bible XML
              </button>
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

      {/* Action bar */}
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
