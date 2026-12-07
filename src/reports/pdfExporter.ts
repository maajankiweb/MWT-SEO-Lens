import { jsPDF } from 'jspdf';
import type { SeoAuditReport } from '../types/seo';

function cleanText(text: string): string {
  return text.replace(/[\u0000-\u001F\u007F]/g, ' ').trim();
}

/**
 * Generates and downloads a client-ready PDF report using jsPDF (100% local, no remote scripts).
 */
export function downloadPdfReport(report: SeoAuditReport): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  // Header Banner
  doc.setFillColor(16, 21, 34);
  doc.rect(0, 0, pageWidth, 86, 'F');

  doc.setTextColor(139, 92, 246);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('MAAJANKI WEB TECH', margin, 28);

  doc.setTextColor(248, 250, 252);
  doc.setFontSize(18);
  doc.text('MWT SEO Lens — On-Page SEO Audit Report', margin, 50);

  doc.setTextColor(34, 211, 238);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Understand Your Website. Improve Your SEO.  |  https://maajankiwebtech.com/', margin, 68);

  y = 110;

  // Audit Metadata Box
  doc.setFillColor(245, 247, 252);
  doc.roundedRect(margin, y, contentWidth, 68, 6, 6, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Audited URL:', margin + 12, y + 20);
  doc.setFont('helvetica', 'normal');
  const urlLines = doc.splitTextToSize(cleanText(report.url), contentWidth - 110);
  doc.text(urlLines.slice(0, 2), margin + 90, y + 20);

  doc.setFont('helvetica', 'bold');
  doc.text('Page Title:', margin + 12, y + 40);
  doc.setFont('helvetica', 'normal');
  const titleLines = doc.splitTextToSize(cleanText(report.title), contentWidth - 110);
  doc.text(titleLines[0] ?? '', margin + 90, y + 40);

  doc.setFont('helvetica', 'bold');
  doc.text('Audit Date:', margin + 12, y + 56);
  doc.setFont('helvetica', 'normal');
  doc.text(new Date(report.auditedAt).toLocaleString(), margin + 90, y + 56);

  y += 88;

  // Overall Score Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(16, 21, 34);
  doc.text(
    `Overall Diagnostic Score: ${report.scoring.overallScore}/100 (${report.scoring.healthLabel})`,
    margin,
    y
  );
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const methodLines = doc.splitTextToSize(report.scoring.methodologyNote, contentWidth);
  doc.text(methodLines, margin, y);
  y += methodLines.length * 11 + 14;

  // Category Breakdown
  ensureSpace(120);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(16, 21, 34);
  doc.text('Category Scores', margin, y);
  y += 16;

  doc.setFontSize(9.5);
  for (const cat of report.scoring.categories) {
    ensureSpace(20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(cat.label, margin, y);
    doc.setFont('helvetica', 'normal');
    const scoreText = cat.applicable
      ? `${cat.earnedPoints} / ${cat.maxPoints} (${cat.percentage}%)`
      : 'Not Applicable';
    doc.text(scoreText, pageWidth - margin, y, { align: 'right' });
    y += 16;
  }

  y += 10;

  // Passed Checks
  ensureSpace(60);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(16, 21, 34);
  doc.text(`Passed Checks (${report.scoring.passedChecks.length})`, margin, y);
  y += 16;

  doc.setFontSize(9);
  for (const check of report.scoring.passedChecks) {
    ensureSpace(26);
    doc.setTextColor(5, 150, 105);
    doc.setFont('helvetica', 'bold');
    doc.text(`[PASS] ${cleanText(check.title)}`, margin, y);
    y += 12;
    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'normal');
    const detailLines = doc.splitTextToSize(cleanText(check.detail), contentWidth - 12);
    doc.text(detailLines, margin + 10, y);
    y += detailLines.length * 11 + 6;
  }

  y += 10;

  // Issues & Recommendations
  ensureSpace(60);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(16, 21, 34);
  doc.text(`Issues & Recommendations (${report.scoring.issues.length})`, margin, y);
  y += 16;

  if (report.scoring.issues.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(5, 150, 105);
    doc.text('No critical on-page SEO issues were detected in this scan.', margin, y);
    y += 18;
  } else {
    for (const issue of report.scoring.issues) {
      ensureSpace(64);
      const sevColor =
        issue.severity === 'High'
          ? [220, 38, 38]
          : issue.severity === 'Medium'
            ? [217, 119, 6]
            : [37, 99, 235];

      doc.setTextColor(sevColor[0], sevColor[1], sevColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text(`[${issue.severity.toUpperCase()}] ${cleanText(issue.title)}`, margin, y);
      y += 12;

      doc.setTextColor(51, 65, 85);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);

      const whyLines = doc.splitTextToSize(`Why it matters: ${cleanText(issue.whyItMatters)}`, contentWidth - 10);
      doc.text(whyLines, margin + 8, y);
      y += whyLines.length * 10 + 3;

      const recLines = doc.splitTextToSize(`Recommendation: ${cleanText(issue.recommendation)}`, contentWidth - 10);
      doc.text(recLines, margin + 8, y);
      y += recLines.length * 10 + 3;

      if (issue.affectedElement) {
        const affLines = doc.splitTextToSize(`Affected: ${cleanText(issue.affectedElement)}`, contentWidth - 10);
        doc.setTextColor(100, 116, 139);
        doc.text(affLines, margin + 8, y);
        y += affLines.length * 10 + 3;
      }

      y += 8;
    }
  }

  // Footer CTA
  ensureSpace(60);
  y += 8;
  doc.setFillColor(23, 27, 48);
  doc.roundedRect(margin, y, contentWidth, 46, 6, 6, 'F');
  doc.setTextColor(248, 250, 252);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Need Help Improving Your Website SEO?', margin + 14, y + 19);
  doc.setTextColor(34, 211, 238);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    'Get Professional SEO Assistance from Maajanki Web Tech — https://maajankiwebtech.com/',
    margin + 14,
    y + 34
  );

  const hostname = (() => {
    try {
      return new URL(report.url).hostname.replace(/[^a-z0-9.-]/gi, '_');
    } catch {
      return 'page';
    }
  })();
  const datePart = report.auditedAt.slice(0, 10);
  doc.save(`mwt-seo-lens-report-${hostname}-${datePart}.pdf`);
}
