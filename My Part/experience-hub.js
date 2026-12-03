/**
 * Experience Lab — Experience Hub Script
 * Personalizes the 5 experience modes to the learner's active track & boundary,
 * and handles mood/time filtering + left-opening mobile sidebar.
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
      const nextLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      themeToggleBtn.setAttribute('aria-label', nextLabel);
      themeToggleBtn.setAttribute('title', nextLabel);
    }
  }

  applyTheme(rootEl.getAttribute('data-theme') || 'light');

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
      const current = rootEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch (err) {}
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
        if (!mobileSidebar.classList.contains('is-open')) {
          sidebarBackdrop.hidden = true;
        }
      }, 280);
    }
  }

  if (mobileMenuBtn && mobileSidebar && sidebarBackdrop) {
    mobileMenuBtn.addEventListener('click', function () {
      setSidebarOpen(!mobileSidebar.classList.contains('is-open'));
    });
    if (sidebarCloseBtn) {
      sidebarCloseBtn.addEventListener('click', function () {
        setSidebarOpen(false);
      });
    }
    sidebarBackdrop.addEventListener('click', function () {
      setSidebarOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && mobileSidebar.classList.contains('is-open')) {
        setSidebarOpen(false);
      }
    });
  }

  // Load onboarding context
  const DIRECTION_NAMES = {
    backend: 'Backend Development',
    ml: 'Machine Learning & Data',
    automation: 'Automation & Scripting',
    'game-app': 'Game & App Logic',
  };

  let onboarding = {
    skill: 'python',
    topics: ['variables', 'data-types', 'strings'],
    direction: 'backend',
  };

  try {
    const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.topics) && parsed.topics.length > 0) {
        onboarding.topics = parsed.topics;
      }
      if (parsed.direction && DIRECTION_NAMES[parsed.direction]) {
        onboarding.direction = parsed.direction;
      }
    }
  } catch (err) {}

  const hubTrackBadge = document.getElementById('hub-track-badge');
  const hubTopicsCount = document.getElementById('hub-topics-count');

  if (hubTrackBadge) {
    hubTrackBadge.textContent = DIRECTION_NAMES[onboarding.direction];
  }
  if (hubTopicsCount) {
    const count = onboarding.topics.length;
    hubTopicsCount.textContent = count === 1 ? '1 Concept Active' : count + ' Concepts Active';
  }

  // Populate tailored samples per track
  const SAMPLES_BY_TRACK = {
    backend: {
      project: 'CLI Request Rate-Limit Checker & Formatter',
      simulation: 'Sanitize & Validate Incoming API Usernames',
      task: 'Normalize Incoming Route Paths & Query Keys',
      quiz: 'Predict Output on Edge-Case String Payloads',
      game: 'Bug Hunt: Fix 3 Staging Config Type Errors',
    },
    ml: {
      project: 'Raw Sensor Dataset Cleaner & Validator',
      simulation: 'Preprocess & Guard Sentiment Text Reviews',
      task: 'Track Epoch Validation Loss Improvement',
      quiz: 'Spot Type-Conversion Pitfalls in Feature Data',
      game: 'Precision Zero-Division Debugging Sprint',
    },
    automation: {
      project: 'Batch Invoice Filename Standardizer',
      simulation: 'Parse & Verify Automated Email Triggers',
      task: 'Format Team Slack Alert Status Strings',
      quiz: 'Predict Script Behavior on Missing Config Keys',
      game: '60-Second Ticket ID Extraction Challenge',
    },
    'game-app': {
      project: 'Text Adventure Command Parser & Router',
      simulation: 'Triage Broken Turn-Based Combat Calculations',
      task: 'Build Player Health & Shield Clamp Logic',
      quiz: 'Check Command Casing & State Edge Cases',
      game: 'Fix 3 Inventory State Bugs Before Game Over',
    },
  };

  const samples = SAMPLES_BY_TRACK[onboarding.direction] || SAMPLES_BY_TRACK.backend;
  const projectEl = document.getElementById('sample-project');
  const simEl = document.getElementById('sample-simulation');
  const taskEl = document.getElementById('sample-task');
  const quizEl = document.getElementById('sample-quiz');
  const gameEl = document.getElementById('sample-game');

  if (projectEl) projectEl.textContent = samples.project;
  if (simEl) simEl.textContent = samples.simulation;
  if (taskEl) taskEl.textContent = samples.task;
  if (quizEl) quizEl.textContent = samples.quiz;
  if (gameEl) gameEl.textContent = samples.game;

  // Mood / Time filtering
  const filterBtns = document.querySelectorAll('.filter-btn');
  const modeCards = document.querySelectorAll('.mode-card');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach(function (other) {
        const isActive = other === btn;
        other.classList.toggle('is-active', isActive);
        other.setAttribute('aria-selected', String(isActive));
      });

      modeCards.forEach(function (card) {
        const category = card.getAttribute('data-category');
        card.hidden = filter !== 'all' && category !== filter;
      });
    });
  });

  // Mode launch navigation
  const MODE_ROUTES = {
    Projects: 'projects.html',
    Simulations: 'simulations.html',
    Tasks: 'tasks.html',
    Quizzes: 'quizzes.html',
    Games: 'games.html',
  };

  document.querySelectorAll('.mode-launch-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const modeName = btn.getAttribute('data-mode') || 'Projects';
      const target = MODE_ROUTES[modeName] || 'projects.html';
      window.location.href = target;
    });
  });
})();
