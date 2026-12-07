import type { LinkAnalysis, LinkItem } from '../types/seo';

function extractAnchorText(anchor: HTMLAnchorElement): string {
  const text = (anchor.textContent ?? '').replace(/\s+/g, ' ').trim();
  if (text) return text;

  const ariaLabel = anchor.getAttribute('aria-label')?.trim();
  if (ariaLabel) return `[aria-label: ${ariaLabel}]`;

  const titleAttr = anchor.getAttribute('title')?.trim();
  if (titleAttr) return `[title: ${titleAttr}]`;

  const imgAlt = anchor.querySelector('img[alt]')?.getAttribute('alt')?.trim();
  if (imgAlt) return `[img alt: ${imgAlt}]`;

  return '';
}

/**
 * Analyzes anchor elements on the page for internal/external status, rel attributes, and anchor text.
 */
export function analyzeLinks(doc: Document, baseUrl: string): LinkAnalysis {
  let baseHostname = '';
  try {
    baseHostname = new URL(baseUrl).hostname.toLowerCase();
  } catch {
    baseHostname = '';
  }

  const anchors = Array.from(doc.querySelectorAll('a[href]')) as HTMLAnchorElement[];
  const links: LinkItem[] = [];

  let internalCount = 0;
  let externalCount = 0;
  let otherCount = 0;
  let nofollowCount = 0;
  let sponsoredCount = 0;
  let ugcCount = 0;
  let emptyAnchorCount = 0;
  let targetBlankCount = 0;
  let targetBlankWithoutNoopenerCount = 0;

  for (const anchor of anchors) {
    const rawHref = (anchor.getAttribute('href') ?? '').trim();
    const anchorText = extractAnchorText(anchor);
    const hasEmptyAnchor = anchorText.length === 0;

    let resolvedUrl = rawHref;
    let type: LinkItem['type'] = 'other';

    if (
      rawHref.startsWith('#') ||
      rawHref.startsWith('mailto:') ||
      rawHref.startsWith('tel:') ||
      rawHref.startsWith('javascript:')
    ) {
      type = 'other';
      otherCount += 1;
    } else {
      try {
        const parsed = new URL(rawHref, baseUrl);
        resolvedUrl = parsed.href;
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          if (baseHostname && parsed.hostname.toLowerCase() === baseHostname) {
            type = 'internal';
            internalCount += 1;
          } else {
            type = 'external';
            externalCount += 1;
          }
        } else {
          type = 'other';
          otherCount += 1;
        }
      } catch {
        type = 'other';
        otherCount += 1;
      }
    }

    const relTokens = (anchor.getAttribute('rel') ?? '')
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const nofollow = relTokens.includes('nofollow');
    const sponsored = relTokens.includes('sponsored');
    const ugc = relTokens.includes('ugc');
    const targetBlank = (anchor.getAttribute('target') ?? '').toLowerCase() === '_blank';
    const hasNoopener = relTokens.includes('noopener') || relTokens.includes('noreferrer');

    if (nofollow) nofollowCount += 1;
    if (sponsored) sponsoredCount += 1;
    if (ugc) ugcCount += 1;
    if (hasEmptyAnchor) emptyAnchorCount += 1;
    if (targetBlank) {
      targetBlankCount += 1;
      if (!hasNoopener) {
        targetBlankWithoutNoopenerCount += 1;
      }
    }

    links.push({
      href: rawHref,
      resolvedUrl,
      anchorText: hasEmptyAnchor ? '(Empty anchor text)' : anchorText,
      hasEmptyAnchor,
      type,
      nofollow,
      sponsored,
      ugc,
      targetBlank,
      hasNoopener,
    });
  }

  return {
    total: links.length,
    internalCount,
    externalCount,
    otherCount,
    nofollowCount,
    sponsoredCount,
    ugcCount,
    emptyAnchorCount,
    targetBlankCount,
    targetBlankWithoutNoopenerCount,
    links,
    limitationsNote:
      'Client-side link inspection reads DOM attributes only. It cannot verify whether a URL is indexed by search engines or whether a link passes ranking authority.',
  };
}
