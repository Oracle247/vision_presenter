import { useCallback, useState } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';
import { invoke } from '@tauri-apps/api/core';
import { open } from '@tauri-apps/plugin-dialog';
import type { MediaType } from '../../types';

export function MediaTab() {
  const media = useLibraryStore((s) => s.media);
  const addMediaAsset = useLibraryStore((s) => s.addMediaAsset);
  const deleteMediaAsset = useLibraryStore((s) => s.deleteMediaAsset);
  const [filter, setFilter] = useState<'all' | MediaType>('all');

  const handleImport = useCallback(
    async (mediaType: MediaType) => {
      try {
        const filters =
          mediaType === 'image'
            ? [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'] }]
            : mediaType === 'video'
              ? [{ name: 'Videos', extensions: ['mp4', 'webm', 'avi', 'mov', 'mkv'] }]
              : [{ name: 'Media', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'mp4', 'webm', 'avi', 'mov'] }];

        const selected = await open({
          multiple: true,
          filters,
          title: `Import ${mediaType === 'background' ? 'Background' : mediaType === 'image' ? 'Image' : 'Video'} Files`,
        });

        if (!selected) return;
        const paths = Array.isArray(selected) ? selected : [selected];

        for (const filePath of paths) {
          try {
            const importedPath = await invoke<string>('import_media_file', { sourcePath: filePath });
            const name = filePath.split(/[/\\]/).pop() || 'unknown';
            const ext = name.split('.').pop()?.toLowerCase() || '';
            const mimeType = ['mp4', 'webm', 'avi', 'mov', 'mkv'].includes(ext)
              ? `video/${ext}`
              : `image/${ext === 'jpg' ? 'jpeg' : ext}`;
            await addMediaAsset(name, importedPath, mediaType, mimeType);
          } catch (err) {
            console.error('[MediaTab] Import failed:', filePath, err);
          }
        }
      } catch (err) {
        console.error('[MediaTab] Dialog error:', err);
      }
    },
    [addMediaAsset]
  );

  const filtered = filter === 'all' ? media : media.filter((m) => m.mediaType === filter);

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="px-3 py-2 border-b border-[var(--border)] flex items-center gap-2">
        {/* Filter tabs */}
        <div className="flex gap-1">
          {(['all', 'image', 'video', 'background'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-2 py-1 text-[10px] font-medium rounded transition-colors capitalize ${
                filter === t
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        {/* Import buttons */}
        <button
          onClick={() => handleImport('image')}
          className="px-2 py-1 text-[10px] rounded bg-[var(--bg-tertiary)] hover:bg-[var(--accent)] transition-colors font-medium"
        >
          + Image
        </button>
        <button
          onClick={() => handleImport('video')}
          className="px-2 py-1 text-[10px] rounded bg-[var(--bg-tertiary)] hover:bg-[var(--accent)] transition-colors font-medium"
        >
          + Video
        </button>
        <button
          onClick={() => handleImport('background')}
          className="px-2 py-1 text-[10px] rounded bg-[var(--bg-tertiary)] hover:bg-[var(--accent)] transition-colors font-medium"
        >
          + Background
        </button>
      </div>

      {/* Media grid */}
      <div className="flex-1 overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center h-full text-[var(--text-secondary)]">
            <p className="text-xs">
              {media.length === 0 ? 'No media imported yet. Use the buttons above to import.' : 'No items match the current filter.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
            {filtered.map((asset) => (
              <div
                key={asset.id}
                className="relative aspect-video bg-[var(--bg-primary)] rounded-lg border border-[var(--border)] flex items-center justify-center group hover:border-[var(--accent)]/50 transition-colors cursor-pointer"
              >
                <div className="text-center px-2">
                  <span className="text-[10px] text-[var(--text-secondary)] truncate block">{asset.name}</span>
                  <span className="text-[9px] text-[var(--text-secondary)]/50 capitalize">{asset.mediaType}</span>
                </div>
                <button
                  onClick={() => deleteMediaAsset(asset.id)}
                  className="absolute top-1 right-1 w-5 h-5 flex items-center justify-center text-[10px] bg-black/70 text-red-400 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 hover:text-white"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
