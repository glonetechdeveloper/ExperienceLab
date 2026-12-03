/**
 * Experience Lab — Progress & Portfolio Script
 * Displays completed projects, mastered concepts, and provides one-click
 * resume / GitHub README summary copying.
 */

(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'experiencelab-theme';
  const ONBOARDING_STORAGE_KEY = 'experiencelab-onboarding';
  const rootEl = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    rootEl.setAttribute('data-theme', theme);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }
  applyTheme(rootEl.getAttribute('data-theme') || 'light');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
      const next = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch (e) {}
    });
  }

  // Left-opening mobile sidebar
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileSidebar = document.getElementById('mobile-sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarCloseBtn = document.getElementById('sidebar-close-btn');

  function setSidebarOpen(isOpen) {
    if (!mobileMenuBtn || !mobileSidebar || !sidebarBackdrop) return;
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileSidebar.setAttribute('aria-hidden', String(!isOpen));
    if (isOpen) {
      sidebarBackdrop.hidden = false;
      requestAnimationFrame(function () {
        sidebarBackdrop.classList.add('is-visible');
        mobileSidebar.classList.add('is-open');
      });
      document.body.classList.add('sidebar-open');
    } else {
      sidebarBackdrop.classList.remove('is-visible');
      mobileSidebar.classList.remove('is-open');
      document.body.classList.remove('sidebar-open');
      setTimeout(function () {
        if (!mobileSidebar.classList.contains('is-open')) sidebarBackdrop.hidden = true;
      }, 280);
    }
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', function () { setSidebarOpen(!mobileSidebar.classList.contains('is-open')); });
  if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', function () { setSidebarOpen(false); });
  if (sidebarBackdrop) sidebarBackdrop.addEventListener('click', function () { setSidebarOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileSidebar && mobileSidebar.classList.contains('is-open')) setSidebarOpen(false);
  });

  const TOPIC_NAMES = {
    variables: 'Variables',
    'data-types': 'Data Types',
    strings: 'Strings',
    conditionals: 'Conditionals',
    loops: 'Loops',
    functions: 'Functions',
    'lists-dicts': 'Lists & Dicts',
    exceptions: 'Exception Handling',
  };

  const DIRECTION_NAMES = {
    backend: 'Backend Development',
    ml: 'Machine Learning & Data',
    automation: 'Automation & Scripting',
    'game-app': 'Game & App Logic',
  };

  let onboarding = { topics: ['variables', 'data-types', 'strings'], direction: 'backend' };
  try {
    const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.topics) && parsed.topics.length) onboarding.topics = parsed.topics;
      if (parsed.direction && DIRECTION_NAMES[parsed.direction]) onboarding.direction = parsed.direction;
    }
  } catch (e) {}

  const trackBadge = document.getElementById('track-badge');
  if (trackBadge) trackBadge.textContent = DIRECTION_NAMES[onboarding.direction];

  const masteredCountEl = document.getElementById('mastered-count');
  if (masteredCountEl) masteredCountEl.textContent = String(onboarding.topics.length);

  const conceptsListEl = document.getElementById('mastered-concepts-list');
  if (conceptsListEl) {
    conceptsListEl.innerHTML = '';
    onboarding.topics.forEach(function (t) {
      const chip = document.createElement('span');
      chip.className = 'concept-chip';
      chip.textContent = '✓ ' + (TOPIC_NAMES[t] || t);
      conceptsListEl.appendChild(chip);
    });
  }

  const COMPLETED_PROJECTS = [
    {
      title: 'API Request Payload Validator',
      date: 'Completed',
      summary: 'Built a Python input sanitizer handling whitespace, casing, and empty/non-string edge cases.',
      tags: ['Python', 'Strings', 'Exception Handling'],
    },
    {
      title: 'CLI Rate-Limit Quota Checker',
      date: 'Completed',
      summary: 'Implemented threshold logic to compute remaining API session quota and warn near limits.',
      tags: ['Python', 'Variables', 'Conditionals'],
    },
    {
      title: 'Server Access Log Parser',
      date: 'Completed',
      summary: 'Parsed HTTP log batches and safely skipped malformed lines without halting execution.',
      tags: ['Python', 'Loops', 'Strings'],
    },
  ];

  const projectsListEl = document.getElementById('completed-projects-list');
  if (projectsListEl) {
    projectsListEl.innerHTML = '';
    COMPLETED_PROJECTS.forEach(function (p) {
      const item = document.createElement('article');
      item.className = 'record-item';
      const tagsHtml = p.tags.map(function (tag) { return '<span class="record-tag">' + tag + '</span>'; }).join('');
      item.innerHTML =
        '<div class="record-top"><strong>' + p.title + '</strong><span class="record-date">' + p.date + '</span></div>' +
        '<p>' + p.summary + '</p>' +
        '<div class="record-tags">' + tagsHtml + '</div>';
      projectsListEl.appendChild(item);
    });
  }

  // Export / Copy Helpers
  const copyToastEl = document.getElementById('copy-toast');
  const copyResumeBtn = document.getElementById('copy-resume-btn');
  const copyGithubBtn = document.getElementById('copy-github-btn');

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
    }
    if (copyToastEl) {
      copyToastEl.hidden = false;
      copyToastEl.textContent = '✓ ' + label + ' copied to clipboard!';
    }
  }

  if (copyResumeBtn) {
    copyResumeBtn.addEventListener('click', function () {
      const bullets = COMPLETED_PROJECTS.map(function (p) {
        return '- ' + p.title + ': ' + p.summary;
      }).join('\n');
      copyText(bullets, 'Resume bullets');
    });
  }

  if (copyGithubBtn) {
    copyGithubBtn.addEventListener('click', function () {
      const readme =
        '### Experience Lab Portfolio (' + DIRECTION_NAMES[onboarding.direction] + ')\n' +
        COMPLETED_PROJECTS.map(function (p) {
          return '- **' + p.title + '** — ' + p.summary;
        }).join('\n');
      copyText(readme, 'GitHub README summary');
    });
  }
})();
