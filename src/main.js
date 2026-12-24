/* ============================================================================
 *  ELDRITCH PORTAL — Doctor Strange inspired 3D WebGL Developer Portfolio
 *  Single-page vanilla stack: Three.js + GSAP + procedural shaders
 * ========================================================================== */

import { gsap } from 'gsap';
import { buildPortalScene, STAGES } from './portal.js';
import { initHud } from './hud.js';

/* GSAP powers the staged HUD reveals (hero spell-cast intro, card staggers).
   The scroll journey itself is a smooth lerped scroll-driven camera + HUD
   controller in the RAF loop below, which stays frame-perfect with WebGL. */

/* ============================================================================
 *  ★★★ PORTFOLIO DATA — SWAP YOUR RESUME HERE (the only block you need to edit) ★★★
 * ========================================================================== */

export const portfolioData = {
  name: 'Sudarshana Murthy Vishnubhotla',
  role: 'Software Engineer · AI & Cloud',
  email: 'sudarshan0308@gmail.com',
  phone: '+91 80087 37286',
  location: 'India · Open to global roles',
  resumeUrl: '/Sudarshana_Murthy_Vishnubhotla.pdf',
  profileInitials: 'SM',
  links: {
    linkedin: 'https://www.linkedin.com/in/sudarshanamurthy',
    github: 'https://github.com/sudarshan0308',
  },

  hero: {
    kicker: 'THE MYSTIC ARTS OF CODE',
    headline:
      '5+ years of IT experience including building autonomous AI workflows, MCP integrations, structured LLM outputs & persistent agent memory.',
    prompt: 'SCROLL TO ENTER THE PORTAL',
  },

  about: {
    lead:
      'Software Engineer with 5+ years of IT experience and a Master\'s in Advanced Computer Science from the University of Hertfordshire.',
    body:
      'I architect autonomous AI workflows, MCP integrations, structured LLM outputs and persistent agent memory. Passionate about delivering reliable, cloud-native AI solutions with deterministic guardrails and end-to-end engineering rigour — from backend services and data pipelines to polished React frontends.',
    stats: [
      { value: '5+', label: 'Years Experience' },
      { value: '4', label: 'Companies' },
      { value: '3', label: 'Cloud Certs' },
      { value: '4', label: 'AI / ML Projects' },
    ],
  },

  skills: [
    { category: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'SQL'] },
    { category: 'Frameworks', items: ['React', 'Node.js', 'Express.js'] },
    { category: 'Cloud & Data', items: ['AWS', 'Docker', 'Git', 'PostgreSQL', 'Drizzle ORM'] },
    { category: 'AI & Agents', items: ['Mastra', 'MCP', 'CopilotKit', 'RAG', 'Zod', 'LLM Orchestration'] },
  ],

  experience: [
    {
      company: 'DSIG IT Solutions',
      role: 'Software Engineer',
      period: 'Sep 2026 – Present',
      location: 'India',
      highlights: [
        'Architected and shipped TicketFlow, an enterprise AI helpdesk platform (React 18, TypeScript, Express.js, PostgreSQL), featuring TicketFlow Triage with structured outputs (Zod) and OpenRouter LLMs for automated issue classification, priority assignment, and routing.',
        'Built multi-turn AI support agents using Mastra, CopilotKit, and MCP, integrating Hindsight AI persistent memory to retain user and ticket context across sessions.',
        'Engineered a RAG and knowledgebase pipeline with strict citation gates, model fallback routing, and human-in-the-loop ticket closure controls to prevent ungrounded responses.',
        'Built a 23-case PostgreSQL evaluation suite (ticketflow-assistant-evals) using deterministic and LLM-as-a-Judge scorers (grounding, hallucination, tone), cost tracking, and Jest/Playwright tests.'
      ]
    },
    {
      company: 'Genpact',
      role: 'Associate',
      period: 'Oct 2025 – Sep 2026',
      location: 'India',
      highlights: [
        'Developed and maintained REST APIs and Webhook integrations for Meta platforms (Facebook, Instagram, WhatsApp Business APIs), ensuring reliable real-time communication and data synchronization.',
        'Built and optimized backend integration workflows handling API authentication, access token management, webhook verification, and automated business messaging.',
        'Debugged production API failures, webhook delivery issues, permissions, and version upgrades in collaboration with engineering and support teams.',
        'Monitored API performance and logs to improve system stability while documenting integration workflows, debugging procedures, and escalation processes.'
      ]
    },
    {
      company: 'Digitran Tech Solutions',
      role: 'Python Developer',
      period: 'Dec 2024 – Oct 2025',
      location: 'Freelancer, Remote',
      highlights: [
        'Designed and implemented Generative AI-powered modules for a cloud-based analytics platform (CPAR), improving predictive insights and decision-making.',
        'Developed intelligent forecasting systems using LLMs and ML models for risk prediction and profitability optimization.',
        'Built and deployed scalable APIs and dashboards on AWS/Azure cloud infrastructure for real-time analytics.',
        'Applied Python, NumPy, and Random Forest models to model macroeconomic risk scenarios.',
        'Collaborated with solution architects and data engineers in Agile sprints to deliver high-impact features.'
      ]
    },
    {
      company: 'Atos Syntel',
      role: 'Associate consultant',
      period: 'Dec 2019 – Dec 2021',
      location: 'India',
      highlights: [
        'Automated and administered enterprise PaaS (Cloud Foundry, BOSH, VMware vSphere) and AWS infrastructure for Bayer and Bentley Motors, cutting manual config time by 35% and maintaining 99.9% uptime.',
        'Boosted observability using Prometheus, Nagios, and Kibana (cutting MTTR by 40%), while implementing disaster recovery, automated backups, and CI/CD enhancements.',
        'Built an AI-powered medical scheduling chatbot (Python, Dialogflow) that automated 90% of patient queries and reduced admin workload by 30%.',
        'Integrated ABBYY FlexiCapture for unstructured medical document extraction (boosting accuracy by 25% and cutting processing time by 40%) alongside HIPAA-compliant EHR/portal API integrations.'
      ]
    }
  ],

  education: [
    {
      degree: 'MSc Advanced Computer Science with Research',
      institution: 'University of Hertfordshire',
      period: 'Jan 2022 — Feb 2024',
      location: 'United Kingdom',
    },
    {
      degree: 'B.Tech Computer Science & Engineering',
      institution: 'Anurag Group of Institutions',
      period: 'Aug 2015 — Apr 2019',
      location: 'India',
    },
  ],

  projects: [
    {
      name: 'SkillStack',
      glyph: '◈',
      year: '2025',
      description: 'Full-stack skill-tracking platform with authentication, progress analytics and a responsive React UI.',
      tags: ['React', 'Node.js', 'PostgreSQL', 'Drizzle ORM'],
      live: 'https://skillstack-s36k.onrender.com/',
      github: 'https://github.com/sudarshan0308/SkillStack',
    },
    {
      name: 'Mobile Price Range Classifier',
      glyph: '◎',
      year: '2024',
      description: 'Machine-learning classification model predicting mobile phone price brackets from hardware specifications.',
      tags: ['Python', 'TensorFlow', 'Scikit-learn'],
    },
    {
      name: 'Glaucoma Detection from Retinal Images',
      glyph: '✦',
      year: '2024',
      description: 'Deep learning and computer vision pipeline classifying glaucoma from retinal fundus images.',
      tags: ['Python', 'PyTorch', 'Computer Vision'],
    },
    {
      name: 'Game Bot — Reinforcement Learning',
      glyph: '✧',
      year: '2023',
      description: 'Reinforcement learning agent trained to play and adapt in game environments through reward-driven policy optimisation.',
      tags: ['Python', 'Reinforcement Learning', 'OpenAI Gym'],
    },
  ],

  contact: {
    heading: 'Have a role, a project or an impossible idea?',
    sub: 'Let\'s bend reality together. The portal is always open.',
  },

  footer: 'Built with raw Three.js, GSAP & procedural shaders — no 3D assets, no images.',
};

