import { useState, useCallback } from 'react';
import { convertFileSrc } from '@tauri-apps/api/core';
import { useThemeStore } from '../../stores/themeStore';
import { useLibraryStore } from '../../stores/libraryStore';
import type { Theme, ThemeCategory } from '../../types';

interface ThemeTabProps {
  onOpenThemeEditor: (opts?: { theme?: Theme; category?: ThemeCategory; backgroundAssetId?: string }) => void;
}

export function ThemeTab({ onOpenThemeEditor }: ThemeTabProps) {
  const { themes, activeScriptureThemeId, activeSongThemeId, setActiveTheme, deleteTheme } =
    useThemeStore();
  const media = useLibraryStore((s) => s.media);
  const backgrounds = media.filter((m) => m.mediaType === 'image');

  const [filter, setFilter] = useState<'all' | ThemeCategory>('all');

  const filtered = filter === 'all' ? themes : themes.filter((t) => t.category === filter);

  const handleSetActive = useCallback(
    (theme: Theme) => {
      if (theme.category === 'scripture') {
        setActiveTheme('scripture', activeScriptureThemeId === theme.id ? null : theme.id);
      } else if (theme.category === 'song') {
        setActiveTheme('song', activeSongThemeId === theme.id ? null : theme.id);
      } else {
        // General themes: set as both scripture and song active
        const isActive = activeScriptureThemeId === theme.id && activeSongThemeId === theme.id;
        setActiveTheme('scripture', isActive ? null : theme.id);
        setActiveTheme('song', isActive ? null : theme.id);
      }
    },
    [activeScriptureThemeId, activeSongThemeId, setActiveTheme]
  );

  return (
    <div className="flex h-full">
      {/* Left controls */}
      <div className="w-48 shrink-0 flex flex-col border-r border-[var(--border)] bg-[var(--bg-secondary)]/50">
        <div className="px-3 py-2 border-b border-[var(--border)]">
          <label className="text-[9px] text-[var(--text-secondary)] uppercase tracking-wider block mb-1">Category</label>
          <div className="flex flex-col gap-0.5">
            {(['all', 'scripture', 'song', 'general'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-2 py-1.5 text-[10px] font-medium rounded text-left transition-colors capitalize ${
                  filter === t
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                }`}
              >
                {t} {t !== 'all' ? `(${themes.filter((th) => th.category === t).length})` : `(${themes.length})`}
              </button>
            ))}
          </div>
        </div>
        <div className="px-3 py-2 mt-auto border-t border-[var(--border)]">
          <button
            onClick={() => onOpenThemeEditor()}
            className="w-full px-2 py-1.5 text-[10px] rounded bg-[var(--bg-tertiary)] hover:bg-[var(--accent)] hover:text-white transition-colors font-medium"
          >
            + New Theme
          </button>
        </div>
      </div>

      {/* Right: theme grid */}
      <div className="flex-1 min-w-0 overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center h-full text-[var(--text-secondary)]">
            <p className="text-xs">No themes yet. Click "+ New Theme" to create one.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
            {filtered.map((theme) => {
              const isActive =
                (theme.category === 'scripture' && activeScriptureThemeId === theme.id) ||
                (theme.category === 'song' && activeSongThemeId === theme.id) ||
                (theme.category === 'general' && activeScriptureThemeId === theme.id && activeSongThemeId === theme.id);
              const bgAsset = theme.backgroundAssetId
                ? backgrounds.find((b) => b.id === theme.backgroundAssetId)
                : null;

              return (
                <div
                  key={theme.id}
                  className={`relative aspect-video rounded-lg overflow-hidden border-2 cursor-pointer group transition-all ${
                    isActive
                      ? 'border-[var(--accent)] shadow-lg shadow-[var(--accent)]/25'
                      : 'border-[var(--border)] hover:border-[var(--accent)]/50'
                  }`}
                  onClick={() => handleSetActive(theme)}
                  onDoubleClick={() => onOpenThemeEditor({ theme })}
                >
                  {/* Background preview */}
                  {bgAsset ? (
                    <img
                      src={convertFileSrc(bgAsset.filePath)}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="absolute inset-0"
                      style={{ backgroundColor: theme.backgroundColor }}
                    />
                  )}

                  {/* Text preview */}
                  <div className="absolute inset-0 flex items-center justify-center p-2">
                    <span
                      className="text-center leading-tight"
                      style={{
                        fontFamily: theme.fontFamily,
                        fontSize: Math.min(theme.fontSize * 0.2, 14),
                        color: theme.fontColor,
                        textShadow: theme.dropShadow
                          ? `1px 1px ${theme.shadowBlur * 0.3}px ${theme.shadowColor}`
                          : 'none',
                      }}
                    >
                      Sample Text
                    </span>
                  </div>

                  {/* Label overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-1">
                    <span className="text-[10px] text-white truncate block">{theme.name}</span>
                    <span className="text-[9px] text-white/50 capitalize">{theme.category}</span>
                  </div>

                  {/* Active badge */}
                  {isActive && (
                    <div className="absolute top-1 left-1">
                      <span className="text-[8px] px-1.5 py-0.5 rounded bg-[var(--accent)] text-white font-bold">
                        ACTIVE
                      </span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="absolute top-1 right-1 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); onOpenThemeEditor({ theme }); }}
                      className="w-5 h-5 flex items-center justify-center text-[10px] bg-black/70 text-white rounded hover:bg-[var(--accent)]"
                      title="Edit"
                    >
                      &#9998;
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteTheme(theme.id); }}
                      className="w-5 h-5 flex items-center justify-center text-[10px] bg-black/70 text-red-400 rounded hover:bg-red-600 hover:text-white"
                      title="Delete"
                    >
                      ×
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

