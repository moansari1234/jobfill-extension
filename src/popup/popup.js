// popup/popup.js
import { loadProfile } from '../utils/profile.js';

const SUPPORTED_SITES = ['greenhouse', 'ashby', 'lever', 'workable'];
// workday, icims, adp are planned but not yet implemented

const $ = (id) => document.getElementById(id);

async function init() {
  // Load and render profile preview
  const profile = await loadProfile();
  renderProfile(profile);

  // Detect site from active tab
  const site = await detectSite();
  renderSiteBadge(site);

  // Wire buttons
  $('btn-fill').addEventListener('click', () => runFill(profile, site));
  $('btn-edit').addEventListener('click', openDashboard);
  $('btn-settings').addEventListener('click', openDashboard);
  $('link-dashboard').addEventListener('click', (e) => { e.preventDefault(); openDashboard(); });
}

function renderProfile(profile) {
  const first = profile.personal.firstName;
  const last  = profile.personal.lastName;
  const email = profile.personal.email;

  if (first || last) {
    $('profile-name').textContent    = `${first} ${last}`.trim();
    $('profile-email').textContent   = email || 'No email set';
    $('profile-initials').textContent = `${first[0] ?? ''}${last[0] ?? ''}`.toUpperCase();
  } else {
    $('profile-name').textContent  = 'No profile yet';
    $('profile-email').textContent = 'Click Edit Profile →';
  }
}

async function detectSite() {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      if (!tab) return resolve('unknown');
      chrome.tabs.sendMessage(tab.id, { action: 'GET_SITE' }, (response) => {
        if (chrome.runtime.lastError || !response) return resolve('unknown');
        resolve(response.site || 'unknown');
      });
    });
  });
}

function renderSiteBadge(site) {
  const badge = $('site-badge');
  badge.textContent = site === 'unknown' ? 'not a job page' : site;
  if (SUPPORTED_SITES.includes(site)) {
    badge.classList.add('supported');
  } else if (site !== 'unknown') {
    badge.classList.add('unsupported');
    showStatus(`${site} support coming soon`, 'info');
  } else {
    badge.classList.add('unsupported');
  }

  // Disable fill button for unsupported sites
  if (!SUPPORTED_SITES.includes(site)) {
    $('btn-fill').disabled = true;
  }
}

async function runFill(profile, site) {
  const btn = $('btn-fill');
  btn.disabled = true;
  btn.textContent = 'Filling…';
  hideStatus();

  const response = await sendFillMessage(profile);

  btn.disabled = false;
  btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> Autofill Page`;

  if (!response || response.error) {
    showStatus(response?.error ?? 'Could not reach page. Try refreshing.', 'error');
    return;
  }

  showStatus(`✓ Done! ${response.filled} field(s) filled.`, 'success');
  $('result-row').style.display = 'flex';
  $('result-filled').textContent  = `${response.filled} filled`;
  $('result-skipped').textContent = `${response.skipped} skipped`;
}

function sendFillMessage(profile) {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      if (!tab) return resolve({ error: 'No active tab found.' });
      chrome.tabs.sendMessage(tab.id, { action: 'AUTOFILL', profile }, (response) => {
        if (chrome.runtime.lastError) return resolve({ error: chrome.runtime.lastError.message });
        resolve(response);
      });
    });
  });
}

function openDashboard() {
  chrome.runtime.openOptionsPage();
}

function showStatus(msg, type = 'info') {
  const box = $('status-box');
  box.textContent = msg;
  box.className = `status-box ${type}`;
  box.style.display = 'block';
}

function hideStatus() {
  $('status-box').style.display = 'none';
}

init();