/* ============================================================================
 *  SCROLL SPINE
 *  Natural document scroll (an invisible tall spacer gives the page its
 *  length). Each frame we compute scroll progress p ∈ [0,1], ease it, and
 *  drive BOTH the 3D camera journey and the HUD sheets from that one number.
 *
 *    Stage 1  0.00 – 0.20  The Spell Casting      (hero)
 *    Stage 2  0.20 – 0.40  Portal Zoom-In          (camera warp)
 *    Stage 3  0.40 – 0.90  Inside My Universe      (about / skills / experience / projects)
 *    Stage 4  0.90 – 1.00  Portal Exit & Contact   (contact)
 * ========================================================================== */

const MOBILE_BREAKPOINT = 760;

/* Sheet timing windows in scroll progress: [inStart, inEnd, outStart, outEnd]
   Each card gets a settled plateau (inEnd → outStart) between transitions. */
const SHEET_WINDOWS = {
  hero: { in: null, out: [0.135, 0.2], side: 'center' },
  about: { in: [0.4, 0.46], out: [0.515, 0.55], side: 'left' },
  skills: { in: [0.545, 0.605], out: [0.635, 0.67], side: 'right' },
  experience: { in: [0.665, 0.725], out: [0.75, 0.785], side: 'left' },
  projects: { in: [0.78, 0.84], out: [0.862, 0.897], side: 'right' },
  contact: { in: [0.905, 0.96], out: null, side: 'center' },
};

