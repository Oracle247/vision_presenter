import { create } from 'zustand';
import type { Playlist, PlaylistItem } from '../types';
import * as playlistRepo from '../db/playlistRepository';

export interface PlaylistState {
  activePlaylist: Playlist | null;
  items: PlaylistItem[];
  playlists: Playlist[];

  // Actions
  loadPlaylists: () => Promise<void>;
  createPlaylist: (name: string, serviceDate?: string) => Promise<Playlist>;
  setActivePlaylist: (playlist: Playlist) => Promise<void>;
  addItem: (
    itemType: PlaylistItem['itemType'],
    title: string,
    options?: {
      songId?: string;
      arrangementId?: string;
      mediaId?: string;
      contentJson?: string;
      sceneId?: string;
      backgroundId?: string;
    }
  ) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  reorderItems: (orderedIds: string[]) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
}

export const usePlaylistStore = create<PlaylistState>()((set, get) => ({
  activePlaylist: null,
  items: [],
  playlists: [],

  loadPlaylists: async () => {
    const playlists = await playlistRepo.getAllPlaylists();
    set({ playlists });
  },

  createPlaylist: async (name, serviceDate) => {
    const playlist = await playlistRepo.createPlaylist(name, serviceDate);
    set((state) => ({ playlists: [playlist, ...state.playlists] }));
    return playlist;
  },

  setActivePlaylist: async (playlist) => {
    const items = await playlistRepo.getPlaylistItems(playlist.id);
    set({ activePlaylist: playlist, items });
  },

  addItem: async (itemType, title, options = {}) => {
    const { activePlaylist, items } = get();
    if (!activePlaylist) return;

    const sortOrder = items.length;
    const item = await playlistRepo.addPlaylistItem(
      activePlaylist.id,
      sortOrder,
      itemType,
      title,
      options
    );
    set((state) => ({ items: [...state.items, item] }));
  },

  removeItem: async (id) => {
    await playlistRepo.removePlaylistItem(id);
    set((state) => ({ items: state.items.filter((i) => i.id !== id) }));
  },

  reorderItems: async (orderedIds) => {
    const { activePlaylist, items } = get();
    if (!activePlaylist) return;

    // Optimistic update
    const reordered = orderedIds
      .map((id, index) => {
        const item = items.find((i) => i.id === id);
        return item ? { ...item, sortOrder: index } : null;
      })
      .filter((i): i is PlaylistItem => i !== null);

    set({ items: reordered });
    await playlistRepo.reorderPlaylistItems(activePlaylist.id, orderedIds);
  },

  deletePlaylist: async (id) => {
    await playlistRepo.deletePlaylist(id);
    const { activePlaylist } = get();
    set((state) => ({
      playlists: state.playlists.filter((p) => p.id !== id),
      ...(activePlaylist?.id === id
        ? { activePlaylist: null, items: [] }
        : {}),
    }));
  },
}));
