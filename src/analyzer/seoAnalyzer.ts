import type { SeoAuditReport } from '../types/seo';
import { analyzeHeadings } from './headingAnalyzer';
import { analyzeImages } from './imageAnalyzer';
import { analyzeLinks } from './linkAnalyzer';
import { analyzeMetadata } from './metadataAnalyzer';
import { calculateSeoScore } from './scoring';
import { analyzeTechnical } from './technicalAnalyzer';

export const EXTENSION_VERSION = '1.0.0';

/**
 * Runs the complete MWT SEO Lens audit against a DOM Document.
 */
export function runSeoAudit(doc: Document, pageUrl: string): SeoAuditReport {
  const metadata = analyzeMetadata(doc);
  const headings = analyzeHeadings(doc);
  const images = analyzeImages(doc, pageUrl);
  const links = analyzeLinks(doc, pageUrl);
  const technical = analyzeTechnical(doc, pageUrl);
  const scoring = calculateSeoScore({
    metadata,
    headings,
    images,
    links,
    technical,
  });

  return {
    url: pageUrl,
    title: metadata.title ?? pageUrl,
    auditedAt: new Date().toISOString(),
    extensionVersion: EXTENSION_VERSION,
    metadata,
    headings,
    images,
    links,
    technical,
    scoring,
  };
}
