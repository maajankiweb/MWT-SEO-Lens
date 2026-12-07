import { describe, expect, it } from 'vitest';
import { runSeoAudit } from '../seoAnalyzer';
import { isRestrictedUrl } from '../../chrome/tabAudit';
import { buildJsonReportString } from '../../reports/jsonExporter';

function makeDoc(html: string): Document {
  const parser = new DOMParser();
  return parser.parseFromString(html, 'text/html');
}

describe('MWT SEO Lens Analyzer Suite', () => {
  it('scores a well-optimized normal HTML page highly', () => {
    const doc = makeDoc(`
      <!doctype html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Maajanki Web Tech — Digital Marketing &amp; SEO Services</title>
          <meta name="description" content="Maajanki Web Tech provides technical SEO audits, high-converting web development, and measurable organic growth strategies for modern businesses." />
          <link rel="canonical" href="https://maajankiwebtech.com/" />
          <meta property="og:title" content="Maajanki Web Tech" />
          <meta property="og:description" content="Digital agency" />
          <meta property="og:image" content="https://maajankiwebtech.com/og.png" />
          <meta property="og:url" content="https://maajankiwebtech.com/" />
          <meta property="og:type" content="website" />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content="Maajanki Web Tech" />
          <meta name="twitter:description" content="Digital agency" />
          <meta name="twitter:image" content="https://maajankiwebtech.com/tw.png" />
          <script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Maajanki Web Tech"}</script>
        </head>
        <body>
          <h1>Grow Your Business With Technical SEO</h1>
          <h2>Our Services</h2>
          <img src="/hero.png" alt="SEO analytics dashboard" width="800" height="450" />
          <a href="/services">Explore SEO Services</a>
          <a href="https://developers.google.com/search" target="_blank" rel="noopener noreferrer">Google Search Docs</a>
        </body>
      </html>
    `);

    const report = runSeoAudit(doc, 'https://maajankiwebtech.com/');
    expect(report.scoring.overallScore).toBe(100);
    expect(report.scoring.healthLabel).toBe('Excellent');
    expect(report.scoring.issues.length).toBe(0);
    expect(report.technical.structuredData[0].types).toContain('Organization');
  });

  it('detects missing metadata, missing H1, missing canonical, HTTP, and noindex', () => {
    const doc = makeDoc(`
      <html>
        <head>
          <meta name="robots" content="noindex, nofollow" />
        </head>
        <body>
          <h2>Subheading without H1</h2>
          <p>Content only</p>
        </body>
      </html>
    `);

    const report = runSeoAudit(doc, 'http://example.com/test');
    expect(report.metadata.hasTitle).toBe(false);
    expect(report.metadata.hasDescription).toBe(false);
    expect(report.metadata.isNoindex).toBe(true);
    expect(report.metadata.hasCanonical).toBe(false);
    expect(report.headings.missingH1).toBe(true);
    expect(report.technical.isHttps).toBe(false);

    const issueIds = report.scoring.issues.map((i) => i.id);
    expect(issueIds).toContain('meta-title-missing');
    expect(issueIds).toContain('meta-desc-missing');
    expect(issueIds).toContain('heading-missing-h1');
    expect(issueIds).toContain('tech-no-https');
    expect(issueIds).toContain('tech-noindex');
    expect(issueIds).toContain('tech-canonical-missing');
  });

  it('handles pages with 0 images and 0 links as N/A without penalizing score', () => {
    const doc = makeDoc(`
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Clean Minimalist App Shell Page Title</title>
          <meta name="description" content="This is a clean, well-formed meta description that sits comfortably inside the ideal 120 to 160 character window for search engine snippets." />
          <link rel="canonical" href="https://app.example.com/" />
        </head>
        <body>
          <h1>Minimalist App</h1>
        </body>
      </html>
    `);

    const report = runSeoAudit(doc, 'https://app.example.com/');
    const imgCat = report.scoring.categories.find((c) => c.key === 'images');
    const linkCat = report.scoring.categories.find((c) => c.key === 'links');
    expect(imgCat?.applicable).toBe(false);
    expect(linkCat?.applicable).toBe(false);
    expect(report.scoring.totalApplicablePoints).toBe(70);
  });

  it('detects multiple H1 tags, empty headings, and skipped hierarchy', () => {
    const doc = makeDoc(`
      <html lang="en">
        <head><title>Heading Test Page For SEO Audit</title></head>
        <body>
          <h1>First H1</h1>
          <h1>Second H1</h1>
          <h4>Skipped to H4</h4>
          <h2>   </h2>
        </body>
      </html>
    `);

    const report = runSeoAudit(doc, 'https://example.com/headings');
    expect(report.headings.multipleH1).toBe(true);
    expect(report.headings.counts.h1).toBe(2);
    expect(report.headings.emptyHeadingsCount).toBe(1);
    expect(report.headings.hierarchyIssues.length).toBeGreaterThan(0);
  });

  it('distinguishes missing alt attributes from empty alt="" attributes', () => {
    const doc = makeDoc(`
      <html lang="en">
        <head><title>Image SEO Audit Page Example</title></head>
        <body>
          <h1>Gallery</h1>
          <img src="/a.jpg" alt="Product photo" width="300" height="200" />
          <img src="/b.jpg" />
          <img src="/c.jpg" alt="" />
        </body>
      </html>
    `);

    const report = runSeoAudit(doc, 'https://example.com/gallery');
    expect(report.images.total).toBe(3);
    expect(report.images.withAlt).toBe(1);
    expect(report.images.missingAlt).toBe(1);
    expect(report.images.emptyAlt).toBe(1);
    expect(report.images.problematicImages.length).toBe(2);
  });

  it('analyzes large numbers of links and rel attributes accurately', () => {
    const internalLinks = Array.from({ length: 150 }, (_, i) => `<a href="/p/${i}">Item ${i}</a>`).join('');
    const externalLinks = Array.from(
      { length: 100 },
      (_, i) =>
        `<a href="https://partner${i}.com" rel="nofollow sponsored" target="_blank">Partner ${i}</a>`
    ).join('');
    const doc = makeDoc(`
      <html lang="en">
        <head><title>Large Link Directory Page Audit</title></head>
        <body>
          <h1>Directory</h1>
          ${internalLinks}
          ${externalLinks}
          <a href="/empty"></a>
          <a href="https://ugc.example.org" rel="ugc">Forum</a>
        </body>
      </html>
    `);

    const report = runSeoAudit(doc, 'https://shop.example.com/dir');
    expect(report.links.total).toBe(252);
    expect(report.links.internalCount).toBe(151);
    expect(report.links.externalCount).toBe(101);
    expect(report.links.nofollowCount).toBe(100);
    expect(report.links.sponsoredCount).toBe(100);
    expect(report.links.ugcCount).toBe(1);
    expect(report.links.emptyAnchorCount).toBe(1);
    expect(report.links.targetBlankWithoutNoopenerCount).toBe(100);
  });

  it('flags Chrome restricted URLs safely', () => {
    expect(isRestrictedUrl('chrome://extensions')).toBe(true);
    expect(isRestrictedUrl('chromewebstore.google.com')).toBe(false);
    expect(isRestrictedUrl('https://chromewebstore.google.com/detail/xyz')).toBe(true);
    expect(isRestrictedUrl('https://maajankiwebtech.com/')).toBe(false);
  });

  it('sanitizes exported JSON report and includes Maajanki Web Tech attribution', () => {
    const doc = makeDoc(`
      <html lang="en">
        <head><title>Test\u0007Title</title></head>
        <body><h1>Hello</h1></body>
      </html>
    `);
    const report = runSeoAudit(doc, 'https://example.com/');
    report.title = 'Test\u0000Title';
    const jsonStr = buildJsonReportString(report);
    const parsed = JSON.parse(jsonStr);
    expect(parsed.agency.name).toBe('Maajanki Web Tech');
    expect(parsed.agency.website).toBe('https://maajankiwebtech.com/');
    expect(parsed.audit.title).toBe('TestTitle');
  });
});
