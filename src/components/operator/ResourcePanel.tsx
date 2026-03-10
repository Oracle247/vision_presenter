import { useState } from 'react';
import { SongTab } from './SongTab';
import { MediaTab } from './MediaTab';
import { BibleTab } from './BibleTab';

type TabId = 'songs' | 'media' | 'bible';

interface ResourcePanelProps {
  onEditSong: (songId: string) => void;
}

const TABS: { id: TabId; label: string }[] = [
  { id: 'songs', label: 'Songs' },
  { id: 'media', label: 'Media' },
  { id: 'bible', label: 'Bible' },
];

export function ResourcePanel({ onEditSong }: ResourcePanelProps) {
  const [activeTab, setActiveTab] = useState<TabId>('songs');

  return (
    <div className="flex flex-col h-full bg-[var(--bg-secondary)]/50">
      {/* Tab bar */}
      <div className="flex border-b border-[var(--border)] shrink-0">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-4 py-2 text-xs font-medium transition-colors relative ${
              activeTab === tab.id
                ? 'text-[var(--accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]/30'
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent)]" />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 min-h-0">
        {activeTab === 'songs' && <SongTab onEditSong={onEditSong} />}
        {activeTab === 'media' && <MediaTab />}
        {activeTab === 'bible' && <BibleTab />}
      </div>
    </div>
  );
}
