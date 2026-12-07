import type { MetadataAnalysis } from '../types/seo';

/**
 * Analyzes page-level metadata tags from a Document.
 */
export function analyzeMetadata(doc: Document): MetadataAnalysis {
  const titleEl = doc.querySelector('title');
  const rawTitle = titleEl?.textContent?.trim() ?? '';
  const hasTitle = rawTitle.length > 0;

  const descEl =
    doc.querySelector('meta[name="description" i]') ??
    doc.querySelector('meta[property="description" i]');
  const rawDesc = descEl?.getAttribute('content')?.trim() ?? '';
  const hasDescription = rawDesc.length > 0;

  const robotsEl = doc.querySelector('meta[name="robots" i]');
  const robots = robotsEl?.getAttribute('content')?.trim() || null;
  const robotsLower = robots?.toLowerCase() ?? '';
  const isNoindex = robotsLower.includes('noindex');
  const isNofollow = robotsLower.includes('nofollow');

  const canonicalEl = doc.querySelector('link[rel~="canonical" i]');
  const canonical = canonicalEl?.getAttribute('href')?.trim() || null;
  const hasCanonical = Boolean(canonical);

  const lang = doc.documentElement?.getAttribute('lang')?.trim() || null;
  const hasLang = Boolean(lang);

  const charsetMeta = doc.querySelector('meta[charset]');
  let charset = charsetMeta?.getAttribute('charset')?.trim() || null;
  if (!charset) {
    const contentTypeMeta = doc.querySelector('meta[http-equiv="Content-Type" i]');
    const contentAttr = contentTypeMeta?.getAttribute('content') ?? '';
    const match = contentAttr.match(/charset=([^\s;]+)/i);
    if (match?.[1]) {
      charset = match[1].trim();
    }
  }

  return {
    title: hasTitle ? rawTitle : null,
    titleLength: rawTitle.length,
    hasTitle,
    description: hasDescription ? rawDesc : null,
    descriptionLength: rawDesc.length,
    hasDescription,
    robots,
    isNoindex,
    isNofollow,
    canonical,
    hasCanonical,
    lang,
    hasLang,
    charset,
    hasCharset: Boolean(charset),
  };
}
