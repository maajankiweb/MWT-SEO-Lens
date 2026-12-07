# MWT SEO Lens — Chrome Extension

**Tagline:** Understand Your Website. Improve Your SEO.  
**Agency:** [Maajanki Web Tech](https://maajankiwebtech.com/)  
**Standard:** Google Chrome Manifest V3 (React + TypeScript + Vite + Tailwind CSS)

## Features
- **Overview Dashboard**: Circular SEO score indicator (0–100), transparent weighted category breakdown, passed checks, and prioritized High/Medium/Low recommendations.
- **On-Page SEO**: Meta tag analyzer, H1–H6 heading hierarchy & empty-heading detector, image alt/dimension analyzer, and technical/social/JSON-LD analyzer.
- **Links Analysis**: Internal/external classification, anchor text, `nofollow`, `sponsored`, `ugc`, `target="_blank"` security hygiene, and search/filter controls.
- **Reports**: Local PDF export (`jsPDF`), sanitized JSON export, and printable HTML report (`report.html`).
- **Privacy-First**: 100% local DOM analysis. No remote scripts, no `eval()`, no browsing history collection.

## Development & Build

```bash
# 1. Install dependencies
npm install

# 2. Run automated tests
npm test

# 3. Build production extension to dist/
npm run build

# 4. Create Chrome Web Store upload ZIP (mwt-seo-lens-v1.0.0.zip)
npm run zip
```

## Load Unpacked in Google Chrome
1. Run `npm run build`.
2. Open `chrome://extensions/` in Google Chrome.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the `dist/` folder.
5. Open any `http://` or `https://` webpage and click the **MWT SEO Lens** icon.

## Project Structure
- `src/analyzer/` — Modular SEO analyzers (`metadataAnalyzer.ts`, `headingAnalyzer.ts`, `imageAnalyzer.ts`, `linkAnalyzer.ts`, `technicalAnalyzer.ts`, `scoring.ts`, `seoAnalyzer.ts`)
- `src/chrome/` — Safe MV3 active-tab DOM audit runner & restricted-page guard
- `src/popup/` — 390px glassmorphism React popup
- `src/pages/` — Overview, On-Page SEO, Links Analysis, and Reports views
- `src/reports/` — Local PDF exporter, JSON exporter, and printable report page
- `src/background/` — Minimal MV3 service worker
- `public/icons/` — Custom 16x16, 48x48, and 128x128 PNG icons
- `website/` — Landing page & privacy policy HTML pages
- `store-listing/` — Chrome Web Store listing copy & submission checklist
