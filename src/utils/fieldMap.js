// utils/fieldMap.js – keyword → profile key mapping

/**
 * Each entry: { keys: [...profile path], keywords: [...label fragments] }
 * Matched case-insensitively against: name, id, placeholder, aria-label, nearby <label> text
 */
export const FIELD_MAP = [
  // ── Personal ──────────────────────────────────────────────────────────────
  { path: ['personal', 'firstName'],  keywords: ['first name', 'firstname', 'first_name', 'given name'] },
  { path: ['personal', 'lastName'],   keywords: ['last name', 'lastname', 'last_name', 'surname', 'family name'] },
  { path: ['personal', 'email'],      keywords: ['email', 'e-mail', 'email address'] },
  { path: ['personal', 'phone'],      keywords: ['phone', 'mobile', 'telephone', 'cell'] },
  { path: ['personal', 'address'],    keywords: ['street address', 'address line 1', 'address1'] },
  { path: ['personal', 'city'],       keywords: ['city', 'town'] },
  { path: ['personal', 'state'],      keywords: ['state', 'province', 'region'] },
  { path: ['personal', 'zip'],        keywords: ['zip', 'postal', 'post code'] },
  { path: ['personal', 'country'],    keywords: ['country'] },
  { path: ['personal', 'linkedin'],   keywords: ['linkedin'] },
  { path: ['personal', 'github'],     keywords: ['github', 'git hub'] },
  { path: ['personal', 'portfolio'],  keywords: ['portfolio', 'website', 'personal site'] },
  // ── Misc / EEO ────────────────────────────────────────────────────────────
  { path: ['misc', 'authorizedToWork'],    keywords: ['authorized to work', 'legally authorized', 'work authorization'] },
  { path: ['misc', 'requireSponsorship'],  keywords: ['sponsorship', 'visa sponsorship', 'require sponsorship'] },
  { path: ['misc', 'gender'],              keywords: ['gender', 'sex'] },
  { path: ['misc', 'ethnicity'],           keywords: ['ethnicity', 'race', 'ethnic'] },
  { path: ['misc', 'veteranStatus'],       keywords: ['veteran', 'military'] },
  { path: ['misc', 'disabilityStatus'],    keywords: ['disability', 'disabled'] },
];

/**
 * Resolve a nested path in an object, e.g. ['personal','email'] → profile.personal.email
 */
export function resolveProfileValue(profile, path) {
  return path.reduce((obj, key) => obj?.[key], profile) ?? '';
}

/**
 * Given a DOM input element, try to figure out which profile field it maps to.
 * Returns { path, value } or null.
 */
export function detectField(input, profile) {
  const hints = [
    input.name,
    input.id,
    input.placeholder,
    input.getAttribute('aria-label'),
    input.getAttribute('aria-describedby'),
    input.dataset.fieldLabel,
    getNearbyLabelText(input),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  for (const entry of FIELD_MAP) {
    if (entry.keywords.some((kw) => hints.includes(kw))) {
      const value = resolveProfileValue(profile, entry.path);
      if (value) return { path: entry.path, value };
    }
  }
  return null;
}

/** Walk up the DOM to find an associated <label> or legend text */
function getNearbyLabelText(input) {
  // 1. explicit label[for=id]
  if (input.id) {
    const label = document.querySelector(`label[for="${input.id}"]`);
    if (label) return label.innerText;
  }
  // 2. wrapping label
  const wrappingLabel = input.closest('label');
  if (wrappingLabel) return wrappingLabel.innerText;
  // 3. previous sibling text
  let sib = input.previousElementSibling;
  while (sib) {
    if (sib.innerText?.trim()) return sib.innerText.trim();
    sib = sib.previousElementSibling;
  }
  // 4. parent's text content (trimmed, capped)
  return input.parentElement?.innerText?.slice(0, 80) ?? '';
}
