// content/content.js
// Entry point injected into supported job application pages.

import { loadProfile } from '../utils/profile.js';
import { fillGreenhouse } from './sites/greenhouse.js';

// ── Site detection ──────────────────────────────────────────────────────────
function detectSite() {
  const host = location.hostname;
  if (host.includes('greenhouse') || host.includes('greenhouse-recruiting')) return 'greenhouse';
  if (host.includes('workday') || host.includes('myworkdayjobs')) return 'workday';
  if (host.includes('ashbyhq')) return 'ashby';
  if (host.includes('lever.co')) return 'lever';
  if (host.includes('icims')) return 'icims';
  if (host.includes('workable')) return 'workable';
  if (host.includes('adp.com')) return 'adp';
  return 'unknown';
}

// ── Message listener from popup / background ────────────────────────────────
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === 'PING') {
    sendResponse({ site: detectSite() });
    return true;
  }

  if (message.action === 'AUTOFILL') {
    handleAutofill(message.profile).then(sendResponse);
    return true; // keep channel open for async
  }

  if (message.action === 'GET_SITE') {
    sendResponse({ site: detectSite() });
    return true;
  }
});

async function handleAutofill(profileOverride) {
  const profile = profileOverride || (await loadProfile());
  const site = detectSite();
  let result;

  switch (site) {
    case 'greenhouse':
      result = fillGreenhouse(profile);
      break;
    // Future sites plug in here:
    // case 'workday': result = fillWorkday(profile); break;
    // case 'ashby':   result = fillAshby(profile);   break;
    default:
      result = { filled: 0, skipped: 0, error: `Site "${site}" not yet supported.` };
  }

  return { ...result, site };
}

// ── Auto-fill on page load if setting is enabled ────────────────────────────
(async () => {
  const { settings } = await chrome.storage.local.get(['settings']);
  if (settings?.autoFillOnLoad) {
    // Small delay to let dynamic forms render
    setTimeout(() => handleAutofill(), 1200);
  }
})();
