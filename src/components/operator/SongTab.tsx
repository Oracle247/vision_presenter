import { useState, useCallback } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlaylistStore } from '../../stores/playlistStore';
import { usePresentationStore } from '../../stores/presentationStore';
import { generateSlides } from '../../utils/lyricParser';
import type { ResolvedScene, LyricsConfig } from '../../types';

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

interface SongTabProps {
  onEditSong: (songId: string) => void;
}

export function SongTab({ onEditSong }: SongTabProps) {
  const songs = useLibraryStore((s) => s.songs);
  const searchSongs = useLibraryStore((s) => s.searchSongs);
  const addItem = usePlaylistStore((s) => s.addItem);
  const activePlaylist = usePlaylistStore((s) => s.activePlaylist);
  const { setSlides, goLive, setActivePlaylistItem } = usePresentationStore();
  const [search, setSearch] = useState('');

  const handleSearch = useCallback(
    (val: string) => {
      setSearch(val);
      searchSongs(val);
    },
    [searchSongs]
  );

  const handleAddToPlaylist = useCallback(
    async (songId: string) => {
      const song = songs.find((s) => s.id === songId);
      if (!song || !activePlaylist) return;
      await addItem('song', song.title, { songId: song.id });
    },
    [songs, addItem, activePlaylist]
  );

  const handleGoLive = useCallback(
    (songId: string) => {
      const song = songs.find((s) => s.id === songId);
      if (!song) return;
      const slides = generateSlides(song.rawLyrics, null, `quick-${song.id}`);
      if (slides.length > 0) {
        const scene: ResolvedScene = {
          background: { type: 'solid', color: '#000000' },
          media: null,
          lyrics: { ...defaultLyricsConfig, text: slides[0].text },
          overlay: null,
        };
        setSlides(slides);
        setActivePlaylistItem(null);
        goLive(0, scene);
      }
    },
    [songs, setSlides, goLive, setActivePlaylistItem]
  );

  return (
    <div className="flex flex-col h-full">
      {/* Search bar */}
      <div className="px-3 py-2 border-b border-[var(--border)] flex gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search songs..."
          className="flex-1 px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border)] rounded text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:border-[var(--accent)]"
        />
      </div>

      {/* Song list */}
      <div className="flex-1 overflow-y-auto">
        {songs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-[var(--text-secondary)]">
            <p className="text-xs">No songs yet. Click "New Song" to add one.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-1 p-2">
            {songs.map((song) => (
              <div
                key={song.id}
                className="group px-3 py-2 rounded-lg border border-[var(--border)]/30 hover:border-[var(--accent)]/50 hover:bg-[var(--bg-tertiary)]/30 cursor-pointer transition-colors"
                onDoubleClick={() => handleGoLive(song.id)}
              >
                <div className="flex items-start justify-between gap-1">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate">{song.title}</p>
                    {song.author && (
                      <p className="text-[10px] text-[var(--text-secondary)] truncate">{song.author}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    {activePlaylist && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleAddToPlaylist(song.id); }}
                        className="w-5 h-5 flex items-center justify-center text-[10px] rounded hover:bg-[var(--accent)]/20 text-[var(--text-secondary)] hover:text-[var(--accent)]"
                        title="Add to playlist"
                      >
                        +
                      </button>
                    )}
                    <button
                      onClick={(e) => { e.stopPropagation(); onEditSong(song.id); }}
                      className="w-5 h-5 flex items-center justify-center text-[10px] rounded hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-white"
                      title="Edit"
                    >
                      &#9998;
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
