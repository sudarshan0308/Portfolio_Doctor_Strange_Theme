/* ============================================================================
 *  HUD — fills the static HTML shell with portfolioData and drives the tiny
 *  persistent chrome (brand, progress rail, stage label).
 * ========================================================================== */

import { STAGES } from './portal.js';

const STAGE_LABELS = [
  'STAGE 01 · THE SPELL CASTING',
  'STAGE 02 · PORTAL PLUNGE',
  'STAGE 03 · INSIDE MY UNIVERSE',
  'STAGE 04 · PORTAL EXIT',
];



function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function initHud(data, options = {}) {
  const { prefersReduced = false } = options;

  /* ---------------------------------------------------------------- HERO */
  const setText = (id, text) => {
    const node = document.getElementById(id);
    if (node) node.textContent = text;
  };

  setText('brand-name', data.name);
  setText('brand-role', data.role);
  setText('hero-kicker', data.hero.kicker);

  const heroName = document.getElementById('hero-name');
  if (heroName) {
    const parts = String(data.name).split(' ');
    heroName.innerHTML = parts
      .map((part) => `<span class="nm">${escapeHtml(part)}</span>`)
      .join(' ');
  }
  setText('hero-role', data.role);
  setText('hero-bio', data.hero.headline);

  const promptText = document.querySelector('#hero-prompt .prompt-text');
  if (promptText) promptText.textContent = data.hero.prompt;

  const heroResume = document.getElementById('hero-resume');
  if (heroResume && data.resumeUrl) heroResume.href = data.resumeUrl;

  /* ---------------------------------------------------------------- ABOUT */
  const aboutLead = document.getElementById('about-lead');
  if (aboutLead) aboutLead.textContent = data.about.lead;
  const aboutBody = document.getElementById('about-body');
  if (aboutBody) aboutBody.textContent = data.about.body;
  const aboutStats = document.getElementById('about-stats');
  if (aboutStats) {
    aboutStats.innerHTML = (data.about?.stats ?? [])
      .map(
        (s) =>
          `<li><strong>${escapeHtml(s.value)}</strong><span>${escapeHtml(s.label)}</span></li>`
      )
      .join('');
  }

  /* ---------------------------------------------------------------- EDUCATION / CERTS */
  const eduList = document.getElementById('education-list');
  if (eduList) {
    eduList.innerHTML = (data.education ?? [])
      .map(
        (e) =>
          `<li><strong>${escapeHtml(e.degree)}</strong><span>${escapeHtml(e.institution)} · ${escapeHtml(e.period)}</span></li>`
      )
      .join('');
  }
  const certsList = document.getElementById('certs-list');
  if (certsList) {
    certsList.innerHTML = (data.certifications ?? [])
      .map((c) => `<li class="cert-item">${escapeHtml(c)}</li>`)
      .join('');
  }

  /* ---------------------------------------------------------------- SKILLS */
  const skillGroups = document.getElementById('skill-groups');
  if (skillGroups) {
    skillGroups.innerHTML = (data.skills ?? [])
      .map(
        (group) => `
        <div class="skill-group">
          <div class="skill-group-title">${escapeHtml(group.category)}</div>
          <div class="skill-chips">
            ${(group?.items ?? []).map((item) => `<span class="chip">${escapeHtml(item)}</span>`).join('')}
          </div>
        </div>`
      )
      .join('');
  }

  /* ---------------------------------------------------------------- EXPERIENCE */
  const expList = document.getElementById('experience-list');
  if (expList) {
    expList.innerHTML = (data.experience ?? [])
      .map(
        (job) => `
        <div class="tl-item">
          <div class="tl-top">
            <h3 class="tl-role">${escapeHtml(job.role)}</h3>
            <span class="tl-period">${escapeHtml(job.period)}</span>
          </div>
          <p class="tl-company">${escapeHtml(job.company)}</p>
          <ul class="tl-points">
            ${(job?.highlights ?? []).map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
          </ul>
        </div>`
      )
      .join('');
  }

  /* ---------------------------------------------------------------- PROJECTS */
  const projectsGrid = document.getElementById('projects-grid');
  if (projectsGrid) {
    projectsGrid.innerHTML = (data.projects ?? [])
      .map(
        (p) => `
        <article class="project">
          <div class="project-top">
            <span class="project-glyph" aria-hidden="true">${escapeHtml(p.glyph || '✦')}</span>
            <span class="project-year">${escapeHtml(p.year || '')}</span>
          </div>
          <h3>${escapeHtml(p.name)}</h3>
          <p>${escapeHtml(p.description)}</p>
          <div class="project-tags">
            ${(p.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
          </div>
          <div class="project-links">
            ${p.live
            ? `<a class="btn btn-ghost btn-small" href="${escapeHtml(p.live)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>`
            : ''
          }
            ${p.github
            ? `<a class="btn btn-ghost btn-small" href="${escapeHtml(p.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
            : ''
          }
          </div>
        </article>`
      )
      .join('');
  }

  /* ---------------------------------------------------------------- CONTACT */
  const contactActions = document.getElementById('contact-actions');
  if (contactActions) {
    contactActions.innerHTML = `
      <a class="btn btn-primary" href="mailto:${escapeHtml(data.email)}">
        <span class="btn-glyph" aria-hidden="true">✦</span> Email Me
      </a>
      <a class="btn btn-ghost" href="${escapeHtml(data.resumeUrl)}" download="Sudarshana_Murthy_Vishnubhotla.pdf" target="_blank" rel="noopener noreferrer">
        Download Resume ↓
      </a>`;
  }

  const contactLinks = document.getElementById('contact-links');
  if (contactLinks) {
    const links = [
      ['Email', `mailto:${data.email}`],
      ['LinkedIn', data.links.linkedin],
      ['GitHub', data.links.github],
    ].filter(([, href]) => Boolean(href));
    contactLinks.innerHTML = links
      .map(
        ([label, href]) =>
          `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`
      )
      .join('');
  }

  const contactLead = document.getElementById('contact-lead');
  if (contactLead && data.contact?.sub) contactLead.textContent = data.contact.sub;

  const footerNote = document.getElementById('footer-note');
  if (footerNote) footerNote.textContent = data.footer;

  /* ---------------------------------------------------------------- CHROME */
  const railFill = document.getElementById('rail-fill');
  const railItems = Array.from(document.querySelectorAll('.rail-labels li'));
  const stageLabel = document.getElementById('stage-label');
  const heroPrompt = document.getElementById('hero-prompt');

  let lastStage = -1;

  function update(progress) {
    const p = Math.max(0, Math.min(1, progress));

    if (railFill) railFill.style.transform = `scaleY(${p.toFixed(4)})`;

    /* Stage index from scroll progress (matches the 3D stage boundaries) */
    let stage = 1;
    if (p >= STAGES.universeStart && p < STAGES.universeEnd) stage = 3;
    else if (p >= STAGES.universeEnd) stage = 4;
    else if (p >= STAGES.spellEnd) stage = 2;

    if (stage !== lastStage) {
      lastStage = stage;
      railItems.forEach((li) => {
        li.classList.toggle('is-active', Number(li.dataset.stage) === stage);
      });
      if (stageLabel) stageLabel.textContent = STAGE_LABELS[stage - 1];
    }

    if (heroPrompt) heroPrompt.style.visibility = p > 0.12 ? 'hidden' : 'visible';
  }

  /* Hero intro is handled by GSAP in main.js (kept out of here so the two
     never fight over the same elements). */
  void prefersReduced;

  return { update };
}
