# Chrome Web Store Listing — MWT SEO Lens

## Extension Name
**MWT SEO Lens**

## Short Description (Max 132 chars)
Understand Your Website. Improve Your SEO. Instant on-page SEO audit, meta, headings, images, links & PDF/JSON reports.

## Detailed Description
**MWT SEO Lens** by **Maajanki Web Tech** is a fast, privacy-first, Manifest V3 Chrome extension that helps website owners, SEO professionals, developers, and digital marketers inspect on-page SEO directly in Google Chrome.

### Key Features
- **Overview & Transparent Diagnostic Score (0–100)**: Circular progress indicator, overall SEO health, passed checks, prioritized issues, and transparent category weighting (Metadata 20, Headings 15, Images 15, Links 15, Technical 20, Social & Schema 15). Non-applicable categories are excluded cleanly.
- **Meta Tag Analyzer**: Title & character count, meta description & character count, meta robots, canonical URL, HTML `lang`, and charset detection.
- **Heading Structure Analyzer**: H1–H6 counts, missing/multiple H1 alerts, empty heading detection, and full heading hierarchy outline.
- **Image SEO Analyzer**: Total images, alt attribute coverage, missing vs. empty `alt` distinction, image dimensions, and problematic image URLs.
- **Link Analyzer**: Internal vs. external link breakdown, anchor text, `nofollow`, `sponsored`, `ugc`, `target="_blank"` security check, and empty anchor detection.
- **Technical & Social SEO**: HTTPS check, viewport meta, JSON-LD & Microdata structured data, Open Graph, and Twitter Card inspection (with transparent disclosure that HTTP `X-Robots-Tag` headers cannot be read from client-side DOM scripts).
- **Client-Ready Reports**: Download PDF reports, export sanitized JSON audits, or open a print-ready report view.

### Privacy-First by Design
All analysis happens 100% locally in your browser. No browsing history is collected, and no webpage content is transmitted to external servers.

Developed by **Maajanki Web Tech** — https://maajankiwebtech.com/

---

## Single-Purpose Description
MWT SEO Lens has a single purpose: performing on-demand, client-side on-page SEO diagnostics on the active webpage when invoked by the user and exporting the resulting audit report.

## Permission Justifications
1. **`activeTab`**: Required to read the active tab's URL, title, and DOM only after the user clicks the MWT SEO Lens toolbar icon or Rescan button.
2. **`scripting`**: Required to inject the local, read-only DOM inspection function into the active tab upon user invocation.
3. **`storage`**: Required solely to cache the latest audit report locally in `chrome.storage.local` so the Printable Report view (`report.html`) can render it.

## Data Usage Disclosures (Chrome Web Store Privacy Tab)
- **Does this extension collect user data?** No.
- **Browsing history / Web activity / Webpage content transmitted externally?** No. All inspection is performed locally in-memory in the browser.
- **Privacy Policy URL**: `https://maajankiwebtech.com/mwt-seo-lens-privacy-policy`
- **Official Website / Support URL**: `https://maajankiwebtech.com/tools/mwt-seo-lens`

## Required Visual Assets Checklist
- **16x16, 48x48, 128x128 Icons**: Included in `public/icons/` (`icon16.png`, `icon48.png`, `icon128.png`).
- **Store Screenshots (1280x800 or 640x400)**: Capture live screenshots of the 4 extension tabs (Overview, On-Page SEO, Links, Reports) from the loaded unpacked extension in Chrome before uploading to the Chrome Web Store Developer Dashboard.
- **Small Promo Tile (440x280)** *(optional)*: Can be exported from `website/mwt-seo-lens-landing.html` hero mockup.
