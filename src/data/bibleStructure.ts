import type { BibleBook } from '../types/bible';

/** All 66 books with chapter counts */
export const BIBLE_BOOKS: BibleBook[] = [
  // Old Testament
  { id: 1, name: 'Genesis', abbreviation: 'Gen', testament: 'OT', chapterCount: 50 },
  { id: 2, name: 'Exodus', abbreviation: 'Exod', testament: 'OT', chapterCount: 40 },
  { id: 3, name: 'Leviticus', abbreviation: 'Lev', testament: 'OT', chapterCount: 27 },
  { id: 4, name: 'Numbers', abbreviation: 'Num', testament: 'OT', chapterCount: 36 },
  { id: 5, name: 'Deuteronomy', abbreviation: 'Deut', testament: 'OT', chapterCount: 34 },
  { id: 6, name: 'Joshua', abbreviation: 'Josh', testament: 'OT', chapterCount: 24 },
  { id: 7, name: 'Judges', abbreviation: 'Judg', testament: 'OT', chapterCount: 21 },
  { id: 8, name: 'Ruth', abbreviation: 'Ruth', testament: 'OT', chapterCount: 4 },
  { id: 9, name: '1 Samuel', abbreviation: '1Sam', testament: 'OT', chapterCount: 31 },
  { id: 10, name: '2 Samuel', abbreviation: '2Sam', testament: 'OT', chapterCount: 24 },
  { id: 11, name: '1 Kings', abbreviation: '1Kgs', testament: 'OT', chapterCount: 22 },
  { id: 12, name: '2 Kings', abbreviation: '2Kgs', testament: 'OT', chapterCount: 25 },
  { id: 13, name: '1 Chronicles', abbreviation: '1Chr', testament: 'OT', chapterCount: 29 },
  { id: 14, name: '2 Chronicles', abbreviation: '2Chr', testament: 'OT', chapterCount: 36 },
  { id: 15, name: 'Ezra', abbreviation: 'Ezra', testament: 'OT', chapterCount: 10 },
  { id: 16, name: 'Nehemiah', abbreviation: 'Neh', testament: 'OT', chapterCount: 13 },
  { id: 17, name: 'Esther', abbreviation: 'Esth', testament: 'OT', chapterCount: 10 },
  { id: 18, name: 'Job', abbreviation: 'Job', testament: 'OT', chapterCount: 42 },
  { id: 19, name: 'Psalms', abbreviation: 'Ps', testament: 'OT', chapterCount: 150 },
  { id: 20, name: 'Proverbs', abbreviation: 'Prov', testament: 'OT', chapterCount: 31 },
  { id: 21, name: 'Ecclesiastes', abbreviation: 'Eccl', testament: 'OT', chapterCount: 12 },
  { id: 22, name: 'Song of Solomon', abbreviation: 'Song', testament: 'OT', chapterCount: 8 },
  { id: 23, name: 'Isaiah', abbreviation: 'Isa', testament: 'OT', chapterCount: 66 },
  { id: 24, name: 'Jeremiah', abbreviation: 'Jer', testament: 'OT', chapterCount: 52 },
  { id: 25, name: 'Lamentations', abbreviation: 'Lam', testament: 'OT', chapterCount: 5 },
  { id: 26, name: 'Ezekiel', abbreviation: 'Ezek', testament: 'OT', chapterCount: 48 },
  { id: 27, name: 'Daniel', abbreviation: 'Dan', testament: 'OT', chapterCount: 12 },
  { id: 28, name: 'Hosea', abbreviation: 'Hos', testament: 'OT', chapterCount: 14 },
  { id: 29, name: 'Joel', abbreviation: 'Joel', testament: 'OT', chapterCount: 3 },
  { id: 30, name: 'Amos', abbreviation: 'Amos', testament: 'OT', chapterCount: 9 },
  { id: 31, name: 'Obadiah', abbreviation: 'Obad', testament: 'OT', chapterCount: 1 },
  { id: 32, name: 'Jonah', abbreviation: 'Jonah', testament: 'OT', chapterCount: 4 },
  { id: 33, name: 'Micah', abbreviation: 'Mic', testament: 'OT', chapterCount: 7 },
  { id: 34, name: 'Nahum', abbreviation: 'Nah', testament: 'OT', chapterCount: 3 },
  { id: 35, name: 'Habakkuk', abbreviation: 'Hab', testament: 'OT', chapterCount: 3 },
  { id: 36, name: 'Zephaniah', abbreviation: 'Zeph', testament: 'OT', chapterCount: 3 },
  { id: 37, name: 'Haggai', abbreviation: 'Hag', testament: 'OT', chapterCount: 2 },
  { id: 38, name: 'Zechariah', abbreviation: 'Zech', testament: 'OT', chapterCount: 14 },
  { id: 39, name: 'Malachi', abbreviation: 'Mal', testament: 'OT', chapterCount: 4 },
  // New Testament
  { id: 40, name: 'Matthew', abbreviation: 'Matt', testament: 'NT', chapterCount: 28 },
  { id: 41, name: 'Mark', abbreviation: 'Mark', testament: 'NT', chapterCount: 16 },
  { id: 42, name: 'Luke', abbreviation: 'Luke', testament: 'NT', chapterCount: 24 },
  { id: 43, name: 'John', abbreviation: 'John', testament: 'NT', chapterCount: 21 },
  { id: 44, name: 'Acts', abbreviation: 'Acts', testament: 'NT', chapterCount: 28 },
  { id: 45, name: 'Romans', abbreviation: 'Rom', testament: 'NT', chapterCount: 16 },
  { id: 46, name: '1 Corinthians', abbreviation: '1Cor', testament: 'NT', chapterCount: 16 },
  { id: 47, name: '2 Corinthians', abbreviation: '2Cor', testament: 'NT', chapterCount: 13 },
  { id: 48, name: 'Galatians', abbreviation: 'Gal', testament: 'NT', chapterCount: 6 },
  { id: 49, name: 'Ephesians', abbreviation: 'Eph', testament: 'NT', chapterCount: 6 },
  { id: 50, name: 'Philippians', abbreviation: 'Phil', testament: 'NT', chapterCount: 4 },
  { id: 51, name: 'Colossians', abbreviation: 'Col', testament: 'NT', chapterCount: 4 },
  { id: 52, name: '1 Thessalonians', abbreviation: '1Thess', testament: 'NT', chapterCount: 5 },
  { id: 53, name: '2 Thessalonians', abbreviation: '2Thess', testament: 'NT', chapterCount: 3 },
  { id: 54, name: '1 Timothy', abbreviation: '1Tim', testament: 'NT', chapterCount: 6 },
  { id: 55, name: '2 Timothy', abbreviation: '2Tim', testament: 'NT', chapterCount: 4 },
  { id: 56, name: 'Titus', abbreviation: 'Titus', testament: 'NT', chapterCount: 3 },
  { id: 57, name: 'Philemon', abbreviation: 'Phlm', testament: 'NT', chapterCount: 1 },
  { id: 58, name: 'Hebrews', abbreviation: 'Heb', testament: 'NT', chapterCount: 13 },
  { id: 59, name: 'James', abbreviation: 'Jas', testament: 'NT', chapterCount: 5 },
  { id: 60, name: '1 Peter', abbreviation: '1Pet', testament: 'NT', chapterCount: 5 },
  { id: 61, name: '2 Peter', abbreviation: '2Pet', testament: 'NT', chapterCount: 3 },
  { id: 62, name: '1 John', abbreviation: '1John', testament: 'NT', chapterCount: 5 },
  { id: 63, name: '2 John', abbreviation: '2John', testament: 'NT', chapterCount: 1 },
  { id: 64, name: '3 John', abbreviation: '3John', testament: 'NT', chapterCount: 1 },
  { id: 65, name: 'Jude', abbreviation: 'Jude', testament: 'NT', chapterCount: 1 },
  { id: 66, name: 'Revelation', abbreviation: 'Rev', testament: 'NT', chapterCount: 22 },
];

export function getBookById(id: number): BibleBook | undefined {
  return BIBLE_BOOKS.find((b) => b.id === id);
}

export function getBookByName(name: string): BibleBook | undefined {
  const lower = name.toLowerCase();
  return BIBLE_BOOKS.find(
    (b) => b.name.toLowerCase() === lower || b.abbreviation.toLowerCase() === lower
  );
}
