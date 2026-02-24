// dashboard/dashboard.js
import { loadProfile, saveProfile, DEFAULT_PROFILE } from '../utils/profile.js';

let profile;

// ── Boot ──────────────────────────────────────────────────────────────────
async function init() {
  profile = await loadProfile();

  setupTabs();
  renderPersonal();
  renderWork();
  renderEducation();
  renderSkills();
  renderMisc();
  renderAnswers();

  document.getElementById('btn-save').addEventListener('click', save);
}

// ── Tab navigation ────────────────────────────────────────────────────────
function setupTabs() {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.tab;
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${tabId}`).classList.add('active');
    });
  });
}

// ── Personal ─────────────────────────────────────────────────────────────
function renderPersonal() {
  const p = profile.personal;
  bind('p-firstName',  p.firstName);
  bind('p-lastName',   p.lastName);
  bind('p-email',      p.email);
  bind('p-phone',      p.phone);
  bind('p-address',    p.address);
  bind('p-city',       p.city);
  bind('p-state',      p.state);
  bind('p-zip',        p.zip);
  bind('p-country',    p.country);
  bind('p-linkedin',   p.linkedin);
  bind('p-github',     p.github);
  bind('p-portfolio',  p.portfolio);
  bind('p-pronouns',   p.pronouns);
}

function collectPersonal() {
  profile.personal = {
    firstName:  val('p-firstName'),
    lastName:   val('p-lastName'),
    email:      val('p-email'),
    phone:      val('p-phone'),
    address:    val('p-address'),
    city:       val('p-city'),
    state:      val('p-state'),
    zip:        val('p-zip'),
    country:    val('p-country'),
    linkedin:   val('p-linkedin'),
    github:     val('p-github'),
    portfolio:  val('p-portfolio'),
    pronouns:   val('p-pronouns'),
  };
}

// ── Work History ──────────────────────────────────────────────────────────
function renderWork() {
  const container = document.getElementById('work-list');
  container.innerHTML = '';
  profile.work.forEach((job, i) => appendWorkCard(container, job, i));
  document.getElementById('btn-add-work').onclick = () => {
    profile.work.push({ company:'', title:'', startMonth:'', startYear:'', endMonth:'', endYear:'', current: false, description:'' });
    renderWork();
  };
}

function appendWorkCard(container, job, i) {
  const card = document.createElement('div');
  card.className = 'dynamic-card';
  card.innerHTML = `
    <div class="card-header">
      <span class="card-title">${job.company || 'New Position'}</span>
      <button class="btn-remove" data-i="${i}" title="Remove">✕</button>
    </div>
    <div class="form-grid">
      <div class="field"><label>Job Title</label><input type="text" class="w-title" value="${esc(job.title)}" /></div>
      <div class="field"><label>Company</label><input type="text" class="w-company" value="${esc(job.company)}" /></div>
      <div class="field"><label>Start Month</label><input type="text" class="w-startMonth" placeholder="Jan" value="${esc(job.startMonth)}" /></div>
      <div class="field"><label>Start Year</label><input type="text" class="w-startYear" placeholder="2021" value="${esc(job.startYear)}" /></div>
      <div class="field"><label>End Month</label><input type="text" class="w-endMonth" placeholder="Dec" value="${esc(job.endMonth)}" /></div>
      <div class="field"><label>End Year (or "Present")</label><input type="text" class="w-endYear" placeholder="Present" value="${esc(job.endYear)}" /></div>
      <div class="field full"><label>Description / Responsibilities</label><textarea class="w-description" rows="3">${esc(job.description)}</textarea></div>
    </div>`;
  card.querySelector('.btn-remove').onclick = () => { profile.work.splice(i, 1); renderWork(); };
  // live update title
  card.querySelector('.w-company').oninput = (e) => card.querySelector('.card-title').textContent = e.target.value || 'New Position';
  container.appendChild(card);
}

function collectWork() {
  profile.work = [...document.querySelectorAll('#work-list .dynamic-card')].map(card => ({
    title:       card.querySelector('.w-title').value,
    company:     card.querySelector('.w-company').value,
    startMonth:  card.querySelector('.w-startMonth').value,
    startYear:   card.querySelector('.w-startYear').value,
    endMonth:    card.querySelector('.w-endMonth').value,
    endYear:     card.querySelector('.w-endYear').value,
    description: card.querySelector('.w-description').value,
  }));
}

// ── Education ─────────────────────────────────────────────────────────────
function renderEducation() {
  const container = document.getElementById('edu-list');
  container.innerHTML = '';
  profile.education.forEach((edu, i) => appendEduCard(container, edu, i));
  document.getElementById('btn-add-edu').onclick = () => {
    profile.education.push({ school:'', degree:'', field:'', startYear:'', endYear:'', gpa:'' });
    renderEducation();
  };
}

function appendEduCard(container, edu, i) {
  const card = document.createElement('div');
  card.className = 'dynamic-card';
  card.innerHTML = `
    <div class="card-header">
      <span class="card-title">${edu.school || 'New School'}</span>
      <button class="btn-remove" data-i="${i}" title="Remove">✕</button>
    </div>
    <div class="form-grid">
      <div class="field"><label>School / University</label><input type="text" class="e-school" value="${esc(edu.school)}" /></div>
      <div class="field"><label>Degree</label><input type="text" class="e-degree" placeholder="B.S." value="${esc(edu.degree)}" /></div>
      <div class="field"><label>Field of Study</label><input type="text" class="e-field" placeholder="Computer Science" value="${esc(edu.field)}" /></div>
      <div class="field"><label>Start Year</label><input type="text" class="e-startYear" placeholder="2017" value="${esc(edu.startYear)}" /></div>
      <div class="field"><label>End Year</label><input type="text" class="e-endYear" placeholder="2021" value="${esc(edu.endYear)}" /></div>
      <div class="field"><label>GPA <span class="opt">optional</span></label><input type="text" class="e-gpa" placeholder="3.8" value="${esc(edu.gpa)}" /></div>
    </div>`;
  card.querySelector('.btn-remove').onclick = () => { profile.education.splice(i, 1); renderEducation(); };
  card.querySelector('.e-school').oninput = (e) => card.querySelector('.card-title').textContent = e.target.value || 'New School';
  container.appendChild(card);
}

function collectEducation() {
  profile.education = [...document.querySelectorAll('#edu-list .dynamic-card')].map(card => ({
    school:    card.querySelector('.e-school').value,
    degree:    card.querySelector('.e-degree').value,
    field:     card.querySelector('.e-field').value,
    startYear: card.querySelector('.e-startYear').value,
    endYear:   card.querySelector('.e-endYear').value,
    gpa:       card.querySelector('.e-gpa').value,
  }));
}

// ── Skills ────────────────────────────────────────────────────────────────
function renderSkills() {
  const ta = document.getElementById('skills-input');
  ta.value = profile.skills.join(', ');
  ta.oninput = () => updateChips(ta.value);
  updateChips(ta.value);
}

function updateChips(raw) {
  const chips = document.getElementById('skills-chips');
  chips.innerHTML = '';
  raw.split(',').map(s => s.trim()).filter(Boolean).forEach(s => {
    const el = document.createElement('span');
    el.className = 'chip';
    el.textContent = s;
    chips.appendChild(el);
  });
}

function collectSkills() {
  profile.skills = document.getElementById('skills-input').value
    .split(',').map(s => s.trim()).filter(Boolean);
}

// ── Misc / EEO ────────────────────────────────────────────────────────────
function renderMisc() {
  const m = profile.misc;
  bind('m-authorized',  m.authorizedToWork);
  bind('m-sponsorship', m.requireSponsorship);
  bind('m-gender',      m.gender);
  bind('m-ethnicity',   m.ethnicity);
  bind('m-veteran',     m.veteranStatus);
  bind('m-disability',  m.disabilityStatus);
}

function collectMisc() {
  profile.misc = {
    authorizedToWork:   val('m-authorized'),
    requireSponsorship: val('m-sponsorship'),
    gender:             val('m-gender'),
    ethnicity:          val('m-ethnicity'),
    veteranStatus:      val('m-veteran'),
    disabilityStatus:   val('m-disability'),
  };
}

// ── Saved Answers ─────────────────────────────────────────────────────────
function renderAnswers() {
  const container = document.getElementById('answers-list');
  container.innerHTML = '';
  profile.customAnswers.forEach((qa, i) => appendAnswerCard(container, qa, i));
  document.getElementById('btn-add-answer').onclick = () => {
    profile.customAnswers.push({ question:'', answer:'' });
    renderAnswers();
  };
}

function appendAnswerCard(container, qa, i) {
  const card = document.createElement('div');
  card.className = 'dynamic-card';
  card.innerHTML = `
    <div class="card-header">
      <span class="card-title">${qa.question || 'New Answer'}</span>
      <button class="btn-remove" data-i="${i}">✕</button>
    </div>
    <div class="form-grid" style="margin-top:12px">
      <div class="field full"><label>Question / Keywords</label><input type="text" class="qa-question" placeholder="e.g. cover letter, why this company" value="${esc(qa.question)}" /></div>
      <div class="field full"><label>Answer</label><textarea class="qa-answer" rows="4">${esc(qa.answer)}</textarea></div>
    </div>`;
  card.querySelector('.btn-remove').onclick = () => { profile.customAnswers.splice(i, 1); renderAnswers(); };
  card.querySelector('.qa-question').oninput = (e) => card.querySelector('.card-title').textContent = e.target.value || 'New Answer';
  container.appendChild(card);
}

function collectAnswers() {
  profile.customAnswers = [...document.querySelectorAll('#answers-list .dynamic-card')].map(card => ({
    question: card.querySelector('.qa-question').value,
    answer:   card.querySelector('.qa-answer').value,
  }));
}

// ── Save ──────────────────────────────────────────────────────────────────
async function save() {
  collectPersonal();
  collectWork();
  collectEducation();
  collectSkills();
  collectMisc();
  collectAnswers();
  await saveProfile(profile);

  const status = document.getElementById('save-status');
  status.textContent = '✓ Saved!';
  setTimeout(() => (status.textContent = ''), 2500);
}

// ── Helpers ───────────────────────────────────────────────────────────────
function bind(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value || '';
}
function val(id) {
  return document.getElementById(id)?.value || '';
}
function esc(str) {
  return (str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

init();
