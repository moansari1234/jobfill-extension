// utils/profile.js – shared profile schema + chrome.storage helpers

export const DEFAULT_PROFILE = {
  personal: {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'United States',
    linkedin: '',
    github: '',
    portfolio: '',
    pronouns: '',
  },
  work: [
    // { company, title, startMonth, startYear, endMonth, endYear, current, description }
  ],
  education: [
    // { school, degree, field, startYear, endYear, gpa }
  ],
  skills: [],          // ['Python', 'React', ...]
  languages: [],       // [{ language, proficiency }]
  misc: {
    authorizedToWork: '',   // 'yes' | 'no'
    requireSponsorship: '', // 'yes' | 'no'
    veteranStatus: '',
    disabilityStatus: '',
    gender: '',
    ethnicity: '',
  },
  customAnswers: [
    // { question, answer } – for common free-text questions
  ],
};

/** Load the saved profile from chrome.storage.local */
export async function loadProfile() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['profile'], (result) => {
      resolve(result.profile || structuredClone(DEFAULT_PROFILE));
    });
  });
}

/** Persist the profile to chrome.storage.local */
export async function saveProfile(profile) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ profile }, resolve);
  });
}

/** Load autofill settings */
export async function loadSettings() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['settings'], (result) => {
      resolve(result.settings || { highlightFilled: true, autoFillOnLoad: false });
    });
  });
}

export async function saveSettings(settings) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ settings }, resolve);
  });
}
