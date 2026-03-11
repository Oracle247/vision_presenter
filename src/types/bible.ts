export interface BibleVersion {
  id: string;
  name: string;
  abbreviation: string;
  language: string;
  createdAt: number;
}

export interface BibleBook {
  id: number;
  name: string;
  abbreviation: string;
  testament: 'OT' | 'NT';
  chapterCount: number;
}

export interface BibleVerse {
  id: string;
  versionId: string;
  book: number;
  chapter: number;
  verse: number;
  text: string;
}

export interface BibleReference {
  book: number;
  bookName: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  versionId: string;
  versionAbbr: string;
}

export interface BibleImportProgress {
  fileName: string;
  versionName: string;
  totalVerses: number;
  importedVerses: number;
  status: 'parsing' | 'importing' | 'indexing' | 'done' | 'error';
  error?: string;
}

export interface ParsedBibleData {
  versionName: string;
  verses: { book: number; chapter: number; verse: number; text: string }[];
}