/* ---------- small math helpers ---------- */
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/* ============================================================================
 *  SHEET RENDERER — pure function of progress
 * ========================================================================== */
function createSheetController() {
  const keys = ['hero', 'about', 'skills', 'experience', 'projects', 'contact'];
  const els = {};
  keys.forEach((k) => {
    els[k] = k === 'hero' ? document.getElementById('hero') : document.getElementById('stage-' + k);
  });

  const inApplied = {};
  keys.forEach((k) => (inApplied[k] = false));

  function apply(p) {
    keys.forEach((key) => {
      const el = els[key];
      const win = SHEET_WINDOWS[key];
      if (!el || !win) return;

      const dirY = win.side === 'left' ? -52 : win.side === 'right' ? 52 : 34;
      let opacity;
      let y;
      let active = false;

      if (!win.in) {
        /* hero: fully visible at 0, fades out across its out window */
        const t = clamp01((p - win.out[0]) / (win.out[1] - win.out[0]));
        opacity = 1 - t;
        y = -t * 40;
        active = t < 0.99;
      } else {
        const [inS, inE] = win.in;
        if (p < inS) {
          opacity = 0;
          y = dirY;
        } else if (p <= inE) {
          const t = (p - inS) / (inE - inS);
          opacity = t;
          y = dirY * (1 - t);
          active = t > 0.3;
        } else {
          opacity = 1;
          y = 0;
          active = true;
        }
        if (win.out) {
          const [outS, outE] = win.out;
          if (p > outS) {
            const t = clamp01((p - outS) / (outE - outS));
            opacity *= 1 - t;
            y = -dirY * 0.8 * t;
            active = active && t < 0.35;
          }
        }
      }

      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      el.style.visibility = opacity > 0.002 ? 'visible' : 'hidden';
      el.style.pointerEvents = 'none';
      // removed per-frame filter: blur(...) paint; only opacity & transform animate

      // will-change only on active/visible sheets; hidden sheets get no paint promotion
      if (active) {
        el.style.willChange = 'transform, opacity';
      } else {
        el.style.willChange = 'auto';
      }

      if (active !== inApplied[key]) {
        inApplied[key] = active;
        el.classList.toggle('in', active);
      }
    });
  }

  return { apply };
}

/* ============================================================================
 *  BOOT
 * ========================================================================== */

