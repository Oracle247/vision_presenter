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

/** Common abbreviations and aliases mapped to book IDs */
export const BOOK_ALIASES = new Map<string, number>([
  // Genesis
  ['ge', 1], ['gn', 1],
  // Exodus
  ['ex', 2],
  // Leviticus
  ['le', 3], ['lv', 3],
  // Numbers
  ['nu', 4], ['nm', 4], ['nb', 4],
  // Deuteronomy
  ['dt', 5],
  // Joshua
  ['jos', 6],
  // Judges
  ['jdg', 7], ['jg', 7],
  // Ruth
  ['ru', 8],
  // 1 Samuel
  ['1 sa', 9], ['1sa', 9],
  // 2 Samuel
  ['2 sa', 10], ['2sa', 10],
  // 1 Kings
  ['1 ki', 11], ['1ki', 11], ['1kgs', 11],
  // 2 Kings
  ['2 ki', 12], ['2ki', 12], ['2kgs', 12],
  // 1 Chronicles
  ['1 ch', 13], ['1ch', 13], ['1chr', 13],
  // 2 Chronicles
  ['2 ch', 14], ['2ch', 14], ['2chr', 14],
  // Ezra
  ['ezr', 15],
  // Nehemiah
  ['ne', 16],
  // Esther
  ['est', 17],
  // Psalms
  ['psalm', 19], ['psa', 19],
  // Proverbs
  ['pr', 20], ['pro', 20],
  // Ecclesiastes
  ['ec', 21],
  // Song of Solomon
  ['sos', 22], ['ss', 22], ['sg', 22], ['song', 22],
  // Isaiah
  ['is', 23],
  // Jeremiah
  ['je', 24],
  // Lamentations
  ['la', 25],
  // Ezekiel
  ['eze', 26],
  // Daniel
  ['da', 27], ['dn', 27],
  // Hosea
  ['ho', 28],
  // Joel
  ['jl', 29],
  // Amos
  ['am', 30],
  // Obadiah
  ['ob', 31],
  // Jonah
  ['jon', 32], ['jnh', 32],
  // Micah
  ['mi', 33],
  // Nahum
  ['na', 34],
  // Habakkuk
  ['hb', 35],
  // Zephaniah
  ['zep', 36], ['zp', 36],
  // Haggai
  ['hg', 37],
  // Zechariah
  ['zec', 38], ['zc', 38],
  // Malachi
  ['ml', 39],
  // Matthew
  ['mt', 40], ['mat', 40],
  // Mark
  ['mk', 41], ['mr', 41],
  // Luke
  ['lk', 42], ['lu', 42],
  // John
  ['jn', 43], ['joh', 43],
  // Acts
  ['ac', 44],
  // Romans
  ['ro', 45],
  // 1 Corinthians
  ['1 co', 46], ['1co', 46], ['1cor', 46],
  // 2 Corinthians
  ['2 co', 47], ['2co', 47], ['2cor', 47],
  // Galatians
  ['ga', 48],
  // Ephesians
  ['ep', 49],
  // Philippians
  ['php', 50],
  // Colossians
  ['co', 51],
  // 1 Thessalonians
  ['1 th', 52], ['1th', 52], ['1thess', 52],
  // 2 Thessalonians
  ['2 th', 53], ['2th', 53], ['2thess', 53],
  // 1 Timothy
  ['1 ti', 54], ['1ti', 54], ['1tim', 54],
  // 2 Timothy
  ['2 ti', 55], ['2ti', 55], ['2tim', 55],
  // Titus
  ['ti', 56], ['tit', 56],
  // Philemon
  ['phm', 57], ['philem', 57],
  // Hebrews
  ['he', 58],
  // James
  ['jm', 59], ['jam', 59],
  // 1 Peter
  ['1 pe', 60], ['1pe', 60], ['1pet', 60],
  // 2 Peter
  ['2 pe', 61], ['2pe', 61], ['2pet', 61],
  // 1 John
  ['1 jn', 62], ['1jn', 62], ['1john', 62],
  // 2 John
  ['2 jn', 63], ['2jn', 63], ['2john', 63],
  // 3 John
  ['3 jn', 64], ['3jn', 64], ['3john', 64],
  // Jude
  ['jd', 65],
  // Revelation
  ['re', 66], ['rv', 66],
]);

export function getBookById(id: number): BibleBook | undefined {
  return BIBLE_BOOKS.find((b) => b.id === id);
}

export function getBookByName(name: string): BibleBook | undefined {
  const lower = name.toLowerCase();
  return BIBLE_BOOKS.find(
    (b) => b.name.toLowerCase() === lower || b.abbreviation.toLowerCase() === lower
  );
}
