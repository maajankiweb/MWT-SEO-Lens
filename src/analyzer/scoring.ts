import type {
  CategoryScore,
  HeadingAnalysis,
  ImageAnalysis,
  LinkAnalysis,
  MetadataAnalysis,
  PassedCheck,
  ScoringResult,
  SeoIssue,
  TechnicalAnalysis,
} from '../types/seo';

function roundPoints(val: number): number {
  return Math.round(val * 10) / 10;
}

function getHealthLabel(score: number): ScoringResult['healthLabel'] {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Needs Improvement';
  return 'Poor';
}

/**
 * Computes transparent, weighted SEO scores, passed checks, and prioritized recommendations.
 * Note: This score measures on-page technical & structural best practices and does NOT represent Google's ranking algorithm.
 */
export function calculateSeoScore(params: {
  metadata: MetadataAnalysis;
  headings: HeadingAnalysis;
  images: ImageAnalysis;
  links: LinkAnalysis;
  technical: TechnicalAnalysis;
}): ScoringResult {
  const { metadata, headings, images, links, technical } = params;
  const issues: SeoIssue[] = [];
  const passedChecks: PassedCheck[] = [];
  const categories: CategoryScore[] = [];

  // 1. Metadata (20 points)
  let metaEarned = 0;
  if (metadata.hasTitle) {
    metaEarned += 6;
    if (metadata.titleLength >= 30 && metadata.titleLength <= 60) {
      metaEarned += 2;
      passedChecks.push({
        id: 'meta-title-optimal',
        title: 'Title tag length is optimal',
        category: 'metadata',
        detail: `${metadata.titleLength} characters (recommended: 30–60).`,
      });
    } else {
      metaEarned += 1;
      issues.push({
        id: 'meta-title-length',
        title:
          metadata.titleLength < 30 ? 'Title tag is too short' : 'Title tag may be truncated in SERPs',
        category: 'metadata',
        severity: 'Medium',
        whyItMatters:
          'Search engines typically display 50–60 characters of a title tag. Very short titles miss keyword context, while overly long titles get truncated.',
        recommendation:
          'Refine your <title> tag to 30–60 characters with the primary topic near the beginning.',
        affectedElement: `<title>${metadata.title}</title> (${metadata.titleLength} chars)`,
      });
    }
  } else {
    issues.push({
      id: 'meta-title-missing',
      title: 'Missing <title> tag',
      category: 'metadata',
      severity: 'High',
      whyItMatters:
        'The title tag is one of the strongest on-page relevance signals and serves as the clickable headline in search results and browser tabs.',
      recommendation: 'Add a unique, descriptive <title> tag between 30 and 60 characters in <head>.',
    });
  }

  if (metadata.hasDescription) {
    metaEarned += 6;
    if (metadata.descriptionLength >= 120 && metadata.descriptionLength <= 160) {
      metaEarned += 2;
      passedChecks.push({
        id: 'meta-desc-optimal',
        title: 'Meta description length is optimal',
        category: 'metadata',
        detail: `${metadata.descriptionLength} characters (recommended: 120–160).`,
      });
    } else {
      metaEarned += 1;
      issues.push({
        id: 'meta-desc-length',
        title:
          metadata.descriptionLength < 120
            ? 'Meta description is shorter than recommended'
            : 'Meta description may be truncated in SERPs',
        category: 'metadata',
        severity: 'Low',
        whyItMatters:
          'A well-sized meta description improves click-through rate by giving searchers a clear summary without cutoffs.',
        recommendation: 'Aim for 120–160 characters summarizing the page value proposition.',
        affectedElement: `${metadata.descriptionLength} characters`,
      });
    }
  } else {
    issues.push({
      id: 'meta-desc-missing',
      title: 'Missing meta description',
      category: 'metadata',
      severity: 'High',
      whyItMatters:
        'Without a meta description, search engines generate snippets from arbitrary page text, which often reduces click-through rates.',
      recommendation:
        'Add <meta name="description" content="..."> with a compelling 120–160 character summary.',
    });
  }

  if (metadata.hasLang) {
    metaEarned += 2;
    passedChecks.push({
      id: 'meta-lang',
      title: 'HTML language attribute declared',
      category: 'metadata',
      detail: `lang="${metadata.lang}"`,
    });
  } else {
    issues.push({
      id: 'meta-lang-missing',
      title: 'Missing HTML lang attribute',
      category: 'metadata',
      severity: 'Medium',
      whyItMatters:
        'The lang attribute helps screen readers pronounce content accurately and assists search engines with language targeting.',
      recommendation: 'Add a valid language code to the root element, e.g., <html lang="en">.',
    });
  }

  if (metadata.hasCharset) {
    metaEarned += 2;
    passedChecks.push({
      id: 'meta-charset',
      title: 'Character encoding declared',
      category: 'metadata',
      detail: `Charset: ${metadata.charset}`,
    });
  } else {
    issues.push({
      id: 'meta-charset-missing',
      title: 'Missing character encoding declaration',
      category: 'metadata',
      severity: 'Low',
      whyItMatters:
        'Declaring UTF-8 prevents character rendering glitches across browsers and international text.',
      recommendation: 'Include <meta charset="UTF-8"> as the first element inside <head>.',
    });
  }

  categories.push({
    key: 'metadata',
    label: 'Metadata',
    maxPoints: 20,
    earnedPoints: roundPoints(metaEarned),
    applicable: true,
    percentage: Math.round((metaEarned / 20) * 100),
  });

  // 2. Heading Structure (15 points)
  let headingEarned = 0;
  if (!headings.missingH1) {
    headingEarned += 6;
    if (!headings.multipleH1) {
      headingEarned += 4;
      passedChecks.push({
        id: 'heading-single-h1',
        title: 'Single H1 heading present',
        category: 'headings',
        detail: `H1: "${headings.headings.find((h) => h.level === 1)?.text ?? ''}"`,
      });
    } else {
      issues.push({
        id: 'heading-multiple-h1',
        title: `Multiple H1 tags detected (${headings.counts.h1})`,
        category: 'headings',
        severity: 'Medium',
        whyItMatters:
          'Multiple H1 tags can dilute the primary topical focus and confuse assistive navigation landmarks.',
        recommendation: 'Keep one primary H1 for the main page title and use H2–H6 for subsections.',
        affectedElement: `${headings.counts.h1} H1 elements found`,
      });
    }
  } else {
    issues.push({
      id: 'heading-missing-h1',
      title: 'Missing H1 heading',
      category: 'headings',
      severity: 'High',
      whyItMatters:
        'The H1 tag communicates the main subject of the page to both users and search engine crawlers.',
      recommendation: 'Add a single descriptive <h1> tag near the top of the main content.',
    });
  }

  if (headings.emptyHeadingsCount === 0) {
    headingEarned += 3;
    if (headings.total > 0) {
      passedChecks.push({
        id: 'heading-non-empty',
        title: 'All headings contain text',
        category: 'headings',
        detail: `${headings.total} headings inspected with no empty tags.`,
      });
    }
  } else {
    issues.push({
      id: 'heading-empty',
      title: `${headings.emptyHeadingsCount} empty heading tag(s) found`,
      category: 'headings',
      severity: 'Medium',
      whyItMatters:
        'Empty heading elements create confusing navigation stops for screen readers and add noise to document outlines.',
      recommendation: 'Remove unused heading tags or provide meaningful text content.',
      affectedElement: `${headings.emptyHeadingsCount} empty heading(s)`,
    });
  }

  if (headings.hierarchyIssues.length === 0 && headings.total > 0) {
    headingEarned += 2;
    passedChecks.push({
      id: 'heading-hierarchy',
      title: 'Logical heading hierarchy',
      category: 'headings',
      detail: 'No skipped heading levels detected.',
    });
  } else if (headings.hierarchyIssues.length > 0) {
    issues.push({
      id: 'heading-hierarchy-skip',
      title: 'Heading hierarchy skips levels',
      category: 'headings',
      severity: 'Low',
      whyItMatters:
        'Sequential headings (H1 -> H2 -> H3) improve accessibility and help crawlers parse content structure.',
      recommendation:
        'Avoid jumping directly from H1 to H3 or H2 to H4; use CSS classes for visual sizing instead.',
      affectedElement: headings.hierarchyIssues[0],
    });
  }

  categories.push({
    key: 'headings',
    label: 'Heading Structure',
    maxPoints: 15,
    earnedPoints: roundPoints(headingEarned),
    applicable: true,
    percentage: Math.round((headingEarned / 15) * 100),
  });

  // 3. Image Optimization (15 points — N/A if 0 images)
  if (images.total === 0) {
    categories.push({
      key: 'images',
      label: 'Image Optimization',
      maxPoints: 15,
      earnedPoints: 0,
      applicable: false,
      percentage: null,
      notes: 'No <img> elements found on this page (Not Applicable).',
    });
  } else {
    const nonMissingRatio = (images.total - images.missingAlt) / images.total;
    const altPoints = nonMissingRatio * 12;
    const dimPoints = (images.withDimensions / images.total) * 3;
    const imgEarned = altPoints + dimPoints;

    if (images.missingAlt === 0 && images.emptyAlt === 0) {
      passedChecks.push({
        id: 'images-alt-complete',
        title: 'All images have descriptive alt text',
        category: 'images',
        detail: `${images.withAlt}/${images.total} images include non-empty alt attributes.`,
      });
    } else {
      if (images.missingAlt > 0) {
        issues.push({
          id: 'images-missing-alt',
          title: `${images.missingAlt} image(s) missing alt attribute`,
          category: 'images',
          severity: 'High',
          whyItMatters:
            'Missing alt attributes hurt screen reader accessibility and prevent search engines from understanding image context.',
          recommendation:
            'Add concise, descriptive alt="..." text to informative images, or alt="" for purely decorative graphics.',
          affectedElement: images.problematicImages
            .filter((i) => i.altStatus === 'missing')
            .slice(0, 2)
            .map((i) => i.src)
            .join(', '),
        });
      }
      if (images.emptyAlt > 0) {
        issues.push({
          id: 'images-empty-alt',
          title: `${images.emptyAlt} image(s) have empty alt="" attribute`,
          category: 'images',
          severity: 'Low',
          whyItMatters:
            'Empty alt="" is valid for decorative icons, but if used on content images it removes valuable image-search and accessibility context.',
          recommendation:
            'Verify these images are purely decorative; otherwise add descriptive alt text.',
          affectedElement: images.problematicImages
            .filter((i) => i.altStatus === 'empty')
            .slice(0, 2)
            .map((i) => i.src)
            .join(', '),
        });
      }
    }

    if (images.withDimensions === images.total) {
      passedChecks.push({
        id: 'images-dimensions',
        title: 'Image dimensions available',
        category: 'images',
        detail: `${images.withDimensions}/${images.total} images have explicit or natural dimensions.`,
      });
    } else {
      issues.push({
        id: 'images-missing-dimensions',
        title: 'Some images lack explicit width/height dimensions',
        category: 'images',
        severity: 'Low',
        whyItMatters:
          'Explicit width and height attributes help browsers reserve layout space and reduce Cumulative Layout Shift (CLS).',
        recommendation: 'Include width and height attributes on <img> elements where possible.',
      });
    }

    categories.push({
      key: 'images',
      label: 'Image Optimization',
      maxPoints: 15,
      earnedPoints: roundPoints(imgEarned),
      applicable: true,
      percentage: Math.round((imgEarned / 15) * 100),
    });
  }

  // 4. Links (15 points — N/A if 0 links)
  if (links.total === 0) {
    categories.push({
      key: 'links',
      label: 'Links',
      maxPoints: 15,
      earnedPoints: 0,
      applicable: false,
      percentage: null,
      notes: 'No <a href> links found on this page (Not Applicable).',
    });
  } else {
    const descriptiveRatio = (links.total - links.emptyAnchorCount) / links.total;
    const anchorPoints = descriptiveRatio * 10;
    const blankSafeRatio =
      links.targetBlankCount === 0
        ? 1
        : (links.targetBlankCount - links.targetBlankWithoutNoopenerCount) / links.targetBlankCount;
    const securityPoints = blankSafeRatio * 5;
    const linksEarned = anchorPoints + securityPoints;

    if (links.emptyAnchorCount === 0) {
      passedChecks.push({
        id: 'links-anchor-text',
        title: 'All links have descriptive anchor text',
        category: 'links',
        detail: `${links.total} links checked (${links.internalCount} internal, ${links.externalCount} external).`,
      });
    } else {
      issues.push({
        id: 'links-empty-anchor',
        title: `${links.emptyAnchorCount} link(s) have empty anchor text`,
        category: 'links',
        severity: 'Medium',
        whyItMatters:
          'Links without visible text or aria-label are inaccessible to screen readers and give search engines no anchor context.',
        recommendation:
          'Add descriptive anchor text, an aria-label, or alt text on nested images.',
        affectedElement: links.links
          .filter((l) => l.hasEmptyAnchor)
          .slice(0, 2)
          .map((l) => l.href)
          .join(', '),
      });
    }

    if (links.targetBlankWithoutNoopenerCount > 0) {
      issues.push({
        id: 'links-target-blank-noopener',
        title: `${links.targetBlankWithoutNoopenerCount} target="_blank" link(s) missing rel="noopener"`,
        category: 'links',
        severity: 'Low',
        whyItMatters:
          'Adding rel="noopener noreferrer" on target="_blank" links prevents reverse tabnabbing in older browsers and improves security hygiene.',
        recommendation: 'Add rel="noopener noreferrer" to links that open in a new tab.',
      });
    } else if (links.targetBlankCount > 0) {
      passedChecks.push({
        id: 'links-target-blank-safe',
        title: 'New-tab links use noopener/noreferrer',
        category: 'links',
        detail: `${links.targetBlankCount} target="_blank" links properly secured.`,
      });
    }

    categories.push({
      key: 'links',
      label: 'Links',
      maxPoints: 15,
      earnedPoints: roundPoints(linksEarned),
      applicable: true,
      percentage: Math.round((linksEarned / 15) * 100),
    });
  }

  // 5. Technical SEO (20 points)
  let techEarned = 0;
  if (technical.isHttps) {
    techEarned += 6;
    passedChecks.push({
      id: 'tech-https',
      title: 'HTTPS encryption active',
      category: 'technical',
      detail: 'Page is served over HTTPS.',
    });
  } else {
    issues.push({
      id: 'tech-no-https',
      title: 'Page is not served over HTTPS',
      category: 'technical',
      severity: 'High',
      whyItMatters:
        'HTTPS protects user privacy, prevents browser security warnings, and is a baseline requirement for modern web trust.',
      recommendation: 'Install an SSL/TLS certificate and redirect all HTTP traffic to HTTPS.',
      affectedElement: technical.protocol,
    });
  }

  if (technical.canonical) {
    techEarned += 5;
    passedChecks.push({
      id: 'tech-canonical',
      title: 'Canonical URL specified',
      category: 'technical',
      detail: technical.canonical,
    });
  } else {
    issues.push({
      id: 'tech-canonical-missing',
      title: 'Missing canonical link tag',
      category: 'technical',
      severity: 'Medium',
      whyItMatters:
        'Canonical tags help consolidate duplicate or parameterized URLs to a single preferred URL.',
      recommendation: 'Add <link rel="canonical" href="https://..."> inside <head>.',
    });
  }

  if (technical.hasViewport) {
    techEarned += 5;
    passedChecks.push({
      id: 'tech-viewport',
      title: 'Mobile viewport meta tag configured',
      category: 'technical',
      detail: technical.viewportContent ?? '',
    });
  } else {
    issues.push({
      id: 'tech-viewport-missing',
      title: 'Missing viewport meta tag',
      category: 'technical',
      severity: 'High',
      whyItMatters:
        'Without a responsive viewport tag, mobile browsers render desktop layouts zoomed out, hurting mobile usability.',
      recommendation:
        'Add <meta name="viewport" content="width=device-width, initial-scale=1"> inside <head>.',
    });
  }

  if (!metadata.isNoindex) {
    techEarned += 4;
    passedChecks.push({
      id: 'tech-indexable',
      title: 'No noindex meta directive detected',
      category: 'technical',
      detail: metadata.robots ? `robots="${metadata.robots}"` : 'Default indexable behavior.',
    });
  } else {
    issues.push({
      id: 'tech-noindex',
      title: 'Page has a noindex meta robots directive',
      category: 'technical',
      severity: 'High',
      whyItMatters:
        'The noindex directive instructs search engines not to include this URL in search results. Verify this is intentional.',
      recommendation:
        'Remove "noindex" from <meta name="robots"> if this page is meant to appear in search results.',
      affectedElement: metadata.robots ?? undefined,
    });
  }

  categories.push({
    key: 'technical',
    label: 'Technical SEO',
    maxPoints: 20,
    earnedPoints: roundPoints(techEarned),
    applicable: true,
    percentage: Math.round((techEarned / 20) * 100),
  });

  // 6. Social Metadata & Structured Data (15 points)
  let socialEarned = 0;
  if (technical.openGraph.presentCount >= 4) {
    socialEarned += 6;
    passedChecks.push({
      id: 'social-og',
      title: 'Open Graph metadata configured',
      category: 'socialSchema',
      detail: `${technical.openGraph.presentCount}/5 core Open Graph tags present.`,
    });
  } else if (technical.openGraph.presentCount >= 1) {
    socialEarned += 3;
    issues.push({
      id: 'social-og-partial',
      title: 'Incomplete Open Graph metadata',
      category: 'socialSchema',
      severity: 'Low',
      whyItMatters:
        'Complete Open Graph tags (og:title, og:description, og:image, og:url, og:type) ensure rich previews when shared on social platforms.',
      recommendation: 'Add the remaining core Open Graph meta tags in <head>.',
      affectedElement: `${technical.openGraph.presentCount}/5 Open Graph tags present`,
    });
  } else {
    issues.push({
      id: 'social-og-missing',
      title: 'Missing Open Graph metadata',
      category: 'socialSchema',
      severity: 'Low',
      whyItMatters:
        'Open Graph tags control how your URL renders on LinkedIn, Facebook, WhatsApp, and Slack.',
      recommendation: 'Add og:title, og:description, og:image, og:url, and og:type meta tags.',
    });
  }

  if (technical.twitterCard.presentCount >= 3) {
    socialEarned += 4;
    passedChecks.push({
      id: 'social-twitter',
      title: 'Twitter / X Card metadata configured',
      category: 'socialSchema',
      detail: `${technical.twitterCard.presentCount}/4 Twitter Card tags present.`,
    });
  } else if (technical.twitterCard.presentCount >= 1) {
    socialEarned += 2;
    issues.push({
      id: 'social-twitter-partial',
      title: 'Incomplete Twitter Card metadata',
      category: 'socialSchema',
      severity: 'Low',
      whyItMatters:
        'Complete Twitter Card tags improve visual presentation when links are shared on X/Twitter.',
      recommendation: 'Include twitter:card, twitter:title, twitter:description, and twitter:image.',
    });
  } else {
    issues.push({
      id: 'social-twitter-missing',
      title: 'Missing Twitter Card metadata',
      category: 'socialSchema',
      severity: 'Low',
      whyItMatters:
        'Twitter Card tags ensure predictable link previews on X/Twitter.',
      recommendation: 'Add <meta name="twitter:card" content="summary_large_image"> and related tags.',
    });
  }

  if (technical.hasStructuredData) {
    const hasInvalid = technical.structuredData.some((s) => s.types.includes('Invalid JSON-LD'));
    if (hasInvalid) {
      socialEarned += 2;
      issues.push({
        id: 'schema-invalid',
        title: 'Invalid JSON-LD structured data detected',
        category: 'socialSchema',
        severity: 'Medium',
        whyItMatters:
          'Malformed JSON-LD prevents search engines from parsing your schema markup for rich results.',
        recommendation: 'Validate your JSON-LD script block syntax and fix JSON formatting errors.',
      });
    } else {
      socialEarned += 5;
      passedChecks.push({
        id: 'schema-valid',
        title: 'Structured data detected',
        category: 'socialSchema',
        detail: technical.structuredData
          .map((s) => `${s.format}: ${s.types.join(', ')}`)
          .join(' | '),
      });
    }
  } else {
    issues.push({
      id: 'schema-missing',
      title: 'No structured data (JSON-LD / Microdata) found',
      category: 'socialSchema',
      severity: 'Medium',
      whyItMatters:
        'Schema.org structured data helps search engines and AI answer engines understand entities, articles, products, and organizations.',
      recommendation:
        'Add relevant Schema.org JSON-LD markup (e.g., Organization, WebPage, Article, Product).',
    });
  }

  categories.push({
    key: 'socialSchema',
    label: 'Social & Structured Data',
    maxPoints: 15,
    earnedPoints: roundPoints(socialEarned),
    applicable: true,
    percentage: Math.round((socialEarned / 15) * 100),
  });

  // Sort issues by severity: High -> Medium -> Low
  const severityOrder: Record<SeoIssue['severity'], number> = {
    High: 0,
    Medium: 1,
    Low: 2,
  };
  issues.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  const totalEarnedPoints = roundPoints(
    categories.reduce((acc, c) => (c.applicable ? acc + c.earnedPoints : acc), 0)
  );
  const totalApplicablePoints = categories.reduce(
    (acc, c) => (c.applicable ? acc + c.maxPoints : acc),
    0
  );

  const overallScore =
    totalApplicablePoints > 0
      ? Math.round((totalEarnedPoints / totalApplicablePoints) * 100)
      : 0;

  return {
    overallScore,
    healthLabel: getHealthLabel(overallScore),
    categories,
    passedChecks,
    issues,
    totalEarnedPoints,
    totalApplicablePoints,
    methodologyNote:
      'Score is calculated transparently from applicable on-page checks (Metadata 20, Headings 15, Images 15, Links 15, Technical 20, Social & Schema 15). Non-applicable categories (e.g., 0 images) are excluded from the denominator. This is a diagnostic checklist score, not a Google ranking factor.',
  };
}
