import { useState, useCallback } from 'react';
import { usePlaylistStore } from '../../stores/playlistStore';
import { usePresentationStore } from '../../stores/presentationStore';
import { useLibraryStore } from '../../stores/libraryStore';
import { generateSlides } from '../../utils/lyricParser';
import { ContextMenu } from '../shared/ContextMenu';
import type { ContextMenuItem } from '../shared/ContextMenu';
import type { PlaylistItem, ResolvedScene, LyricsConfig } from '../../types';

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

interface ServicePlaylistProps {
  onEditSong?: (songId: string) => void;
}

export function ServicePlaylist({ onEditSong }: ServicePlaylistProps) {
  const { activePlaylist, items, playlists, createPlaylist, setActivePlaylist, addItem, removeItem } =
    usePlaylistStore();
  const songs = useLibraryStore((s) => s.songs);
  const { setSlides, goLive, activePlaylistItemId, setActivePlaylistItem } = usePresentationStore();
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [showAddSong, setShowAddSong] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; items: ContextMenuItem[] } | null>(null);

  const handleCreatePlaylist = useCallback(async () => {
    if (!newPlaylistName.trim()) return;
    const playlist = await createPlaylist(newPlaylistName.trim());
    await setActivePlaylist(playlist);
    setNewPlaylistName('');
  }, [newPlaylistName, createPlaylist, setActivePlaylist]);

  const handleAddSongToPlaylist = useCallback(
    async (songId: string) => {
      const song = songs.find((s) => s.id === songId);
      if (!song) return;
      await addItem('song', song.title, { songId: song.id });
      setShowAddSong(false);
    },
    [songs, addItem]
  );

  const getSlidesForItem = useCallback(
    (item: PlaylistItem) => {
      if (item.itemType === 'song' && item.songId) {
        const song = songs.find((s) => s.id === item.songId);
        if (song) return generateSlides(song.rawLyrics, null, item.id);
      }
      if (item.itemType === 'scripture' && item.contentJson) {
        try {
          const content = JSON.parse(item.contentJson);
          const lines = (content.text as string).split('\n');
          return lines.map((line: string, i: number) => ({
            id: `${item.id}-${i}`,
            index: i,
            text: line,
            sectionTag: 'scripture',
            sectionLabel: `${content.book} ${content.chapter}:${content.verseStart}${content.verseEnd !== content.verseStart ? `-${content.verseEnd}` : ''} (${content.translation})`,
            playlistItemId: item.id,
          }));
        } catch { /* ignore parse errors */ }
      }
      return [];
    },
    [songs]
  );

  const handleSelectItem = useCallback(
    (item: PlaylistItem) => {
      setActivePlaylistItem(item.id);
      const slides = getSlidesForItem(item);
      if (slides.length > 0) setSlides(slides);
    },
    [getSlidesForItem, setSlides, setActivePlaylistItem]
  );

  const handleGoLive = useCallback(
    (item: PlaylistItem) => {
      handleSelectItem(item);
      const slides = getSlidesForItem(item);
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
    },
    [handleSelectItem, getSlidesForItem, setSlides, goLive]
  );

  const handleItemContextMenu = (e: React.MouseEvent, item: PlaylistItem) => {
    e.preventDefault();
    const menuItems: ContextMenuItem[] = [
      { label: 'Go Live', onClick: () => handleGoLive(item) },
      { label: 'Select', onClick: () => handleSelectItem(item) },
    ];
    if (item.itemType === 'song' && item.songId && onEditSong) {
      menuItems.push({ label: 'separator', onClick: () => {}, separator: true });
      menuItems.push({ label: 'Edit Song', onClick: () => onEditSong(item.songId!) });
    }
    menuItems.push({ label: 'separator', onClick: () => {}, separator: true });
    menuItems.push({ label: 'Remove from playlist', onClick: () => removeItem(item.id), danger: true });
    setContextMenu({ x: e.clientX, y: e.clientY, items: menuItems });
  };

  return (
    <div className="flex flex-col h-full" onContextMenu={(e) => e.preventDefault()}>
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-[var(--border)]">
        <h2 className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-widest mb-2">
          Service
        </h2>

        {!activePlaylist ? (
          <div className="space-y-2">
            <div className="flex gap-1">
              <input
                type="text"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreatePlaylist()}
                placeholder="New service name..."
                className="flex-1 px-2 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border)] rounded text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                onClick={handleCreatePlaylist}
                className="px-2.5 py-1.5 text-xs bg-[var(--accent)] text-white rounded hover:opacity-90 font-medium"
              >
                +
              </button>
            </div>
            {/* Existing playlists */}
            {playlists.length > 0 && (
              <div className="space-y-0.5">
                {playlists.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setActivePlaylist(p)}
                    className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-[var(--bg-tertiary)] truncate transition-colors"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium truncate">{activePlaylist.name}</span>
            <button
              onClick={() => setShowAddSong(!showAddSong)}
              className="text-[10px] px-2 py-1 bg-[var(--bg-tertiary)] rounded hover:bg-[var(--accent)] transition-colors font-medium shrink-0"
            >
              + Add
            </button>
          </div>
        )}
      </div>

      {/* Add song dropdown */}
      {showAddSong && (
        <div className="border-b border-[var(--border)] bg-[var(--bg-secondary)] max-h-44 overflow-y-auto">
          <div className="p-2">
            {songs.length === 0 ? (
              <p className="text-[10px] text-[var(--text-secondary)] px-1 py-2">No songs yet. Add songs first via the Songs button.</p>
            ) : (
              <div className="space-y-0.5">
                {songs.map((song) => (
                  <button
                    key={song.id}
                    onClick={() => handleAddSongToPlaylist(song.id)}
                    className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-[var(--bg-tertiary)] truncate transition-colors"
                  >
                    {song.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Playlist items */}
      <div className="flex-1 overflow-y-auto">
        {items.length === 0 && activePlaylist && (
          <div className="p-4 text-center">
            <p className="text-[10px] text-[var(--text-secondary)]">No items yet. Click "+ Add" to add songs.</p>
          </div>
        )}
        {items.map((item, idx) => (
          <div
            key={item.id}
            className={`flex items-center gap-2 px-3 py-2 cursor-pointer border-b border-[var(--border)]/30 transition-colors ${
              activePlaylistItemId === item.id
                ? 'bg-[var(--bg-tertiary)]'
                : 'hover:bg-[var(--bg-secondary)]'
            }`}
            onClick={() => handleSelectItem(item)}
            onDoubleClick={() => handleGoLive(item)}
            onContextMenu={(e) => handleItemContextMenu(e, item)}
          >
            <span className="text-[10px] text-[var(--text-secondary)] w-4 text-right shrink-0 font-mono">
              {idx + 1}
            </span>
            <div className="flex-1 min-w-0">
              <span className="text-xs truncate block leading-tight">{item.title}</span>
              <span className="text-[10px] text-[var(--text-secondary)] capitalize leading-tight">{item.itemType}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Context menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenu.items}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
}
