export interface Slide {
  id: string;
  index: number;
  text: string;
  sectionTag: string;   // e.g., "verse1", "chorus"
  sectionLabel: string;  // e.g., "Verse 1", "Chorus"
  playlistItemId: string;
  notes?: string;
}
