# Testing Report — MWT SEO Lens v1.0.0

## Automated Unit & Integration Tests (`npm test`)
Executed with **Vitest + jsdom** (`src/analyzer/__tests__/seoAnalyzer.test.ts`):
- **8 / 8 tests passed**:
  1. **Well-optimized normal HTML page**: Verified 100/100 score, `Excellent` health label, `Organization` JSON-LD extraction, 0 issues.
  2. **Missing metadata, missing H1, HTTP, missing canonical, `noindex`**: Verified High/Medium issue detection (`meta-title-missing`, `meta-desc-missing`, `heading-missing-h1`, `tech-no-https`, `tech-noindex`, `tech-canonical-missing`).
  3. **Zero images & zero links (N/A handling)**: Verified `images` and `links` categories are marked `applicable: false` and excluded from `totalApplicablePoints` (70 instead of 100) without penalizing the page.
  4. **Multiple H1s, empty headings, skipped hierarchy**: Verified `multipleH1`, `emptyHeadingsCount`, and `hierarchyIssues` detection.
  5. **Missing `alt` vs empty `alt=""` attributes**: Verified distinction between missing `alt` (High) and empty `alt=""` (Low) and problematic image URL listing.
  6. **Large link count (252 links)**: Verified internal/external counts, `nofollow`, `sponsored`, `ugc`, empty anchor text, and `target="_blank"` without `noopener`.
  7. **Chrome restricted URLs**: Verified `chrome://extensions` and `https://chromewebstore.google.com/...` are safely blocked before `chrome.scripting.executeScript`.
  8. **Sanitized JSON export**: Verified control characters are stripped and Maajanki Web Tech attribution is included.

## Manifest V3 & Security Verification
- Minimum permissions in `public/manifest.json`: `activeTab`, `scripting`, `storage`.
- No remote hosted executable scripts, no `eval()`, no `unsafe-inline` scripts.
- All analysis runs locally in the browser; no browsing history or page content is transmitted externally.

## Manual Chrome Verification Steps
1. Load `dist/` via `chrome://extensions/` (**Developer mode** → **Load unpacked**).
2. Test on standard HTML, WordPress, e-commerce, and JS-rendered pages (wait for hydration, then click **Rescan**).
3. Test on `chrome://extensions/` to confirm the **Chrome Restricted Page** empty/warning state renders cleanly.
4. Test **Download PDF Report**, **Download JSON**, and **Print Report** in the **Reports** tab.
