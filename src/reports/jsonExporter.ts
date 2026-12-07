import type { SeoAuditReport } from '../types/seo';

/**
 * Sanitizes strings in exported data to strip control characters and unsafe sequences.
 */
function sanitizeString(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim();
}

export function sanitizeReportForExport(report: SeoAuditReport): Record<string, unknown> {
  return {
    tool: 'MWT SEO Lens',
    agency: {
      name: 'Maajanki Web Tech',
      website: 'https://maajankiwebtech.com/',
      tagline: 'Understand Your Website. Improve Your SEO.',
    },
    audit: {
      url: sanitizeString(report.url),
      title: sanitizeString(report.title),
      auditedAt: report.auditedAt,
      extensionVersion: report.extensionVersion,
    },
    scoring: {
      overallScore: report.scoring.overallScore,
      healthLabel: report.scoring.healthLabel,
      totalEarnedPoints: report.scoring.totalEarnedPoints,
      totalApplicablePoints: report.scoring.totalApplicablePoints,
      methodologyNote: report.scoring.methodologyNote,
      categories: report.scoring.categories,
    },
    passedChecks: report.scoring.passedChecks.map((c) => ({
      ...c,
      title: sanitizeString(c.title),
      detail: sanitizeString(c.detail),
    })),
    issues: report.scoring.issues.map((i) => ({
      ...i,
      title: sanitizeString(i.title),
      whyItMatters: sanitizeString(i.whyItMatters),
      recommendation: sanitizeString(i.recommendation),
      affectedElement: i.affectedElement ? sanitizeString(i.affectedElement) : undefined,
    })),
    summary: {
      metadata: report.metadata,
      headings: {
        counts: report.headings.counts,
        total: report.headings.total,
        missingH1: report.headings.missingH1,
        multipleH1: report.headings.multipleH1,
        emptyHeadingsCount: report.headings.emptyHeadingsCount,
        hierarchyIssues: report.headings.hierarchyIssues,
      },
      images: {
        total: report.images.total,
        withAlt: report.images.withAlt,
        missingAlt: report.images.missingAlt,
        emptyAlt: report.images.emptyAlt,
        withDimensions: report.images.withDimensions,
        problematicImages: report.images.problematicImages.slice(0, 50),
      },
      links: {
        total: report.links.total,
        internalCount: report.links.internalCount,
        externalCount: report.links.externalCount,
        otherCount: report.links.otherCount,
        nofollowCount: report.links.nofollowCount,
        sponsoredCount: report.links.sponsoredCount,
        ugcCount: report.links.ugcCount,
        emptyAnchorCount: report.links.emptyAnchorCount,
        targetBlankCount: report.links.targetBlankCount,
        limitationsNote: report.links.limitationsNote,
      },
      technical: report.technical,
    },
  };
}

export function buildJsonReportString(report: SeoAuditReport): string {
  return JSON.stringify(sanitizeReportForExport(report), null, 2);
}

export function downloadJsonReport(report: SeoAuditReport): void {
  const json = buildJsonReportString(report);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const hostname = (() => {
    try {
      return new URL(report.url).hostname.replace(/[^a-z0-9.-]/gi, '_');
    } catch {
      return 'page';
    }
  })();
  const datePart = report.auditedAt.slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mwt-seo-lens-${hostname}-${datePart}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
