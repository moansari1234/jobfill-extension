// utils/filler.js – DOM writing helpers

/**
 * Fill a standard text/email/tel/textarea input.
 * Triggers React's synthetic events so state updates correctly.
 */
export function fillTextInput(input, value) {
  input.focus();

  // Native setter trick to bypass React's value tracking
  const proto = Object.getOwnPropertyDescriptor(
    input.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
    'value'
  );
  if (proto?.set) {
    proto.set.call(input, value);
  } else {
    input.value = value;
  }

  // Fire events React / Vue / Angular listen to
  input.dispatchEvent(new Event('input',  { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  input.blur();
}

/**
 * Select an <option> in a <select> by matching value or text.
 */
export function fillSelect(select, value) {
  const lower = value.toLowerCase();
  let matched = false;

  for (const option of select.options) {
    if (
      option.value.toLowerCase() === lower ||
      option.text.toLowerCase().includes(lower)
    ) {
      select.value = option.value;
      matched = true;
      break;
    }
  }

  if (matched) {
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }
  return matched;
}

/**
 * Fill a radio group by matching label text or value.
 */
export function fillRadioGroup(radios, value) {
  const lower = value.toLowerCase();
  for (const radio of radios) {
    const label = document.querySelector(`label[for="${radio.id}"]`);
    const labelText = label?.innerText?.toLowerCase() ?? '';
    if (radio.value.toLowerCase() === lower || labelText.includes(lower)) {
      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
  }
  return false;
}

/**
 * Generic dispatcher – routes to the right fill function.
 * Returns true if something was filled.
 */
export function fillInput(input, value) {
  if (!input || value === null || value === undefined || value === '') return false;

  const tag = input.tagName.toLowerCase();
  const type = (input.type || '').toLowerCase();

  if (tag === 'select') return fillSelect(input, value);

  if (type === 'radio') {
    // Caller should pass all radios in the group separately via fillRadioGroup
    return false;
  }

  if (type === 'checkbox') {
    const should = ['yes', 'true', '1'].includes(String(value).toLowerCase());
    if (input.checked !== should) {
      input.checked = should;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return true;
  }

  if (tag === 'input' || tag === 'textarea') {
    fillTextInput(input, value);
    return true;
  }

  return false;
}
