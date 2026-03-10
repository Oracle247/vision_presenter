import { create } from 'zustand';
import type { Song, MediaAsset, MediaType } from '../types';
import * as songRepo from '../db/songRepository';
import * as mediaRepo from '../db/mediaRepository';

export interface LibraryState {
  songs: Song[];
  media: MediaAsset[];
  searchQuery: string;

  loadSongs: () => Promise<void>;
  loadMedia: () => Promise<void>;
  addSong: (title: string, rawLyrics: string, author?: string) => Promise<Song>;
  updateSong: (id: string, updates: Partial<Pick<Song, 'title' | 'author' | 'rawLyrics'>>) => Promise<void>;
  deleteSong: (id: string) => Promise<void>;
  addMediaAsset: (
    name: string,
    filePath: string,
    mediaType: MediaType,
    mimeType: string,
    width?: number,
    height?: number
  ) => Promise<MediaAsset>;
  deleteMediaAsset: (id: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
  searchSongs: (query: string) => Promise<void>;
}

export const useLibraryStore = create<LibraryState>()((set) => ({
  songs: [],
  media: [],
  searchQuery: '',

  loadSongs: async () => {
    const songs = await songRepo.getAllSongs();
    set({ songs });
  },

  loadMedia: async () => {
    const media = await mediaRepo.getAllMedia();
    set({ media });
  },

  addSong: async (title, rawLyrics, author) => {
    const song = await songRepo.createSong(title, rawLyrics, author);
    set((state) => ({ songs: [...state.songs, song].sort((a, b) => a.title.localeCompare(b.title)) }));
    return song;
  },

  updateSong: async (id, updates) => {
    await songRepo.updateSong(id, updates);
    set((state) => ({
      songs: state.songs.map((s) =>
        s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s
      ),
    }));
  },

  deleteSong: async (id) => {
    await songRepo.deleteSong(id);
    set((state) => ({ songs: state.songs.filter((s) => s.id !== id) }));
  },

  addMediaAsset: async (name, filePath, mediaType, mimeType, width, height) => {
    const asset = await mediaRepo.createMediaAsset(name, filePath, mediaType, mimeType, width, height);
    set((state) => ({ media: [asset, ...state.media] }));
    return asset;
  },

  deleteMediaAsset: async (id) => {
    await mediaRepo.deleteMediaAsset(id);
    set((state) => ({ media: state.media.filter((m) => m.id !== id) }));
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  searchSongs: async (query) => {
    if (!query.trim()) {
      const songs = await songRepo.getAllSongs();
      set({ songs, searchQuery: query });
    } else {
      const songs = await songRepo.searchSongs(query);
      set({ songs, searchQuery: query });
    }
  },
}));
