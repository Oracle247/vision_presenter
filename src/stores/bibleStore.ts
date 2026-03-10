import { create } from 'zustand';
import type { BibleVersion, BibleVerse } from '../types/bible';
import * as bibleRepo from '../db/bibleRepository';

export interface BibleState {
  versions: BibleVersion[];
  activeVersionId: string | null;
  verses: BibleVerse[];
  searchResults: BibleVerse[];
  selectedBook: number | null;
  selectedChapter: number | null;

  loadVersions: () => Promise<void>;
  setActiveVersion: (id: string) => void;
  addVersion: (name: string, abbreviation: string, language?: string) => Promise<BibleVersion>;
  deleteVersion: (id: string) => Promise<void>;
  loadChapter: (book: number, chapter: number) => Promise<void>;
  searchVerses: (query: string) => Promise<void>;
  importVerses: (
    versionId: string,
    verses: { book: number; chapter: number; verse: number; text: string }[]
  ) => Promise<void>;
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
    const verses = await bibleRepo.getVerses(activeVersionId, book, chapter);
    set({ verses, selectedBook: book, selectedChapter: chapter });
  },

  searchVerses: async (query) => {
    const { activeVersionId } = get();
    if (!activeVersionId || !query.trim()) {
      set({ searchResults: [] });
      return;
    }
    const results = await bibleRepo.searchVerses(activeVersionId, query);
    set({ searchResults: results });
  },

  importVerses: async (versionId, verses) => {
    await bibleRepo.insertVerses(versionId, verses);
  },

  setSelectedBook: (book) => set({ selectedBook: book, selectedChapter: null, verses: [] }),
  setSelectedChapter: (chapter) => set({ selectedChapter: chapter }),
  clearSearch: () => set({ searchResults: [] }),
}));
