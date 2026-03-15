import { useState } from 'react';
import { SongTab } from './SongTab';
import { MediaTab } from './MediaTab';
import { BibleTab } from './BibleTab';
import { ThemeTab } from './ThemeTab';
import type { Theme, ThemeCategory } from '../../types';

type TabId = 'songs' | 'media' | 'bible' | 'themes';

interface ResourcePanelProps {
  onEditSong: (songId: string) => void;
  onOpenThemeEditor: (opts?: { theme?: Theme; category?: ThemeCategory; backgroundAssetId?: string }) => void;
}

const TABS: { id: TabId; label: string }[] = [
  { id: 'songs', label: 'Songs' },
  { id: 'media', label: 'Media' },
  { id: 'bible', label: 'Bible' },
  { id: 'themes', label: 'Themes' },
];

export function ResourcePanel({ onEditSong, onOpenThemeEditor }: ResourcePanelProps) {
  const [activeTab, setActiveTab] = useState<TabId>('songs');

  return (
    <div className="flex flex-col h-full bg-[var(--bg-secondary)]/50">
      {/* Top: horizontal tabs */}
      <div className="shrink-0 flex items-center border-b border-[var(--border)] bg-[var(--bg-secondary)]">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-[11px] font-medium transition-colors relative ${
              activeTab === tab.id
                ? 'text-[var(--accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]/30'
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <div className="absolute left-0 right-0 bottom-0 h-0.5 bg-[var(--accent)]" />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 min-w-0 min-h-0">
        {activeTab === 'songs' && <SongTab onEditSong={onEditSong} />}
        {activeTab === 'media' && <MediaTab onCreateTheme={(assetId) => onOpenThemeEditor({ backgroundAssetId: assetId })} />}
        {activeTab === 'bible' && <BibleTab />}
        {activeTab === 'themes' && <ThemeTab onOpenThemeEditor={onOpenThemeEditor} />}
      </div>
    </div>
  );
}
