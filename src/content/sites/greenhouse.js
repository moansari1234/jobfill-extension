// content/sites/greenhouse.js
// Greenhouse.io uses clean standard HTML forms — easiest ATS to autofill.

import { detectField } from '../../utils/fieldMap.js';
import { fillInput, fillRadioGroup } from '../../utils/filler.js';

/**
 * Fill all detectable fields on a Greenhouse application page.
 * Returns a summary { filled, skipped }.
 */
export function fillGreenhouse(profile) {
  const results = { filled: 0, skipped: 0, fields: [] };

  // ── Text inputs & textareas ─────────────────────────────────────────────
  const inputs = document.querySelectorAll(
    'input:not([type=hidden]):not([type=submit]):not([type=file]):not([type=button]), textarea'
  );

  for (const input of inputs) {
    const match = detectField(input, profile);
    if (match) {
      const ok = fillInput(input, match.value);
      if (ok) {
        results.filled++;
        results.fields.push({ path: match.path, element: input });
        highlightInput(input, 'filled');
      } else {
        results.skipped++;
        highlightInput(input, 'skipped');
      }
    }
  }

  // ── Select dropdowns ────────────────────────────────────────────────────
  const selects = document.querySelectorAll('select');
  for (const select of selects) {
    const match = detectField(select, profile);
    if (match) {
      const ok = fillInput(select, match.value);
      ok ? results.filled++ : results.skipped++;
    }
  }

  // ── Radio groups ────────────────────────────────────────────────────────
  const radioGroups = {};
  document.querySelectorAll('input[type=radio]').forEach((r) => {
    const name = r.name || r.closest('fieldset')?.id || 'unknown';
    if (!radioGroups[name]) radioGroups[name] = [];
    radioGroups[name].push(r);
  });

  for (const [groupName, radios] of Object.entries(radioGroups)) {
    // Use first radio to detect which profile field this maps to
    const match = detectField(radios[0], profile);
    if (match) {
      const ok = fillRadioGroup(radios, match.value);
      ok ? results.filled++ : results.skipped++;
    }
  }

  return results;
}

/** Briefly highlight a filled field for visual feedback */
function highlightInput(input, state) {
  input.classList.add(`jobfill-${state}`);
  setTimeout(() => input.classList.remove(`jobfill-${state}`), 2500);
}
