import { BIBLE_BOOKS, BOOK_ALIASES } from '../../data/bibleStructure';
import type { BibleBook } from '../../types/bible';

export interface ParsedReference {
  book: BibleBook | null;
  chapter: number | null;
  verse: number | null;
  /** Current input phase */
  phase: 'book' | 'chapter' | 'verse';
}

/**
 * Parse a reference input string into structured parts.
 * Supports multiple formats:
 *   "John 3:16"     - standard colon format
 *   "John 3 16"     - space-separated
 *   "gen 1:1"       - abbreviation + colon
 *   "1 John 3:16"   - numbered book + colon
 *   "Genesis 1"     - book + chapter only
 *   "gen"           - book only (partial)
 *
 * Progressive parsing: detects which phase the user is currently in.
 */
export function parseReferenceInput(input: string): ParsedReference {
  const trimmed = input.trim();
  if (!trimmed) return { book: null, chapter: null, verse: null, phase: 'book' };

  // Normalize colon to space for uniform parsing: "John 3:16" → "John 3 16"
  const normalized = trimmed.replace(/:/, ' ');
  const parts = normalized.split(/\s+/);

  // Try to match the book name (may be 1-2 tokens: "1 John", "Genesis", "gen")
  let bookTokens = 1;
  let book: BibleBook | null = null;

  // Try 2-token book first (e.g., "1 John", "1 Samuel")
  if (parts.length >= 2) {
    const twoToken = `${parts[0]} ${parts[1]}`;
    book = matchBook(twoToken);
    if (book) bookTokens = 2;
  }

  // Try single-token book
  if (!book) {
    book = matchBook(parts[0]);
    bookTokens = 1;
  }

  if (!book) {
    return { book: null, chapter: null, verse: null, phase: 'book' };
  }

  const remaining = parts.slice(bookTokens);

  if (remaining.length === 0) {
    // Check if input ends with space or colon → move to chapter phase
    if (input.endsWith(' ') || input.endsWith(':')) {
      return { book, chapter: null, verse: null, phase: 'chapter' };
    }
    return { book, chapter: null, verse: null, phase: 'book' };
  }

  const chapter = parseInt(remaining[0], 10);
  if (isNaN(chapter) || chapter < 1 || chapter > book.chapterCount) {
    return { book, chapter: null, verse: null, phase: 'chapter' };
  }

  if (remaining.length === 1) {
    // If the original input has a colon after the chapter number, move to verse phase
    const hasColon = trimmed.includes(':');
    if (hasColon || input.endsWith(' ')) {
      return { book, chapter, verse: null, phase: 'verse' };
    }
    return { book, chapter, verse: null, phase: 'chapter' };
  }

  const verse = parseInt(remaining[1], 10);
  if (isNaN(verse) || verse < 1) {
    return { book, chapter, verse: null, phase: 'verse' };
  }

  return { book, chapter, verse, phase: 'verse' };
}

/**
 * Match a string to a Bible book using name, abbreviation, or aliases.
 */
function matchBook(input: string): BibleBook | null {
  const lower = input.toLowerCase();

  // Exact match on name or abbreviation
  const exact = BIBLE_BOOKS.find(
    (b) => b.name.toLowerCase() === lower || b.abbreviation.toLowerCase() === lower
  );
  if (exact) return exact;

  // Alias match
  const aliasId = BOOK_ALIASES.get(lower);
  if (aliasId !== undefined) {
    return BIBLE_BOOKS.find((b) => b.id === aliasId) ?? null;
  }

  // Prefix match (only if unambiguous)
  const prefixMatches = BIBLE_BOOKS.filter(
    (b) =>
      b.name.toLowerCase().startsWith(lower) ||
      b.abbreviation.toLowerCase().startsWith(lower)
  );
  if (prefixMatches.length === 1) return prefixMatches[0];

  return null;
}

/**
 * Get autocomplete suggestions for partial book name input.
 */
export function getBookSuggestions(partial: string, limit = 8): BibleBook[] {
  if (!partial.trim()) return [];
  const lower = partial.toLowerCase().trim();

  const scored: { book: BibleBook; score: number }[] = [];

  for (const book of BIBLE_BOOKS) {
    const nameLower = book.name.toLowerCase();
    const abbrLower = book.abbreviation.toLowerCase();

    // Exact match
    if (nameLower === lower || abbrLower === lower) {
      scored.push({ book, score: 100 });
      continue;
    }

    // Starts with
    if (nameLower.startsWith(lower)) {
      scored.push({ book, score: 80 });
      continue;
    }
    if (abbrLower.startsWith(lower)) {
      scored.push({ book, score: 70 });
      continue;
    }

    // Alias match
    for (const [alias, id] of BOOK_ALIASES) {
      if (id === book.id && alias.startsWith(lower)) {
        scored.push({ book, score: 60 });
        break;
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);
  // Deduplicate
  const seen = new Set<number>();
  const result: BibleBook[] = [];
  for (const s of scored) {
    if (!seen.has(s.book.id)) {
      seen.add(s.book.id);
      result.push(s.book);
      if (result.length >= limit) break;
    }
  }
  return result;
}
