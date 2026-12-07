function inspectActivePage() {
  const title = document.title || '';
  const descEl = document.querySelector('meta[name="description"]');
  const description = descEl ? descEl.getAttribute('content') || '' : '';
  const canonicalEl = document.querySelector('link[rel="canonical"]');
  const canonical = canonicalEl ? canonicalEl.getAttribute('href') || '' : '';
  const robotsEl = document.querySelector('meta[name="robots"]');
  const robots = robotsEl ? robotsEl.getAttribute('content') || '' : 'index, follow (default)';
  const h1Count = document.querySelectorAll('h1').length;

  const text = (document.body?.innerText || '').trim();
  const wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0;

  const imgs = Array.from(document.querySelectorAll('img'));
  const imgsWithAlt = imgs.filter((img) => (img.getAttribute('alt') || '').trim().length > 0).length;

  const ogTitle = document.querySelector('meta[property="og:title"]');
  const ogDesc = document.querySelector('meta[property="og:description"]');
  const hasOg = Boolean(ogTitle && ogDesc);

  const currentHost = window.location.hostname;
  const anchors = Array.from(document.querySelectorAll('a[href]'));
  let internal = 0;
  let external = 0;
  let dofollow = 0;
  let nofollow = 0;
  const extDomains = {};

  anchors.forEach((a) => {
    const href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) {
      return;
    }
    try {
      const url = new URL(href, window.location.href);
      const rel = (a.getAttribute('rel') || '').toLowerCase();
      if (rel.includes('nofollow')) {
        nofollow++;
      } else {
        dofollow++;
      }
      if (url.hostname === currentHost) {
        internal++;
      } else {
        external++;
        extDomains[url.hostname] = (extDomains[url.hostname] || 0) + 1;
      }
    } catch {
      // Ignore malformed URLs
    }
  });

  const topExternal = Object.entries(extDomains)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const schemaTypes = [];
  document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
    try {
      const parsed = JSON.parse(s.textContent || '{}');
      const collect = (node) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) {
          node.forEach(collect);
          return;
        }
        if (node['@type']) {
          const t = Array.isArray(node['@type']) ? node['@type'].join(', ') : String(node['@type']);
          schemaTypes.push(t);
        }
        if (Array.isArray(node['@graph'])) node['@graph'].forEach(collect);
      };
      collect(parsed);
    } catch {
      schemaTypes.push('Invalid JSON-LD');
    }
  });

  return {
    host: currentHost,
    url: window.location.href,
    title,
    description,
    canonical,
    robots,
    h1Count,
    wordCount,
    totalImgs: imgs.length,
    imgsWithAlt,
    hasOg,
    internal,
    external,
    dofollow,
    nofollow,
    topExternal,
    schemaTypes,
  };
}

let latestReport = null;

document.querySelectorAll('.ext-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.ext-tab').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.ext-panel').forEach((p) => p.classList.add('hidden'));
    btn.classList.add('active');
    const panel = document.getElementById(`tab-${btn.dataset.tab}`);
    if (panel) panel.classList.remove('hidden');
  });
});

document.getElementById('copyReportBtn').addEventListener('click', async () => {
  if (!latestReport) return;
  const summary = [
    `MaaJanki SEO Inspector Report — ${latestReport.url}`,
    `Title (${latestReport.title.length} chars): ${latestReport.title}`,
    `Meta Description (${latestReport.description.length} chars): ${latestReport.description}`,
    `H1 Tags: ${latestReport.h1Count} | Words: ${latestReport.wordCount}`,
    `Images with Alt: ${latestReport.imgsWithAlt}/${latestReport.totalImgs}`,
    `Links: ${latestReport.internal} internal, ${latestReport.external} external (${latestReport.dofollow} dofollow / ${latestReport.nofollow} nofollow)`,
    `Schemas: ${latestReport.schemaTypes.join(', ') || 'None'}`,
    `Audited via https://maajankiwebtech.com/chrome-extension`,
  ].join('\n');
  try {
    await navigator.clipboard.writeText(summary);
    document.getElementById('copyReportBtn').textContent = 'Copied!';
    setTimeout(() => {
      document.getElementById('copyReportBtn').textContent = 'Copy Report';
    }, 1800);
  } catch {
    // Ignore clipboard permission errors
  }
});

chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
  const tab = tabs?.[0];
  if (!tab?.id || !tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('edge://')) {
    const err = document.getElementById('errorBox');
    err.textContent = 'Open any http:// or https:// website to run the SEO & Link audit.';
    err.classList.remove('hidden');
    return;
  }

  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: inspectActivePage,
    });

    const data = results?.[0]?.result;
    if (!data) return;
    latestReport = data;

    document.getElementById('pageHost').textContent = data.host;
    document.getElementById('titleVal').textContent = data.title || 'Missing <title>';
    const tPill = document.getElementById('titleLenPill');
    tPill.textContent = `${data.title.length} chars`;
    tPill.classList.add(data.title.length >= 30 && data.title.length <= 65 ? 'good' : 'warn');

    document.getElementById('descVal').textContent = data.description || 'Missing meta description';
    const dPill = document.getElementById('descLenPill');
    dPill.textContent = `${data.description.length} chars`;
    dPill.classList.add(data.description.length >= 90 && data.description.length <= 165 ? 'good' : 'warn');

    document.getElementById('h1Count').textContent = String(data.h1Count);
    document.getElementById('wordCount').textContent = String(data.wordCount);
    document.getElementById('imgAltStat').textContent = `${data.imgsWithAlt}/${data.totalImgs}`;
    document.getElementById('ogStatus').textContent = data.hasOg ? 'Ready' : 'Missing';
    document.getElementById('canonicalVal').textContent = `Canonical: ${data.canonical || 'Not set'}`;
    document.getElementById('robotsVal').textContent = `Robots: ${data.robots}`;

    // Compute quick SEO Score
    let score = 0;
    if (data.title.length >= 25 && data.title.length <= 70) score += 20;
    if (data.description.length >= 80 && data.description.length <= 170) score += 20;
    if (data.h1Count === 1) score += 15;
    if (data.canonical) score += 15;
    if (data.hasOg) score += 10;
    if (data.schemaTypes.length > 0) score += 10;
    if (data.totalImgs === 0 || data.imgsWithAlt === data.totalImgs) score += 10;
    document.getElementById('seoScoreBadge').textContent = `${score}/100`;

    // Links tab
    document.getElementById('internalLinks').textContent = String(data.internal);
    document.getElementById('externalLinks').textContent = String(data.external);
    document.getElementById('dofollowLinks').textContent = String(data.dofollow);
    document.getElementById('nofollowLinks').textContent = String(data.nofollow);

    const extList = document.getElementById('externalDomainList');
    if (data.topExternal.length > 0) {
      extList.innerHTML = '';
      data.topExternal.forEach(([domain, count]) => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${domain}</span><strong>${count}</strong>`;
        extList.appendChild(li);
      });
    }

    // Schema tab
    document.getElementById('schemaCountPill').textContent = String(data.schemaTypes.length);
    const schemaList = document.getElementById('schemaList');
    if (data.schemaTypes.length > 0) {
      schemaList.innerHTML = '';
      data.schemaTypes.forEach((typeName) => {
        const li = document.createElement('li');
        li.textContent = typeName;
        schemaList.appendChild(li);
      });
    }
  } catch (e) {
    const err = document.getElementById('errorBox');
    err.textContent = `Unable to inspect this page: ${e.message}`;
    err.classList.remove('hidden');
  }
});
