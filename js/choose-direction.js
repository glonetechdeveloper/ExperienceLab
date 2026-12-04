/**
 * Experience Lab — Choose Direction Script
 * Reads the user's checked Python concepts from localStorage, dynamically
 * tailors each track card's concrete example, and saves the chosen direction.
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

  // Load onboarding state or use sensible starter defaults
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

  // Render checked topics in the boundary bar
  const boundaryChipsEl = document.getElementById('boundary-chips');
  if (boundaryChipsEl) {
    boundaryChipsEl.innerHTML = '';
    onboarding.topics.forEach(function (topicKey) {
      const chip = document.createElement('span');
      chip.className = 'boundary-chip';
      chip.textContent = TOPIC_NAMES[topicKey] || topicKey;
      boundaryChipsEl.appendChild(chip);
    });
  }

  // Tailor each track card's concrete example based on the user's checked topics
  const topicSet = new Set(onboarding.topics);
  const hasLoops = topicSet.has('loops');
  const hasExceptions = topicSet.has('exceptions');
  const hasFunctions = topicSet.has('functions');
  const hasLists = topicSet.has('lists-dicts');

  function updateCardExamples() {
    const backendEl = document.getElementById('example-backend');
    const mlEl = document.getElementById('example-ml');
    const autoEl = document.getElementById('example-automation');
    const gameEl = document.getElementById('example-game-app');

    if (backendEl) {
      if (hasLoops && hasExceptions) {
        backendEl.textContent =
          'Batch-parse server access logs in a loop and catch malformed request lines safely.';
      } else if (hasFunctions) {
        backendEl.textContent =
          'Write reusable route helper functions that normalize and validate API user payloads.';
      } else {
        backendEl.textContent =
          'Sanitize incoming API username strings and compute service rate-limit variables.';
      }
    }

    if (mlEl) {
      if (hasLoops && hasLists) {
        mlEl.textContent =
          'Iterate through raw feature lists, clean text labels, and filter out invalid readings.';
      } else if (hasExceptions) {
        mlEl.textContent =
          'Guard precision calculations against division-by-zero and handle missing text inputs.';
      } else {
        mlEl.textContent =
          'Standardize raw dataset text prompts and track model validation loss variables.';
      }
    }

    if (autoEl) {
      if (hasLoops && hasExceptions) {
        autoEl.textContent =
          'Scan batches of client filenames, reformat them cleanly, and skip broken entries.';
      } else if (hasLists) {
        autoEl.textContent =
          'Filter daily CSV export lists and look up webhook settings from config dictionaries.';
      } else {
        autoEl.textContent =
          'Format automated team alert strings and calculate backup retention variables.';
      }
    }

    if (gameEl) {
      if (hasLoops && hasLists) {
        gameEl.textContent =
          'Loop through turn-based inventory items, update player stats, and resolve round rules.';
      } else if (hasFunctions) {
        gameEl.textContent =
          'Build modular damage, score, and command-parsing functions for a text adventure.';
      } else {
        gameEl.textContent =
          'Track player health variables, parse movement strings, and branch on game conditions.';
      }
    }
  }

  updateCardExamples();

  // Direction selection
  const directionCards = document.querySelectorAll('.direction-card');
  const actionStatusEl = document.getElementById('action-status');
  const launchLabBtn = document.getElementById('launch-lab-btn');

  function selectDirection(directionKey) {
    onboarding.direction = directionKey;

    directionCards.forEach(function (card) {
      const isSelected = card.getAttribute('data-direction') === directionKey;
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-checked', String(isSelected));
    });

    if (actionStatusEl) {
      actionStatusEl.innerHTML =
        'Selected: <strong>' +
        DIRECTION_NAMES[directionKey] +
        '</strong> — ready to unlock your 5 Experience Modes.';
    }
  }

  directionCards.forEach(function (card) {
    card.addEventListener('click', function () {
      const dir = card.getAttribute('data-direction');
      if (dir) selectDirection(dir);
    });
  });

  selectDirection(onboarding.direction);

  if (launchLabBtn) {
    launchLabBtn.addEventListener('click', function () {
      try {
        localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(onboarding));
      } catch (err) {}

      window.location.href = 'dashboard.html';
    });
  }
})();
