/**
 * Experience Lab — Skill & Topic Input Script
 * Captures the user's skill and exact checked topics, persists them to
 * localStorage, and advances to choose-direction.html.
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

  // Topic labels for summary preview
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

  const checkboxes = Array.from(document.querySelectorAll('input[name="topic"]'));
  const selectedCountEl = document.getElementById('selected-count');
  const selectedPreviewEl = document.getElementById('selected-preview');
  const topicErrorEl = document.getElementById('topic-error');

  const selectBasicsBtn = document.getElementById('select-basics-btn');
  const selectAllBtn = document.getElementById('select-all-btn');
  const clearAllBtn = document.getElementById('clear-all-btn');
  const continueBtn = document.getElementById('continue-btn');

  // Restore previous selections if present
  try {
    const savedRaw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (savedRaw) {
      const saved = JSON.parse(savedRaw);
      if (Array.isArray(saved.topics) && saved.topics.length > 0) {
        const savedSet = new Set(saved.topics);
        checkboxes.forEach(function (box) {
          box.checked = savedSet.has(box.value);
        });
      }
    }
  } catch (err) {}

  function getSelectedTopics() {
    return checkboxes
      .filter(function (box) {
        return box.checked;
      })
      .map(function (box) {
        return box.value;
      });
  }

  function updateSummary() {
    const selected = getSelectedTopics();
    if (topicErrorEl) topicErrorEl.textContent = '';

    if (selectedCountEl) {
      selectedCountEl.textContent =
        selected.length === 1 ? '1 concept selected' : selected.length + ' concepts selected';
    }

    if (selectedPreviewEl) {
      if (selected.length === 0) {
        selectedPreviewEl.textContent = 'Select at least one concept above';
      } else {
        selectedPreviewEl.textContent = selected
          .map(function (key) {
            return TOPIC_NAMES[key] || key;
          })
          .join(', ');
      }
    }
  }

  checkboxes.forEach(function (box) {
    box.addEventListener('change', updateSummary);
  });

  if (selectBasicsBtn) {
    selectBasicsBtn.addEventListener('click', function () {
      const basics = new Set(['variables', 'data-types', 'strings', 'conditionals']);
      checkboxes.forEach(function (box) {
        box.checked = basics.has(box.value);
      });
      updateSummary();
    });
  }

  if (selectAllBtn) {
    selectAllBtn.addEventListener('click', function () {
      checkboxes.forEach(function (box) {
        box.checked = true;
      });
      updateSummary();
    });
  }

  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', function () {
      checkboxes.forEach(function (box) {
        box.checked = false;
      });
      updateSummary();
    });
  }

  if (continueBtn) {
    continueBtn.addEventListener('click', function () {
      const selected = getSelectedTopics();
      if (selected.length === 0) {
        if (topicErrorEl) {
          topicErrorEl.textContent = 'Please select at least one concept you know.';
        }
        return;
      }

      try {
        const existingRaw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
        const existing = existingRaw ? JSON.parse(existingRaw) : {};
        localStorage.setItem(
          ONBOARDING_STORAGE_KEY,
          JSON.stringify({
            skill: 'python',
            topics: selected,
            direction: existing.direction || null,
          })
        );
      } catch (err) {}

      window.location.href = 'choose-direction.html';
    });
  }

  updateSummary();
})();
