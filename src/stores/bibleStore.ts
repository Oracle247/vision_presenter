import { create } from 'zustand';
import type { BibleVersion, BibleVerse, BibleImportProgress } from '../types/bible';
import * as bibleRepo from '../db/bibleRepository';
import { getCachedChapter, setCachedChapter, invalidateVersion } from '../bible/cache/chapterCache';

export interface BibleState {
  versions: BibleVersion[];
  activeVersionId: string | null;
  verses: BibleVerse[];
  searchResults: BibleVerse[];
  selectedBook: number | null;
  selectedChapter: number | null;
  importProgress: BibleImportProgress | null;

  loadVersions: () => Promise<void>;
  setActiveVersion: (id: string) => void;
  addVersion: (name: string, abbreviation: string, language?: string) => Promise<BibleVersion>;
  deleteVersion: (id: string) => Promise<void>;
  loadChapter: (book: number, chapter: number) => Promise<void>;
  searchVerses: (query: string) => Promise<void>;
  importBible: (
    fileName: string,
    versionName: string,
    abbreviation: string,
    verses: { book: number; chapter: number; verse: number; text: string }[]
  ) => Promise<void>;
  setImportProgress: (progress: BibleImportProgress | null) => void;
  setSelectedBook: (book: number | null) => void;
  setSelectedChapter: (chapter: number | null) => void;
  clearSearch: () => void;
}

export const useBibleStore = create<BibleState>()((set, get) => ({
  versions: [],
  activeVersionId: null,
  verses: [],
  searchResults: [],
  selectedBook: null,
  selectedChapter: null,
  importProgress: null,

  loadVersions: async () => {
    const versions = await bibleRepo.getAllVersions();
    set({ versions });
    if (versions.length > 0 && !get().activeVersionId) {
      set({ activeVersionId: versions[0].id });
    }
  },

  setActiveVersion: (id) => set({ activeVersionId: id, verses: [], searchResults: [] }),

  addVersion: async (name, abbreviation, language) => {
    const version = await bibleRepo.createVersion(name, abbreviation, language);
    set((s) => ({ versions: [...s.versions, version] }));
    if (!get().activeVersionId) {
      set({ activeVersionId: version.id });
    }
    return version;
  },

  deleteVersion: async (id) => {
    await bibleRepo.deleteVersion(id);
    invalidateVersion(id);
    set((s) => {
      const versions = s.versions.filter((v) => v.id !== id);
      const activeVersionId =
        s.activeVersionId === id ? (versions[0]?.id ?? null) : s.activeVersionId;
      return { versions, activeVersionId };
    });
  },

  loadChapter: async (book, chapter) => {
    const { activeVersionId } = get();
    if (!activeVersionId) return;

    // Check cache first
    const cached = getCachedChapter(activeVersionId, book, chapter);
    if (cached) {
      set({ verses: cached, selectedBook: book, selectedChapter: chapter });
      return;
    }

    const verses = await bibleRepo.getVerses(activeVersionId, book, chapter);
    setCachedChapter(activeVersionId, book, chapter, verses);
    set({ verses, selectedBook: book, selectedChapter: chapter });
  },

  searchVerses: async (query) => {
    const { activeVersionId } = get();
    if (!activeVersionId || !query.trim()) {
      set({ searchResults: [] });
      return;
    }
    const results = await bibleRepo.searchVersesFts(activeVersionId, query);
    set({ searchResults: results });
  },

  importBible: async (fileName, versionName, abbreviation, verses) => {
    const progress: BibleImportProgress = {
      fileName,
      versionName,
      totalVerses: verses.length,
      importedVerses: 0,
      status: 'importing',
    };
    set({ importProgress: progress });

    try {
      // Create the version
      const version = await bibleRepo.createVersion(versionName, abbreviation);
      set((s) => ({ versions: [...s.versions, version] }));
      if (!get().activeVersionId) {
        set({ activeVersionId: version.id });
      }

      // Insert verses with progress
      await bibleRepo.insertVersesBatch(version.id, verses, (imported, total) => {
        set({
          importProgress: {
            ...progress,
            importedVerses: imported,
            status: imported >= total ? 'indexing' : 'importing',
          },
        });
      });

      // Build FTS index
      set({
        importProgress: { ...progress, importedVerses: verses.length, status: 'indexing' },
      });
      await bibleRepo.buildSearchIndex(version.id);

      set({
        importProgress: {
          ...progress,
          importedVerses: verses.length,
          status: 'done',
        },
      });

      // Auto-clear progress after 3 seconds
      setTimeout(() => {
        const current = get().importProgress;
        if (current?.status === 'done') {
          set({ importProgress: null });
        }
      }, 3000);
    } catch (e) {
      set({
        importProgress: {
          ...progress,
          status: 'error',
          error: e instanceof Error ? e.message : String(e),
        },
      });
    }
  },

  setImportProgress: (importProgress) => set({ importProgress }),
  setSelectedBook: (book) => set({ selectedBook: book, selectedChapter: null, verses: [] }),
  setSelectedChapter: (chapter) => set({ selectedChapter: chapter }),
  clearSearch: () => set({ searchResults: [] }),
}));
