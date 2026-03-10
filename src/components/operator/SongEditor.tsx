import { useState, useEffect } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';

interface SongEditorProps {
  onClose: () => void;
  editSongId?: string | null;
}

export function SongEditor({ onClose, editSongId }: SongEditorProps) {
  const addSong = useLibraryStore((s) => s.addSong);
  const songs = useLibraryStore((s) => s.songs);
  const updateSong = useLibraryStore((s) => s.updateSong);
  const deleteSong = useLibraryStore((s) => s.deleteSong);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [lyrics, setLyrics] = useState('');

  // Auto-load song if editSongId is provided
  useEffect(() => {
    if (editSongId) {
      handleEdit(editSongId);
    }
  }, [editSongId]);

  const handleSave = async () => {
    if (!title.trim() || !lyrics.trim()) return;

    if (editingId) {
      await updateSong(editingId, { title, author, rawLyrics: lyrics });
    } else {
      await addSong(title, lyrics, author);
    }

    resetForm();
  };

  const handleEdit = (songId: string) => {
    const song = songs.find((s) => s.id === songId);
    if (!song) return;
    setEditingId(song.id);
    setTitle(song.title);
    setAuthor(song.author);
    setLyrics(song.rawLyrics);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setAuthor('');
    setLyrics('');
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] w-[900px] max-h-[80vh] flex overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Song list */}
        <div className="w-52 border-r border-[var(--border)] flex flex-col bg-[var(--bg-primary)]/50">
          <div className="px-3 py-2.5 border-b border-[var(--border)] flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Songs</h3>
            <span className="text-[10px] text-[var(--text-secondary)]">{songs.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {songs.length === 0 && (
              <p className="text-[10px] text-[var(--text-secondary)] p-3 text-center">No songs yet</p>
            )}
            {songs.map((song) => (
              <div
                key={song.id}
                className={`flex items-center justify-between px-3 py-2 cursor-pointer border-b border-[var(--border)]/20 transition-colors ${
                  editingId === song.id ? 'bg-[var(--bg-tertiary)]' : 'hover:bg-[var(--bg-tertiary)]/50'
                }`}
                onClick={() => handleEdit(song.id)}
              >
                <div className="min-w-0 flex-1">
                  <span className="text-xs truncate block">{song.title}</span>
                  {song.author && (
                    <span className="text-[10px] text-[var(--text-secondary)] truncate block">{song.author}</span>
                  )}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSong(song.id);
                    if (editingId === song.id) resetForm();
                  }}
                  className="text-[10px] text-[var(--text-secondary)] hover:text-red-400 ml-2 shrink-0 w-5 h-5 flex items-center justify-center rounded hover:bg-red-600/20"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={resetForm}
            className="m-2 px-3 py-1.5 text-xs bg-[var(--accent)] text-white rounded-lg hover:opacity-90 font-medium"
          >
            + New Song
          </button>
        </div>

        {/* Editor */}
        <div className="flex-1 flex flex-col p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold">
              {editingId ? 'Edit Song' : 'New Song'}
            </h3>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-white hover:bg-[var(--bg-tertiary)] transition-colors text-lg"
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-[10px] text-[var(--text-secondary)] mb-1 block uppercase tracking-wider font-medium">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Song title"
                className="w-full px-3 py-2 text-sm bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="text-[10px] text-[var(--text-secondary)] mb-1 block uppercase tracking-wider font-medium">Author</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author / Artist"
                className="w-full px-3 py-2 text-sm bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="flex-1 flex flex-col min-h-0">
            <label className="text-[10px] text-[var(--text-secondary)] mb-1 block uppercase tracking-wider font-medium">
              Lyrics (use [Verse 1], [Chorus], [Bridge] etc.)
            </label>
            <textarea
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
              placeholder={`[Verse 1]\nAmazing grace how sweet the sound\nThat saved a wretch like me\n\n[Chorus]\nI once was lost but now am found\nWas blind but now I see`}
              className="flex-1 w-full px-3 py-2 text-sm bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg text-[var(--text-primary)] resize-none font-mono leading-relaxed focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs rounded-lg bg-[var(--bg-primary)] border border-[var(--border)] hover:bg-[var(--bg-tertiary)] font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!title.trim() || !lyrics.trim()}
              className="px-4 py-2 text-xs rounded-lg bg-[var(--accent)] text-white hover:opacity-90 disabled:opacity-40 font-medium transition-colors"
            >
              {editingId ? 'Update Song' : 'Save Song'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
