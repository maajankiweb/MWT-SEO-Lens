// MWT SEO Lens — Manifest V3 Background Service Worker
// Minimal lifecycle listener; no background tracking, no browsing history collection.

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.storage.local.set({
      mwtSeoLensInstalledAt: new Date().toISOString(),
    });
  }
});
