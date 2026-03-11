import type { ParsedBibleData } from '../../types/bible';

/**
 * Parse a Bible XML file into structured data.
 *
 * Supports the common XML format:
 * <bible name="Bible Name">
 *   <testament name="Old">
 *     <book number="1">
 *       <chapter number="1">
 *         <verse number="1">In the beginning...</verse>
 *       </chapter>
 *     </book>
 *   </testament>
 * </bible>
 *
 * Also supports flat format:
 * <bible>
 *   <book number="1" name="Genesis">
 *     <chapter number="1">
 *       <verse number="1">text</verse>
 *     </chapter>
 *   </book>
 * </bible>
 */
export function parseBibleXml(xmlString: string, fileName: string): ParsedBibleData {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, 'text/xml');

  const parseError = doc.querySelector('parsererror');
  if (parseError) {
    throw new Error(`Invalid XML in ${fileName}: ${parseError.textContent}`);
  }

  const root = doc.documentElement;

  // Extract version name from <bible name="..."> or filename
  let versionName =
    root.getAttribute('name') ||
    root.getAttribute('translation') ||
    fileName.replace(/\.[^.]+$/, '');

  const verses: ParsedBibleData['verses'] = [];

  // Strategy 1: <testament> > <book> > <chapter> > <verse>
  const testaments = root.querySelectorAll('testament');
  if (testaments.length > 0) {
    testaments.forEach((testament) => {
      const books = testament.querySelectorAll('book');
      books.forEach((bookEl) => {
        parseBookElement(bookEl, verses);
      });
    });
  } else {
    // Strategy 2: <book> directly under root
    const books = root.querySelectorAll('book');
    books.forEach((bookEl) => {
      parseBookElement(bookEl, verses);
    });
  }

  if (verses.length === 0) {
    throw new Error(`No verses found in ${fileName}. Check XML format.`);
  }

  return { versionName, verses };
}

function parseBookElement(
  bookEl: Element,
  verses: ParsedBibleData['verses']
): void {
  const bookNum = parseInt(
    bookEl.getAttribute('number') || bookEl.getAttribute('num') || '0',
    10
  );
  if (bookNum < 1 || bookNum > 66) return;

  const chapters = bookEl.querySelectorAll('chapter');
  chapters.forEach((chapterEl) => {
    const chapterNum = parseInt(
      chapterEl.getAttribute('number') || chapterEl.getAttribute('num') || '0',
      10
    );
    if (chapterNum < 1) return;

    const verseEls = chapterEl.querySelectorAll('verse');
    verseEls.forEach((verseEl) => {
      const verseNum = parseInt(
        verseEl.getAttribute('number') || verseEl.getAttribute('num') || '0',
        10
      );
      if (verseNum < 1) return;

      const text = (verseEl.textContent || '').trim();
      if (!text) return;

      verses.push({
        book: bookNum,
        chapter: chapterNum,
        verse: verseNum,
        text,
      });
    });
  });
}
