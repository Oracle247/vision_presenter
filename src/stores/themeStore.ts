import { create } from 'zustand';
import { convertFileSrc } from '@tauri-apps/api/core';
import type { Theme, ThemeCategory, ResolvedScene, LyricsConfig, BackgroundConfig } from '../types';
import * as themeRepo from '../db/themeRepository';
import * as mediaRepo from '../db/mediaRepository';

export interface ThemeState {
  themes: Theme[];
  activeScriptureThemeId: string | null;
  activeSongThemeId: string | null;

  loadThemes: () => Promise<void>;
  createTheme: (theme: Omit<Theme, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Theme>;
  updateTheme: (id: string, updates: Partial<Omit<Theme, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<void>;
  deleteTheme: (id: string) => Promise<void>;
  setActiveTheme: (category: ThemeCategory, themeId: string | null) => void;
  resolveThemeScene: (themeId: string | null, text: string, reference?: string) => Promise<ResolvedScene>;
}

function themesToLyricsConfig(theme: Theme, text: string, reference?: string): LyricsConfig {
  return {
    text,
    fontFamily: theme.fontFamily,
    fontSize: theme.fontSize,
    color: theme.fontColor,
    align: theme.textAlign,
    lineHeight: theme.lineHeight,
    dropShadow: theme.dropShadow,
    shadowColor: theme.shadowColor,
    shadowBlur: theme.shadowBlur,
    verticalAlign: theme.verticalAlign,
    padding: theme.padding,
    ...(reference ? { reference } : {}),
  };
}

async function resolveBackground(theme: Theme): Promise<BackgroundConfig> {
  if (theme.backgroundType === 'solid' || !theme.backgroundAssetId) {
    return { type: 'solid', color: theme.backgroundColor };
  }

  const asset = await mediaRepo.getMediaById(theme.backgroundAssetId);
  if (!asset) {
    return { type: 'solid', color: theme.backgroundColor };
  }

  const src = convertFileSrc(asset.filePath);
  return {
    type: theme.backgroundType as 'image' | 'video',
    assetId: asset.id,
    src,
    color: theme.backgroundColor,
  };
}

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

export const useThemeStore = create<ThemeState>()((set, get) => ({
  themes: [],
  activeScriptureThemeId: null,
  activeSongThemeId: null,

  loadThemes: async () => {
    const themes = await themeRepo.getAllThemes();
    set({ themes });

    // Auto-select defaults if none selected
    const state = get();
    if (!state.activeScriptureThemeId) {
      const scriptureTheme = themes.find((t) => t.category === 'scripture');
      if (scriptureTheme) set({ activeScriptureThemeId: scriptureTheme.id });
    }
    if (!state.activeSongThemeId) {
      const songTheme = themes.find((t) => t.category === 'song');
      if (songTheme) set({ activeSongThemeId: songTheme.id });
    }
  },

  createTheme: async (theme) => {
    const created = await themeRepo.createTheme(theme);
    set((s) => ({ themes: [...s.themes, created] }));
    return created;
  },

  updateTheme: async (id, updates) => {
    await themeRepo.updateTheme(id, updates);
    set((s) => ({
      themes: s.themes.map((t) =>
        t.id === id ? { ...t, ...updates, updatedAt: Date.now() } : t
      ),
    }));
  },

  deleteTheme: async (id) => {
    await themeRepo.deleteTheme(id);
    set((s) => ({
      themes: s.themes.filter((t) => t.id !== id),
      activeScriptureThemeId: s.activeScriptureThemeId === id ? null : s.activeScriptureThemeId,
      activeSongThemeId: s.activeSongThemeId === id ? null : s.activeSongThemeId,
    }));
  },

  setActiveTheme: (category, themeId) => {
    if (category === 'scripture') set({ activeScriptureThemeId: themeId });
    else if (category === 'song') set({ activeSongThemeId: themeId });
  },

  resolveThemeScene: async (themeId, text, reference) => {
    if (!themeId) {
      return {
        background: { type: 'solid', color: '#000000' },
        media: null,
        lyrics: { ...defaultLyricsConfig, text, ...(reference ? { reference } : {}) },
        overlay: null,
      };
    }

    const theme = get().themes.find((t) => t.id === themeId);
    if (!theme) {
      return {
        background: { type: 'solid', color: '#000000' },
        media: null,
        lyrics: { ...defaultLyricsConfig, text, ...(reference ? { reference } : {}) },
        overlay: null,
      };
    }

    const background = await resolveBackground(theme);
    return {
      background,
      media: null,
      lyrics: themesToLyricsConfig(theme, text, reference),
      overlay: null,
    };
  },
}));
