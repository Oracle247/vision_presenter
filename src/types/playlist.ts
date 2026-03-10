export interface Playlist {
  id: string;
  name: string;
  serviceDate: string | null;
  createdAt: number;
  updatedAt: number;
}

export type PlaylistItemType = 'song' | 'scripture' | 'media' | 'announcement' | 'custom';

export interface PlaylistItem {
  id: string;
  playlistId: string;
  sortOrder: number;
  itemType: PlaylistItemType;
  title: string;
  songId: string | null;
  arrangementId: string | null;
  mediaId: string | null;
  contentJson: string | null;
  sceneId: string | null;
  backgroundId: string | null;
}

export interface ScriptureContent {
  book: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  text: string;
  translation: string;
}

export interface CustomContent {
  slides: Array<{
    text: string;
    notes?: string;
  }>;
}
