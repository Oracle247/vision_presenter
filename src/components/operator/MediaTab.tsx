import { useCallback, useState } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePresentationStore } from '../../stores/presentationStore';
import { invoke, convertFileSrc } from '@tauri-apps/api/core';
import { open } from '@tauri-apps/plugin-dialog';
import type { MediaAsset, MediaType, ResolvedScene } from '../../types';

interface MediaTabProps {
  onCreateTheme?: (assetId: string) => void;
}

export function MediaTab({ onCreateTheme }: MediaTabProps) {
  const media = useLibraryStore((s) => s.media);
  const addMediaAsset = useLibraryStore((s) => s.addMediaAsset);
  const deleteMediaAsset = useLibraryStore((s) => s.deleteMediaAsset);
  const goLive = usePresentationStore((s) => s.goLive);
  const setSlides = usePresentationStore((s) => s.setSlides);
  const [filter, setFilter] = useState<'all' | MediaType>('all');

  const handlePresentMedia = useCallback((asset: MediaAsset) => {
    const isVideo = asset.mimeType.startsWith('video/');
    const scene: ResolvedScene = {
      background: {
        type: isVideo ? 'video' : 'image',
        src: convertFileSrc(asset.filePath),
        assetId: asset.id,
      },
      media: null,
      lyrics: null,
      overlay: null,
    };
    setSlides([]);
    goLive(0, scene);
  }, [goLive, setSlides]);

  const handleImport = useCallback(
    async (mediaType: MediaType) => {
      try {
        const filters =
          mediaType === 'image'
            ? [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'] }]
            : [{ name: 'Videos', extensions: ['mp4', 'webm', 'avi', 'mov', 'mkv'] }];

        const selected = await open({
          multiple: true,
          filters,
          title: `Import ${mediaType === 'image' ? 'Image' : 'Video'} Files`,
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
    <div className="flex h-full">
      {/* Left controls */}
      <div className="w-48 shrink-0 flex flex-col border-r border-[var(--border)] bg-[var(--bg-secondary)]/50">
        <div className="px-3 py-2 border-b border-[var(--border)]">
          <label className="text-[9px] text-[var(--text-secondary)] uppercase tracking-wider block mb-1">Type</label>
          <div className="flex flex-col gap-0.5">
            {(['all', 'image', 'video'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-2 py-1.5 text-[10px] font-medium rounded text-left transition-colors capitalize ${
                  filter === t
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                }`}
              >
                {t} {t !== 'all' ? `(${media.filter((m) => m.mediaType === t).length})` : `(${media.length})`}
              </button>
            ))}
          </div>
        </div>
        <div className="px-3 py-2 mt-auto border-t border-[var(--border)] flex flex-col gap-1">
          <button
            onClick={() => handleImport('image')}
            className="w-full px-2 py-1.5 text-[10px] rounded bg-[var(--bg-tertiary)] hover:bg-[var(--accent)] hover:text-white transition-colors font-medium"
          >
            + Import Image
          </button>
          <button
            onClick={() => handleImport('video')}
            className="w-full px-2 py-1.5 text-[10px] rounded bg-[var(--bg-tertiary)] hover:bg-[var(--accent)] hover:text-white transition-colors font-medium"
          >
            + Import Video
          </button>
        </div>
      </div>

      {/* Right: media grid */}
      <div className="flex-1 min-w-0 overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center h-full text-[var(--text-secondary)]">
            <p className="text-xs">
              {media.length === 0 ? 'No media imported yet.' : 'No items match the current filter.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
            {filtered.map((asset) => (
              <MediaThumbnail key={asset.id} asset={asset} onDelete={deleteMediaAsset} onCreateTheme={onCreateTheme} onPresent={handlePresentMedia} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MediaThumbnail({ asset, onDelete, onCreateTheme, onPresent }: { asset: MediaAsset; onDelete: (id: string) => void; onCreateTheme?: (assetId: string) => void; onPresent: (asset: MediaAsset) => void }) {
  const isVideo = asset.mimeType.startsWith('video/');
  const src = convertFileSrc(asset.filePath);

  return (
    <div
      className="relative aspect-video bg-black rounded-lg border border-[var(--border)] overflow-hidden group hover:border-[var(--accent)]/50 transition-colors cursor-pointer"
      onDoubleClick={() => onPresent(asset)}
    >
      {isVideo ? (
        <video
          src={src}
          className="absolute inset-0 w-full h-full object-cover"
          muted
          preload="metadata"
          onLoadedMetadata={(e) => {
            // Seek to 1s for a preview frame
            (e.target as HTMLVideoElement).currentTime = 1;
          }}
        />
      ) : (
        <img
          src={src}
          alt={asset.name}
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
        />
      )}
      {/* Name overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-1.5">
        <span className="text-[10px] text-white truncate block">{asset.name}</span>
        <span className="text-[9px] text-white/50 capitalize">{asset.mediaType}</span>
      </div>
      {/* Hover actions */}
      <div className="absolute top-1 right-1 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        {onCreateTheme && !asset.mimeType.startsWith('video/') && (
          <button
            onClick={(e) => { e.stopPropagation(); onCreateTheme(asset.id); }}
            className="w-5 h-5 flex items-center justify-center text-[10px] bg-black/70 text-green-400 rounded hover:bg-green-600 hover:text-white"
            title="Create theme with this background"
          >
            T
          </button>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(asset.id); }}
          className="w-5 h-5 flex items-center justify-center text-[10px] bg-black/70 text-red-400 rounded hover:bg-red-600 hover:text-white"
        >
          ×
        </button>
      </div>
    </div>
  );
}