function boot() {
  const canvas = document.getElementById('scene');
  if (!canvas) return;

  const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- HUD (fills DOM from portfolioData, returns chrome controller) ---------- */
  const hud = initHud(portfolioData, { prefersReduced });

  /* Hero intro: staged spell-cast reveal of the landing copy.
     Done with GSAP on the inner blocks (parent sheet opacity is JS-controlled). */
  if (!prefersReduced) {
    const targets = [
      '#hero .hero-kicker',
      '#hero .hero-name',
      '#hero .hero-role',
      '#hero .hero-bio',
      '#hero .hero-cta',
      '#hero .hero-prompt',
    ];
    gsap.from(targets, {
      opacity: 0,
      y: 18,
      duration: 0.75,
      stagger: 0.06,
      ease: 'power3.out',
      delay: 0.05,
      clearProps: 'opacity,transform',
    });
  }

  /* ---------- 3D portal scene ---------- */
  const scene = buildPortalScene(canvas, { isMobile, prefersReduced });

  /* ---------- Deferred editorial photos ----------
     The two source photos are ~5 MB at full resolution. They only appear in
     the About / Skills / Experience / Projects sheets, so they are attached
     AFTER the portal is up and the first frames have painted — the landing
     screen never waits on them. */
  const attachDeferredImages = () => {
    document.querySelectorAll('.eldritch-frame img[data-src]').forEach((img) => {
      const src = img.getAttribute('data-src');
      if (!src) return;
      img.removeAttribute('data-src');
      img.src = src;
    });
  };
  const scheduleImages = () => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(attachDeferredImages, { timeout: 2500 });
    } else {
      window.setTimeout(attachDeferredImages, 900);
    }
  };
  scheduleImages();

  /* ---------- Scroll track height (defines the page scroll length) ---------- */
  const scrollTrack = document.getElementById('scroll-track');
  const totalScrollVh = isMobile ? 5600 : 6800;
  scrollTrack.style.height = `${totalScrollVh}vh`;

  /* ---------- HUD sheet controller ---------- */
  const sheets = createSheetController();

  /* ---------- Scroll helpers ---------- */
  const getMaxScroll = () =>
    Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  const rawProgress = () => clamp01(window.scrollY / getMaxScroll());

  /* ---------- State ---------- */
  let progress = rawProgress();
  let targetProgress = progress;
  let lastHudP = -1;

  /* ---------- Tall-sheet reading scroll ----------
     The Experience and Projects cards can be taller than the viewport.
     A nested user-scrollable box inside the scroll-driven story swallows
     wheel/touch input and freezes the journey, so the card body is clipped
     (overflow: hidden — NOT user scrollable) and its scrollTop is driven by
     page progress past the point where the card becomes active. The card
     header stays pinned above the scrolling body.

     This applies on mobile too (the mobile CSS gives .projects-card a capped
     height + clipped body, so the same progress-driven scroll reveals all
     four items without introducing a nested scroller). */
  const tallCards = [
    { body: document.querySelector('#stage-experience .timeline'), win: SHEET_WINDOWS.experience },
    { body: document.querySelector('#stage-projects .projects-grid'), win: SHEET_WINDOWS.projects },
  ];
  const applyTallCardScroll = (p) => {
    tallCards.forEach(({ body, win }) => {
      if (!body || !win || !win.in) return;
      const inE = win.in[1];
      const outS = win.out ? win.out[0] : 1;
      const span = outS - inE;
      const t = span > 0 ? clamp01((p - inE) / span) : 0;
      const overflow = Math.max(0, body.scrollHeight - body.clientHeight);
      body.scrollTop = overflow > 0 ? t * overflow : 0;
    });
  };

  const pushHud = (p) => {
    if (Math.abs(p - lastHudP) > 0.0008 || lastHudP < 0) {
      lastHudP = p;
      hud.update(p);
      sheets.apply(p);
      applyTallCardScroll(p);
      scene.setProgressTarget(p);
    }
  };
  pushHud(progress);

  /* ---------- Pointer parallax + cursor aura ---------- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const aura = document.getElementById('cursor-aura');
  let auraTX = window.innerWidth / 2;
  let auraTY = window.innerHeight / 2;
  let auraX = auraTX;
  let auraY = auraTY;

  let lastHighlightedCard = null;
  let rafCardSpotlight = 0;

  const updateCardSpotlight = () => {
    rafCardSpotlight = 0;
    if (lastHighlightedCard) {
      const r = lastHighlightedCard.getBoundingClientRect();
      const mx = ((pointer.x - r.left) / r.width) * 100 + '%';
      const my = ((pointer.y - r.top) / r.height) * 100 + '%';
      lastHighlightedCard.style.setProperty('--mx', mx);
      lastHighlightedCard.style.setProperty('--my', my);
    }
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
      auraTX = e.clientX;
      auraTY = e.clientY;
      if (aura) aura.style.opacity = '1';

      /* Batch card spotlight via rAF - avoid getBoundingClientRect() on every event */
      if (rafCardSpotlight === 0) {
        rafCardSpotlight = requestAnimationFrame(updateCardSpotlight);
      }

      const card = e.target && e.target.closest ? e.target.closest('.project') : null;
      if (card !== lastHighlightedCard) {
        // Schedule update for next rAF frame
        if (lastHighlightedCard) {
          lastHighlightedCard.style.setProperty('--mx', '');
          lastHighlightedCard.style.setProperty('--my', '');
        }
        if (card) {
          // We'll compute position in the rAF callback, but we need rect
          // Store the card and let rAF handle it
          lastHighlightedCard = card;
        }
      }
    },
    { passive: true }
  );

  // Also handle pointerleave to clear spotlight
  window.addEventListener('pointerleave', () => {
    pointer.tx = 0;
    pointer.ty = 0;
    if (aura) aura.style.opacity = '0';
    lastHighlightedCard = null;
    if (rafCardSpotlight) {
      cancelAnimationFrame(rafCardSpotlight);
      rafCardSpotlight = 0;
    }
    if (lastHighlightedCard) {
      lastHighlightedCard.style.setProperty('--mx', '');
      lastHighlightedCard.style.setProperty('--my', '');
      lastHighlightedCard = null;
    }
  });
  window.addEventListener('pointerleave', () => {
    pointer.tx = 0;
    pointer.ty = 0;
    if (aura) aura.style.opacity = '0';
  });

  /* Recompute progress immediately on scroll for responsiveness */
  window.addEventListener(
    'scroll',
    () => {
      targetProgress = rawProgress();
    },
    { passive: true }
  );
  window.addEventListener('resize', () => {
    scene.resize();
    targetProgress = rawProgress();
  });

  /* ---------- Navigation helpers ---------- */
  const scrollToProgress = (target) => {
    const max = getMaxScroll();
    window.scrollTo({ top: max * target, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const enterBtn = document.getElementById('enter-btn');
  if (enterBtn) {
    enterBtn.addEventListener('click', () => {
      const target = isMobile ? 0.435 : STAGES.universeStart + 0.015;
      scrollToProgress(target);
    });
  }
  document.querySelectorAll('[data-scroll-to]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToProgress(parseFloat(el.getAttribute('data-scroll-to')) || 0.42);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Home') {
      e.preventDefault();
      scrollToProgress(0);
    }
    if (e.key === 'Escape') {
      scrollToProgress(STAGES.universeStart + 0.015);
    }
  });

  /* ---------- Render loop (one RAF: scroll → 3D + HUD + parallax) ---------- */
  let raf = 0;
  let last = performance.now();
  let elapsed = 0;

  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    elapsed += dt;

    /* Smooth-scroll feel: damped chase toward the real scroll progress.
       Frame-rate independent: 1 - e^(-dt*k) converges in ~0.35 s at any fps. */
    const chase = prefersReduced ? 1 : 1 - Math.exp(-dt * 11);
    progress += (targetProgress - progress) * chase;
    if (Math.abs(targetProgress - progress) < 0.00008) progress = targetProgress;

    pushHud(progress);

    /* damped pointer */
    const k = Math.min(1, dt * 4.2);
    pointer.x += (pointer.tx - pointer.x) * k;
    pointer.y += (pointer.ty - pointer.y) * k;

    if (aura) {
      const ak = Math.min(1, dt * 9);
      auraX += (auraTX - auraX) * ak;
      auraY += (auraTY - auraY) * ak;
      aura.style.transform = `translate3d(${auraX.toFixed(1)}px, ${auraY.toFixed(1)}px, 0)`;
    }

    scene.update(dt, elapsed, pointer.x, pointer.y);
    scene.render();
  };

  /* Pause rendering when the tab is hidden (battery friendly) */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  });

  /* Debug handle for console tinkering / QA */
  window.__eldritch = {
    scene,
    hud,
    scrollToProgress,
    state: {
      progress: () => progress,
      rawProgress: () => rawProgress(),
    },
  };

  raf = requestAnimationFrame(tick);
}

/* ============================================================================
 *  START
 * ========================================================================== */

function safeBoot() {
  try {
    boot();
  } catch (err) {
    console.error('[eldritch] boot failed:', err);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', safeBoot, { once: true });
} else {
  safeBoot();
}

/* re-export for console debugging */
window.__eldritchBoot = boot;


