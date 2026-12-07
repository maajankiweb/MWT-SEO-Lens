import type { HeadingAnalysis, HeadingItem } from '../types/seo';

/**
 * Analyzes H1-H6 heading tags, counts, hierarchy, and empty headings.
 */
export function analyzeHeadings(doc: Document): HeadingAnalysis {
  const counts: HeadingAnalysis['counts'] = {
    h1: 0,
    h2: 0,
    h3: 0,
    h4: 0,
    h5: 0,
    h6: 0,
  };

  const elements = Array.from(doc.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  const headings: HeadingItem[] = [];
  let emptyHeadingsCount = 0;

  elements.forEach((el, index) => {
    const tag = el.tagName.toLowerCase() as keyof HeadingAnalysis['counts'];
    const level = Number(tag.slice(1)) as 1 | 2 | 3 | 4 | 5 | 6;
    const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    const isEmpty = text.length === 0;

    counts[tag] += 1;
    if (isEmpty) {
      emptyHeadingsCount += 1;
    }

    headings.push({
      level,
      tag: tag.toUpperCase(),
      text: isEmpty ? '(Empty heading)' : text,
      isEmpty,
      order: index + 1,
    });
  });

  const hierarchyIssues: string[] = [];
  if (headings.length > 0 && headings[0].level !== 1) {
    hierarchyIssues.push(`First heading on the page is ${headings[0].tag} instead of H1.`);
  }

  for (let i = 1; i < headings.length; i += 1) {
    const prev = headings[i - 1];
    const curr = headings[i];
    if (curr.level - prev.level > 1) {
      hierarchyIssues.push(
        `Skipped heading level from ${prev.tag} to ${curr.tag} ("${curr.text.slice(0, 45)}").`
      );
    }
  }

  return {
    counts,
    total: headings.length,
    missingH1: counts.h1 === 0,
    multipleH1: counts.h1 > 1,
    emptyHeadingsCount,
    hierarchyIssues,
    headings,
  };
}
