# MWT SEO Lens — Chrome Extension

**Tagline:** Understand Your Website. Improve Your SEO.  
**Agency:** [Maajanki Web Tech](https://maajankiwebtech.com/)  
**Standard:** Google Chrome Manifest V3 (React + TypeScript + Vite + Tailwind CSS)

---

## Quick Download & Install (No Coding Required)

Users can download and install **MWT SEO Lens** directly from GitHub in under 1 minute:

1. **Download the Extension ZIP:**  
   👉 **[Download MWT SEO Lens v1.0.0 (ZIP)](https://github.com/maajankiweb/MWT-SEO-Lens/raw/main/releases/mwt-seo-lens-v1.0.0.zip)**
2. **Extract (Unzip) the downloaded file** to a folder on your computer (e.g., `mwt-seo-lens`).
3. Open Google Chrome and go to **`chrome://extensions/`**.
4. Turn ON **Developer mode** (toggle switch in the top-right corner).
5. Click **Load unpacked** (top-left) and select the extracted **`mwt-seo-lens`** folder.
6. Pin **MWT SEO Lens** from the Chrome toolbar puzzle icon and click it on any website to run an instant SEO audit!

---

## Features
- **Overview Dashboard**: Circular SEO score indicator (0–100), transparent weighted category breakdown, passed checks, and prioritized High/Medium/Low recommendations.
- **On-Page SEO**: Meta tag analyzer, H1–H6 heading hierarchy & empty-heading detector, image alt/dimension analyzer, and technical/social/JSON-LD analyzer.
- **Links Analysis**: Internal/external classification, anchor text, `nofollow`, `sponsored`, `ugc`, `target="_blank"` security hygiene, and search/filter controls.
- **Reports**: Local PDF export (`jsPDF`), sanitized JSON export, and printable HTML report (`report.html`).
- **Privacy-First**: 100% local DOM analysis. No remote scripts, no `eval()`, no browsing history collection.

---

## For Developers (Build from Source)

```bash
# 1. Install dependencies
npm install

# 2. Run automated tests
npm test

# 3. Build production extension to dist/
npm run build

# 4. Package ZIP into mwt-seo-lens-v1.0.0.zip
npm run zip
```

## Project Structure
- `releases/` — Ready-to-install prebuilt extension ZIP (`mwt-seo-lens-v1.0.0.zip`)
- `src/analyzer/` — Modular SEO analyzers (`metadataAnalyzer.ts`, `headingAnalyzer.ts`, `imageAnalyzer.ts`, `linkAnalyzer.ts`, `technicalAnalyzer.ts`, `scoring.ts`, `seoAnalyzer.ts`)
- `src/chrome/` — Safe MV3 active-tab DOM audit runner & restricted-page guard
- `src/popup/` — 390px glassmorphism React popup
- `src/pages/` — Overview, On-Page SEO, Links Analysis, and Reports views
- `src/reports/` — Local PDF exporter, JSON exporter, and printable report page
- `src/background/` — Minimal MV3 service worker
- `public/icons/` — Custom 16x16, 48x48, and 128x128 PNG icons
- `website/` — Landing page & privacy policy HTML pages
- `store-listing/` — Chrome Web Store listing copy & submission checklist
