export interface Song {
  id: string;
  title: string;
  author: string;
  copyright: string;
  ccliNumber: string;
  rawLyrics: string;
  createdAt: number;
  updatedAt: number;
}

export interface SongArrangement {
  id: string;
  songId: string;
  name: string;
  sectionOrder: string[]; // e.g., ["verse1", "chorus", "verse2", "chorus", "bridge"]
  createdAt: number;
}

export interface LyricSection {
  tag: string;    // e.g., "verse1", "chorus", "bridge"
  label: string;  // e.g., "Verse 1", "Chorus", "Bridge"
  lines: string[];
}
