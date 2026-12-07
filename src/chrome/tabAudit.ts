import { calculateSeoScore } from '../analyzer/scoring';
import { EXTENSION_VERSION } from '../analyzer/seoAnalyzer';
import type {
  HeadingAnalysis,
  ImageAnalysis,
  LinkAnalysis,
  MetadataAnalysis,
  SeoAuditReport,
  TechnicalAnalysis,
} from '../types/seo';

export interface ActiveTabAuditOutcome {
  ok: boolean;
  report?: SeoAuditReport;
  errorTitle?: string;
  errorMessage?: string;
  isRestrictedPage?: boolean;
}

const RESTRICTED_PREFIXES = [
  'chrome://',
  'chrome-extension://',
  'edge://',
  'about:',
  'view-source:',
  'devtools://',
  'https://chrome.google.com/webstore',
  'https://chromewebstore.google.com',
];

export function isRestrictedUrl(url?: string): boolean {
  if (!url) return true;
  const lower = url.toLowerCase();
  return RESTRICTED_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

/**
 * Self-contained DOM collector executed inside the active tab via chrome.scripting.executeScript.
 * Must not reference external closures or imports.
 */
function collectPageAuditDataInTab(): {
  url: string;
  metadata: MetadataAnalysis;
  headings: HeadingAnalysis;
  images: ImageAnalysis;
  links: LinkAnalysis;
  technical: TechnicalAnalysis;
} {
  const doc = document;
  const pageUrl = window.location.href;

  // 1. Metadata
  const rawTitle = doc.querySelector('title')?.textContent?.trim() ?? '';
  const descEl =
    doc.querySelector('meta[name="description" i]') ||
    doc.querySelector('meta[property="description" i]');
  const rawDesc = descEl?.getAttribute('content')?.trim() ?? '';
  const robots = doc.querySelector('meta[name="robots" i]')?.getAttribute('content')?.trim() || null;
  const robotsLower = (robots ?? '').toLowerCase();
  const canonical =
    doc.querySelector('link[rel~="canonical" i]')?.getAttribute('href')?.trim() || null;
  const lang = doc.documentElement?.getAttribute('lang')?.trim() || null;

  let charset = doc.querySelector('meta[charset]')?.getAttribute('charset')?.trim() || null;
  if (!charset) {
    const ct =
      doc.querySelector('meta[http-equiv="Content-Type" i]')?.getAttribute('content') ?? '';
    const m = ct.match(/charset=([^\s;]+)/i);
    if (m && m[1]) charset = m[1].trim();
  }

  const metadata: MetadataAnalysis = {
    title: rawTitle.length > 0 ? rawTitle : null,
    titleLength: rawTitle.length,
    hasTitle: rawTitle.length > 0,
    description: rawDesc.length > 0 ? rawDesc : null,
    descriptionLength: rawDesc.length,
    hasDescription: rawDesc.length > 0,
    robots,
    isNoindex: robotsLower.includes('noindex'),
    isNofollow: robotsLower.includes('nofollow'),
    canonical,
    hasCanonical: Boolean(canonical),
    lang,
    hasLang: Boolean(lang),
    charset,
    hasCharset: Boolean(charset),
  };

  // 2. Headings
  const counts: HeadingAnalysis['counts'] = { h1: 0, h2: 0, h3: 0, h4: 0, h5: 0, h6: 0 };
  const headingEls = Array.from(doc.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  const headingsList: HeadingAnalysis['headings'] = [];
  let emptyHeadingsCount = 0;

  headingEls.forEach((el, index) => {
    const tag = el.tagName.toLowerCase() as keyof HeadingAnalysis['counts'];
    const level = Number(tag.slice(1)) as 1 | 2 | 3 | 4 | 5 | 6;
    const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    const isEmpty = text.length === 0;
    counts[tag] += 1;
    if (isEmpty) emptyHeadingsCount += 1;
    headingsList.push({
      level,
      tag: tag.toUpperCase(),
      text: isEmpty ? '(Empty heading)' : text,
      isEmpty,
      order: index + 1,
    });
  });

  const hierarchyIssues: string[] = [];
  if (headingsList.length > 0 && headingsList[0].level !== 1) {
    hierarchyIssues.push(`First heading on the page is ${headingsList[0].tag} instead of H1.`);
  }
  for (let i = 1; i < headingsList.length; i += 1) {
    const prev = headingsList[i - 1];
    const curr = headingsList[i];
    if (curr.level - prev.level > 1) {
      hierarchyIssues.push(
        `Skipped heading level from ${prev.tag} to ${curr.tag} ("${curr.text.slice(0, 45)}").`
      );
    }
  }

  const headings: HeadingAnalysis = {
    counts,
    total: headingsList.length,
    missingH1: counts.h1 === 0,
    multipleH1: counts.h1 > 1,
    emptyHeadingsCount,
    hierarchyIssues,
    headings: headingsList,
  };

  // 3. Images
  const parseDim = (v: string | null) => {
    if (!v) return null;
    const n = Number.parseInt(v, 10);
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const imgEls = Array.from(doc.querySelectorAll('img'));
  const imagesList: ImageAnalysis['images'] = [];
  const problematicImages: ImageAnalysis['problematicImages'] = [];
  let withAlt = 0;
  let missingAlt = 0;
  let emptyAlt = 0;
  let withDimensions = 0;

  for (const img of imgEls) {
    const rawSrc = (img.getAttribute('src') || img.getAttribute('data-src') || '').trim();
    let resolvedSrc = rawSrc;
    if (resolvedSrc && !resolvedSrc.startsWith('data:')) {
      try {
        resolvedSrc = new URL(resolvedSrc, pageUrl).href;
      } catch {
        // keep raw
      }
    }
    const hasAltAttr = img.hasAttribute('alt');
    const altVal = img.getAttribute('alt');
    const trimmedAlt = altVal !== null ? altVal.trim() : null;
    let altStatus: 'present' | 'empty' | 'missing' = 'present';
    if (!hasAltAttr || altVal === null) {
      altStatus = 'missing';
      missingAlt += 1;
    } else if (trimmedAlt === '') {
      altStatus = 'empty';
      emptyAlt += 1;
    } else {
      withAlt += 1;
    }

    const naturalWidth = img.naturalWidth > 0 ? img.naturalWidth : null;
    const naturalHeight = img.naturalHeight > 0 ? img.naturalHeight : null;
    const width = naturalWidth ?? parseDim(img.getAttribute('width'));
    const height = naturalHeight ?? parseDim(img.getAttribute('height'));
    if (width !== null && height !== null) withDimensions += 1;

    const item = {
      src: resolvedSrc || '(missing src)',
      alt: trimmedAlt,
      altStatus,
      width,
      height,
      naturalWidth,
      naturalHeight,
    };
    imagesList.push(item);
    if (altStatus !== 'present') problematicImages.push(item);
  }

  const images: ImageAnalysis = {
    total: imagesList.length,
    withAlt,
    missingAlt,
    emptyAlt,
    withDimensions,
    problematicImages,
    images: imagesList,
  };

  // 4. Links
  let baseHostname = '';
  try {
    baseHostname = new URL(pageUrl).hostname.toLowerCase();
  } catch {
    baseHostname = '';
  }
  const anchors = Array.from(doc.querySelectorAll('a[href]')) as HTMLAnchorElement[];
  const linksList: LinkAnalysis['links'] = [];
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
    let anchorText = (anchor.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (!anchorText) {
      const aria = anchor.getAttribute('aria-label')?.trim();
      const titleA = anchor.getAttribute('title')?.trim();
      const imgAlt = anchor.querySelector('img[alt]')?.getAttribute('alt')?.trim();
      if (aria) anchorText = `[aria-label: ${aria}]`;
      else if (titleA) anchorText = `[title: ${titleA}]`;
      else if (imgAlt) anchorText = `[img alt: ${imgAlt}]`;
    }
    const hasEmptyAnchor = anchorText.length === 0;

    let resolvedUrl = rawHref;
    let type: 'internal' | 'external' | 'other' = 'other';
    if (
      rawHref.startsWith('#') ||
      rawHref.startsWith('mailto:') ||
      rawHref.startsWith('tel:') ||
      rawHref.startsWith('javascript:')
    ) {
      otherCount += 1;
    } else {
      try {
        const parsed = new URL(rawHref, pageUrl);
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
          otherCount += 1;
        }
      } catch {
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
      if (!hasNoopener) targetBlankWithoutNoopenerCount += 1;
    }

    linksList.push({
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

  const links: LinkAnalysis = {
    total: linksList.length,
    internalCount,
    externalCount,
    otherCount,
    nofollowCount,
    sponsoredCount,
    ugcCount,
    emptyAnchorCount,
    targetBlankCount,
    targetBlankWithoutNoopenerCount,
    links: linksList,
    limitationsNote:
      'Client-side link inspection reads DOM attributes only. It cannot verify whether a URL is indexed by search engines or whether a link passes ranking authority.',
  };

  // 5. Technical
  const getMeta = (sel: string) => {
    const v = doc.querySelector(sel)?.getAttribute('content')?.trim();
    return v && v.length > 0 ? v : null;
  };
  let protocol = 'unknown:';
  try {
    protocol = new URL(pageUrl).protocol;
  } catch {
    protocol = 'unknown:';
  }
  const normalizeCmp = (u: string) => {
    try {
      const p = new URL(u);
      p.hash = '';
      return `${p.origin.toLowerCase()}${p.pathname.replace(/\/+$/, '') || '/'}${p.search}`;
    } catch {
      return u.trim();
    }
  };

  const structuredData: TechnicalAnalysis['structuredData'] = [];
  const jsonLdScripts = Array.from(doc.querySelectorAll('script[type="application/ld+json" i]'));
  for (const s of jsonLdScripts) {
    const raw = (s.textContent ?? '').trim();
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      const types: string[] = [];
      const visit = (n: unknown) => {
        if (!n || typeof n !== 'object') return;
        if (Array.isArray(n)) {
          n.forEach(visit);
          return;
        }
        const o = n as Record<string, unknown>;
        if (typeof o['@type'] === 'string') types.push(o['@type']);
        else if (Array.isArray(o['@type'])) {
          o['@type'].forEach((t) => {
            if (typeof t === 'string') types.push(t);
          });
        }
        if (Array.isArray(o['@graph'])) o['@graph'].forEach(visit);
      };
      visit(parsed);
      structuredData.push({
        format: 'JSON-LD',
        types: types.length > 0 ? Array.from(new Set(types)) : ['Unknown Schema'],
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

  const microEls = Array.from(doc.querySelectorAll('[itemscope][itemtype]'));
  if (microEls.length > 0) {
    structuredData.push({
      format: 'Microdata',
      types: Array.from(
        new Set(microEls.map((e) => e.getAttribute('itemtype')?.trim() || 'Microdata'))
      ),
    });
  }

  const ogTitle = getMeta('meta[property="og:title" i]');
  const ogDesc = getMeta('meta[property="og:description" i]');
  const ogImg = getMeta('meta[property="og:image" i]');
  const ogUrl = getMeta('meta[property="og:url" i]');
  const ogType = getMeta('meta[property="og:type" i]');

  const twCard = getMeta('meta[name="twitter:card" i]');
  const twTitle = getMeta('meta[name="twitter:title" i]');
  const twDesc = getMeta('meta[name="twitter:description" i]');
  const twImg = getMeta('meta[name="twitter:image" i]');

  const technical: TechnicalAnalysis = {
    isHttps: protocol === 'https:',
    protocol,
    canonical,
    canonicalMatchesUrl: canonical ? normalizeCmp(canonical) === normalizeCmp(pageUrl) : false,
    hasViewport: Boolean(getMeta('meta[name="viewport" i]')),
    viewportContent: getMeta('meta[name="viewport" i]'),
    robotsMeta: robots,
    xRobotsTagNote:
      'X-Robots-Tag HTTP response headers cannot be inspected from a client-side DOM script; only <meta name="robots"> is checked.',
    htmlLang: lang,
    structuredData,
    hasStructuredData: structuredData.length > 0,
    openGraph: {
      title: ogTitle,
      description: ogDesc,
      image: ogImg,
      url: ogUrl,
      type: ogType,
      presentCount: [ogTitle, ogDesc, ogImg, ogUrl, ogType].filter(Boolean).length,
    },
    twitterCard: {
      card: twCard,
      title: twTitle,
      description: twDesc,
      image: twImg,
      presentCount: [twCard, twTitle, twDesc, twImg].filter(Boolean).length,
    },
  };

  return { url: pageUrl, metadata, headings, images, links, technical };
}

/**
 * Executes SEO audit on the currently active Chrome tab and stores the latest result in chrome.storage.local.
 */
export async function auditActiveTab(): Promise<ActiveTabAuditOutcome> {
  if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.scripting) {
    return {
      ok: false,
      errorTitle: 'Extension APIs unavailable',
      errorMessage:
        'Chrome extension APIs are not available in this context. Load the built dist/ folder in Chrome.',
    };
  }

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) {
      return {
        ok: false,
        errorTitle: 'No active tab found',
        errorMessage: 'Open a webpage in Chrome and click Rescan.',
      };
    }

    if (isRestrictedUrl(tab.url)) {
      return {
        ok: false,
        isRestrictedPage: true,
        errorTitle: 'Chrome Restricted Page',
        errorMessage:
          'MWT SEO Lens cannot analyze internal browser pages (chrome://, edge://, about:, or Chrome Web Store). Navigate to a standard http:// or https:// webpage.',
      };
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: collectPageAuditDataInTab,
    });

    const data = results?.[0]?.result;
    if (!data) {
      return {
        ok: false,
        errorTitle: 'Could not read page DOM',
        errorMessage: 'The page did not return DOM data. Try refreshing the tab and scanning again.',
      };
    }

    const scoring = calculateSeoScore({
      metadata: data.metadata,
      headings: data.headings,
      images: data.images,
      links: data.links,
      technical: data.technical,
    });

    const report: SeoAuditReport = {
      url: data.url,
      title: data.metadata.title ?? tab.title ?? data.url,
      auditedAt: new Date().toISOString(),
      extensionVersion: EXTENSION_VERSION,
      metadata: data.metadata,
      headings: data.headings,
      images: data.images,
      links: data.links,
      technical: data.technical,
      scoring,
    };

    if (chrome.storage?.local) {
      await chrome.storage.local.set({ mwtLastAuditReport: report });
    }

    return { ok: true, report };
  } catch (err) {
    return {
      ok: false,
      errorTitle: 'Scan failed',
      errorMessage: err instanceof Error ? err.message : 'An unexpected error occurred during scan.',
    };
  }
}
