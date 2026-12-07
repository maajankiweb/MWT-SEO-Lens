export type Severity = 'High' | 'Medium' | 'Low';

export type CategoryKey =
  | 'metadata'
  | 'headings'
  | 'images'
  | 'links'
  | 'technical'
  | 'socialSchema';

export interface MetadataAnalysis {
  title: string | null;
  titleLength: number;
  hasTitle: boolean;
  description: string | null;
  descriptionLength: number;
  hasDescription: boolean;
  robots: string | null;
  isNoindex: boolean;
  isNofollow: boolean;
  canonical: string | null;
  hasCanonical: boolean;
  lang: string | null;
  hasLang: boolean;
  charset: string | null;
  hasCharset: boolean;
}

export interface HeadingItem {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  tag: string;
  text: string;
  isEmpty: boolean;
  order: number;
}

export interface HeadingAnalysis {
  counts: Record<'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6', number>;
  total: number;
  missingH1: boolean;
  multipleH1: boolean;
  emptyHeadingsCount: number;
  hierarchyIssues: string[];
  headings: HeadingItem[];
}

export interface ImageItem {
  src: string;
  alt: string | null;
  altStatus: 'present' | 'empty' | 'missing';
  width: number | null;
  height: number | null;
  naturalWidth: number | null;
  naturalHeight: number | null;
}

export interface ImageAnalysis {
  total: number;
  withAlt: number;
  missingAlt: number;
  emptyAlt: number;
  withDimensions: number;
  problematicImages: ImageItem[];
  images: ImageItem[];
}

export interface LinkItem {
  href: string;
  resolvedUrl: string;
  anchorText: string;
  hasEmptyAnchor: boolean;
  type: 'internal' | 'external' | 'other';
  nofollow: boolean;
  sponsored: boolean;
  ugc: boolean;
  targetBlank: boolean;
  hasNoopener: boolean;
}

export interface LinkAnalysis {
  total: number;
  internalCount: number;
  externalCount: number;
  otherCount: number;
  nofollowCount: number;
  sponsoredCount: number;
  ugcCount: number;
  emptyAnchorCount: number;
  targetBlankCount: number;
  targetBlankWithoutNoopenerCount: number;
  links: LinkItem[];
  limitationsNote: string;
}

export interface StructuredDataItem {
  format: 'JSON-LD' | 'Microdata';
  types: string[];
  rawPreview?: string;
}

export interface TechnicalAnalysis {
  isHttps: boolean;
  protocol: string;
  canonical: string | null;
  canonicalMatchesUrl: boolean;
  hasViewport: boolean;
  viewportContent: string | null;
  robotsMeta: string | null;
  xRobotsTagNote: string;
  htmlLang: string | null;
  structuredData: StructuredDataItem[];
  hasStructuredData: boolean;
  openGraph: {
    title: string | null;
    description: string | null;
    image: string | null;
    url: string | null;
    type: string | null;
    presentCount: number;
  };
  twitterCard: {
    card: string | null;
    title: string | null;
    description: string | null;
    image: string | null;
    presentCount: number;
  };
}

export interface SeoIssue {
  id: string;
  title: string;
  category: CategoryKey;
  severity: Severity;
  whyItMatters: string;
  recommendation: string;
  affectedElement?: string;
}

export interface PassedCheck {
  id: string;
  title: string;
  category: CategoryKey;
  detail: string;
}

export interface CategoryScore {
  key: CategoryKey;
  label: string;
  maxPoints: number;
  earnedPoints: number;
  applicable: boolean;
  percentage: number | null;
  notes?: string;
}

export interface ScoringResult {
  overallScore: number;
  healthLabel: 'Excellent' | 'Good' | 'Needs Improvement' | 'Poor';
  categories: CategoryScore[];
  passedChecks: PassedCheck[];
  issues: SeoIssue[];
  methodologyNote: string;
  totalEarnedPoints: number;
  totalApplicablePoints: number;
}

export interface SeoAuditReport {
  url: string;
  title: string;
  auditedAt: string;
  extensionVersion: string;
  metadata: MetadataAnalysis;
  headings: HeadingAnalysis;
  images: ImageAnalysis;
  links: LinkAnalysis;
  technical: TechnicalAnalysis;
  scoring: ScoringResult;
}
