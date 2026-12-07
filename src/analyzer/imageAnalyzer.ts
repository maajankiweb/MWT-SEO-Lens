import type { ImageAnalysis, ImageItem } from '../types/seo';

function parseDimension(val: string | null): number | null {
  if (!val) return null;
  const parsed = Number.parseInt(val, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

/**
 * Analyzes <img> elements for alt attributes, dimensions, and problematic URLs.
 */
export function analyzeImages(doc: Document, baseUrl: string): ImageAnalysis {
  const imgElements = Array.from(doc.querySelectorAll('img'));
  const images: ImageItem[] = [];
  const problematicImages: ImageItem[] = [];

  let withAlt = 0;
  let missingAlt = 0;
  let emptyAlt = 0;
  let withDimensions = 0;

  for (const img of imgElements) {
    const rawSrc = img.getAttribute('src') || img.getAttribute('data-src') || '';
    let resolvedSrc = rawSrc.trim();
    if (resolvedSrc && !resolvedSrc.startsWith('data:')) {
      try {
        resolvedSrc = new URL(resolvedSrc, baseUrl).href;
      } catch {
        // Keep raw value if URL resolution fails
      }
    }

    const hasAltAttr = img.hasAttribute('alt');
    const altVal = img.getAttribute('alt');
    const trimmedAlt = altVal !== null ? altVal.trim() : null;

    let altStatus: ImageItem['altStatus'] = 'present';
    if (!hasAltAttr || altVal === null) {
      altStatus = 'missing';
      missingAlt += 1;
    } else if (trimmedAlt === '') {
      altStatus = 'empty';
      emptyAlt += 1;
    } else {
      altStatus = 'present';
      withAlt += 1;
    }

    const attrWidth = parseDimension(img.getAttribute('width'));
    const attrHeight = parseDimension(img.getAttribute('height'));
    const naturalWidth = img.naturalWidth > 0 ? img.naturalWidth : null;
    const naturalHeight = img.naturalHeight > 0 ? img.naturalHeight : null;

    const width = naturalWidth ?? attrWidth;
    const height = naturalHeight ?? attrHeight;
    if (width !== null && height !== null) {
      withDimensions += 1;
    }

    const item: ImageItem = {
      src: resolvedSrc || '(missing src)',
      alt: trimmedAlt,
      altStatus,
      width,
      height,
      naturalWidth,
      naturalHeight,
    };

    images.push(item);
    if (altStatus !== 'present') {
      problematicImages.push(item);
    }
  }

  return {
    total: images.length,
    withAlt,
    missingAlt,
    emptyAlt,
    withDimensions,
    problematicImages,
    images,
  };
}
