import type { LyricSection, Slide } from '../types';

/**
 * Parses raw lyrics text into sections.
 *
 * Expected format:
 * [Verse 1]
 * Amazing grace how sweet the sound
 * That saved a wretch like me
 *
 * [Chorus]
 * I once was lost but now am found
 * Was blind but now I see
 */
export function parseLyrics(rawLyrics: string): LyricSection[] {
  const sections: LyricSection[] = [];
  const lines = rawLyrics.split('\n');

  let currentSection: LyricSection | null = null;

  for (const line of lines) {
    const trimmed = line.trim();

    // Check for section header like [Verse 1], [Chorus], [Bridge]
    const sectionMatch = trimmed.match(/^\[(.+)\]$/);
    if (sectionMatch) {
      if (currentSection && currentSection.lines.length > 0) {
        sections.push(currentSection);
      }
      const label = sectionMatch[1].trim();
      const tag = label.toLowerCase().replace(/\s+/g, '');
      currentSection = { tag, label, lines: [] };
      continue;
    }

    // Skip empty lines at the start of a section
    if (currentSection && (trimmed.length > 0 || currentSection.lines.length > 0)) {
      currentSection.lines.push(trimmed);
    }
  }

  // Push last section
  if (currentSection && currentSection.lines.length > 0) {
    // Trim trailing empty lines
    while (currentSection.lines.length > 0 && currentSection.lines[currentSection.lines.length - 1] === '') {
      currentSection.lines.pop();
    }
    sections.push(currentSection);
  }

  // If no sections found, treat entire text as single slide
  if (sections.length === 0 && rawLyrics.trim().length > 0) {
    sections.push({
      tag: 'verse1',
      label: 'Verse 1',
      lines: rawLyrics.trim().split('\n').map((l) => l.trim()),
    });
  }

  return sections;
}

/**
 * Generates slides from a song's lyrics and arrangement order.
 * Each section becomes one slide.
 */
export function generateSlides(
  rawLyrics: string,
  sectionOrder: string[] | null,
  playlistItemId: string,
  maxLinesPerSlide = 4
): Slide[] {
  const sections = parseLyrics(rawLyrics);
  const sectionMap = new Map<string, LyricSection>();
  for (const section of sections) {
    sectionMap.set(section.tag, section);
  }

  // Use arrangement order if provided, otherwise use natural order
  const order = sectionOrder ?? sections.map((s) => s.tag);
  const slides: Slide[] = [];
  let slideIndex = 0;

  for (const tag of order) {
    const section = sectionMap.get(tag);
    if (!section) continue;

    // Split long sections into multiple slides
    const chunks = chunkLines(section.lines, maxLinesPerSlide);
    for (const chunk of chunks) {
      slides.push({
        id: `${playlistItemId}-${slideIndex}`,
        index: slideIndex,
        text: chunk.join('\n'),
        sectionTag: section.tag,
        sectionLabel: section.label,
        playlistItemId,
      });
      slideIndex++;
    }
  }

  return slides;
}

function chunkLines(lines: string[], maxLines: number): string[][] {
  if (lines.length <= maxLines) return [lines];

  const chunks: string[][] = [];
  for (let i = 0; i < lines.length; i += maxLines) {
    chunks.push(lines.slice(i, i + maxLines));
  }
  return chunks;
}
