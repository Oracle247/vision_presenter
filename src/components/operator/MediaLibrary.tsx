import { useCallback } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';
import { invoke, convertFileSrc } from '@tauri-apps/api/core';
import { open } from '@tauri-apps/plugin-dialog';
import type { MediaAsset, MediaType } from '../../types';

interface MediaLibraryProps {
  onClose: () => void;
}

export function MediaLibrary({ onClose }: MediaLibraryProps) {
  const media = useLibraryStore((s) => s.media);
  const addMediaAsset = useLibraryStore((s) => s.addMediaAsset);
  const deleteMediaAsset = useLibraryStore((s) => s.deleteMediaAsset);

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
            const importedPath = await invoke<string>('import_media_file', {
              sourcePath: filePath,
            });

            const name = filePath.split(/[/\\]/).pop() || 'unknown';
            const ext = name.split('.').pop()?.toLowerCase() || '';
            const mimeType = ['mp4', 'webm', 'avi', 'mov', 'mkv'].includes(ext)
              ? `video/${ext}`
              : `image/${ext === 'jpg' ? 'jpeg' : ext}`;

            await addMediaAsset(name, importedPath, mediaType, mimeType);
          } catch (err) {
            console.error('[MediaLibrary] Import failed for file:', filePath, err);
          }
        }
      } catch (err) {
        console.error('[MediaLibrary] Dialog error:', err);
      }
    },
    [addMediaAsset]
  );

  const imageAssets = media.filter((m) => m.mediaType === 'image');
  const videoAssets = media.filter((m) => m.mediaType === 'video');

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] w-[800px] max-h-[75vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <h3 className="text-lg font-semibold">Media Library</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-white hover:bg-[var(--bg-tertiary)] transition-colors text-lg"
          >
            ×
          </button>
        </div>

        {/* Import buttons */}
        <div className="flex gap-3 px-5 py-3 border-b border-[var(--border)]">
          <button
            onClick={() => handleImport('image')}
            className="px-4 py-2 text-sm rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--accent)] transition-colors font-medium"
          >
            + Import Image
          </button>
          <button
            onClick={() => handleImport('video')}
            className="px-4 py-2 text-sm rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--accent)] transition-colors font-medium"
          >
            + Import Video
          </button>
        </div>

        {/* Media grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {media.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-[var(--text-secondary)]">
              <div className="text-center">
                <p className="text-base mb-1">No media imported yet</p>
                <p className="text-sm">Use the buttons above to import images or videos</p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {imageAssets.length > 0 && (
                <MediaSection title="Images" assets={imageAssets} onDelete={deleteMediaAsset} />
              )}
              {videoAssets.length > 0 && (
                <MediaSection title="Videos" assets={videoAssets} onDelete={deleteMediaAsset} />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MediaSection({
  title,
  assets,
  onDelete,
}: {
  title: string;
  assets: MediaAsset[];
  onDelete: (id: string) => void;
}) {
  return (
    <div>
      <h4 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
        {title} ({assets.length})
      </h4>
      <div className="grid grid-cols-4 gap-3">
        {assets.map((asset) => {
          const isVideo = asset.mimeType.startsWith('video/');
          const src = convertFileSrc(asset.filePath);
          return (
            <div
              key={asset.id}
              className="relative aspect-video bg-black rounded-lg border border-[var(--border)] overflow-hidden group hover:border-[var(--accent)]/50 transition-colors"
            >
              {isVideo ? (
                <video
                  src={src}
                  className="absolute inset-0 w-full h-full object-cover"
                  muted
                  preload="metadata"
                  onLoadedMetadata={(e) => {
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
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-1.5">
                <span className="text-[10px] text-white truncate block">{asset.name}</span>
              </div>
              <button
                onClick={() => onDelete(asset.id)}
                className="absolute top-1.5 right-1.5 w-6 h-6 flex items-center justify-center text-xs bg-black/70 text-red-400 rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 hover:text-white"
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
