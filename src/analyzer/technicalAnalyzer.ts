import type { StructuredDataItem, TechnicalAnalysis } from '../types/seo';

function getMetaContent(doc: Document, selector: string): string | null {
  const el = doc.querySelector(selector);
  const val = el?.getAttribute('content')?.trim();
  return val && val.length > 0 ? val : null;
}

function normalizeUrlForComparison(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.hash = '';
    const pathname = parsed.pathname.replace(/\/+$/, '') || '/';
    return `${parsed.origin.toLowerCase()}${pathname}${parsed.search}`;
  } catch {
    return url.trim();
  }
}

function extractJsonLdTypes(data: unknown): string[] {
  const types: string[] = [];
  const visit = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    const obj = node as Record<string, unknown>;
    if (typeof obj['@type'] === 'string') {
      types.push(obj['@type']);
    } else if (Array.isArray(obj['@type'])) {
      obj['@type'].forEach((t) => {
        if (typeof t === 'string') types.push(t);
      });
    }
    if (Array.isArray(obj['@graph'])) {
      obj['@graph'].forEach(visit);
    }
  };
  visit(data);
  return Array.from(new Set(types));
}

/**
 * Analyzes technical SEO signals, structured data, Open Graph, and Twitter Cards.
 */
export function analyzeTechnical(doc: Document, pageUrl: string): TechnicalAnalysis {
  let protocol = 'unknown:';
  try {
    protocol = new URL(pageUrl).protocol;
  } catch {
    protocol = 'unknown:';
  }
  const isHttps = protocol === 'https:';

  const canonicalEl = doc.querySelector('link[rel~="canonical" i]');
  const canonical = canonicalEl?.getAttribute('href')?.trim() || null;
  const canonicalMatchesUrl = canonical
    ? normalizeUrlForComparison(canonical) === normalizeUrlForComparison(pageUrl)
    : false;

  const viewportContent = getMetaContent(doc, 'meta[name="viewport" i]');
  const hasViewport = Boolean(viewportContent);

  const robotsMeta = getMetaContent(doc, 'meta[name="robots" i]');
  const htmlLang = doc.documentElement?.getAttribute('lang')?.trim() || null;

  const structuredData: StructuredDataItem[] = [];
  const jsonLdScripts = Array.from(
    doc.querySelectorAll('script[type="application/ld+json" i]')
  );
  for (const script of jsonLdScripts) {
    const raw = (script.textContent ?? '').trim();
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      const types = extractJsonLdTypes(parsed);
      structuredData.push({
        format: 'JSON-LD',
        types: types.length > 0 ? types : ['Unknown Schema'],
        rawPreview: raw.slice(0, 160),
      });
    } catch {
      structuredData.push({
        format: 'JSON-LD',
        types: ['Invalid JSON-LD'],
        rawPreview: raw.slice(0, 160),
      });
    }
  }

  const microdataEls = Array.from(doc.querySelectorAll('[itemscope][itemtype]'));
  if (microdataEls.length > 0) {
    const types = Array.from(
      new Set(
        microdataEls
          .map((el) => el.getAttribute('itemtype')?.trim() || 'Microdata')
          .filter(Boolean)
      )
    );
    structuredData.push({
      format: 'Microdata',
      types,
    });
  }

  const ogTitle = getMetaContent(doc, 'meta[property="og:title" i]');
  const ogDescription = getMetaContent(doc, 'meta[property="og:description" i]');
  const ogImage = getMetaContent(doc, 'meta[property="og:image" i]');
  const ogUrl = getMetaContent(doc, 'meta[property="og:url" i]');
  const ogType = getMetaContent(doc, 'meta[property="og:type" i]');
  const ogPresentCount = [ogTitle, ogDescription, ogImage, ogUrl, ogType].filter(Boolean).length;

  const twCard = getMetaContent(doc, 'meta[name="twitter:card" i]');
  const twTitle = getMetaContent(doc, 'meta[name="twitter:title" i]');
  const twDescription = getMetaContent(doc, 'meta[name="twitter:description" i]');
  const twImage = getMetaContent(doc, 'meta[name="twitter:image" i]');
  const twPresentCount = [twCard, twTitle, twDescription, twImage].filter(Boolean).length;

  return {
    isHttps,
    protocol,
    canonical,
    canonicalMatchesUrl,
    hasViewport,
    viewportContent,
    robotsMeta,
    xRobotsTagNote:
      'X-Robots-Tag HTTP response headers cannot be inspected from a client-side DOM script; only <meta name="robots"> is checked.',
    htmlLang,
    structuredData,
    hasStructuredData: structuredData.length > 0,
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      image: ogImage,
      url: ogUrl,
      type: ogType,
      presentCount: ogPresentCount,
    },
    twitterCard: {
      card: twCard,
      title: twTitle,
      description: twDescription,
      image: twImage,
      presentCount: twPresentCount,
    },
  };
}
