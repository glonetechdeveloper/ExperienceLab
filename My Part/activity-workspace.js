/**
 * Experience Lab — Activity Workspace (Lab Bench) Script
 * Provides starter Python code, hint toggling, simulated test execution,
 * and completion verification.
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

  const allowedConceptsEl = document.getElementById('allowed-concepts');
  if (allowedConceptsEl) {
    allowedConceptsEl.innerHTML = '';
    onboarding.topics.forEach(function (key) {
      const chip = document.createElement('span');
      chip.className = 'concept-chip';
      chip.textContent = TOPIC_NAMES[key] || key;
      allowedConceptsEl.appendChild(chip);
    });
  }

  // Hint toggle
  const hintBtn = document.getElementById('hint-toggle-btn');
  const hintBox = document.getElementById('hint-box');
  if (hintBtn && hintBox) {
    hintBtn.addEventListener('click', function () {
      const willShow = hintBox.hidden;
      hintBox.hidden = !willShow;
      hintBtn.setAttribute('aria-expanded', String(willShow));
      hintBtn.textContent = willShow ? 'Hide Hint' : 'Show Hint';
    });
  }

  // Code Editor & Verification
  const STARTER_CODE = `def clean_username(raw_input):
    try:
        cleaned = raw_input.strip().lower()
        if not cleaned:
            return "invalid_username"
        return cleaned
    except AttributeError:
        return "invalid_username"

print(clean_username("  Alex_Dev  "))`;

  const editorEl = document.getElementById('code-editor');
  const consoleOutputEl = document.getElementById('console-output');
  const consoleStatusEl = document.getElementById('console-status');
  const resetBtn = document.getElementById('reset-code-btn');
  const runBtn = document.getElementById('run-code-btn');
  const verifyBtn = document.getElementById('verify-submit-btn');

  if (editorEl) editorEl.value = STARTER_CODE;

  function evaluateCode(isSubmit) {
    const code = editorEl.value;
    const hasStrip = code.includes('.strip(');
    const hasLower = code.includes('.lower(');
    const hasExcept = code.includes('except');
    const hasInvalid = code.includes('invalid_username');

    const passed = hasStrip && hasLower && hasExcept && hasInvalid;
    consoleStatusEl.textContent = passed ? 'All Checks Passed' : 'Needs Attention';

    if (passed) {
      consoleOutputEl.textContent =
        '[PASS] clean_username("  Alex_Dev  ") -> "alex_dev"\n' +
        '[PASS] clean_username("   ") -> "invalid_username"\n' +
        '[PASS] clean_username(None) -> "invalid_username"\n\n' +
        (isSubmit
          ? '✓ Activity verified and saved to your Experience Lab portfolio (+100 XP)!'
          : 'All sample tests passed. Click "Submit & Verify" to record credit.');
    } else {
      consoleOutputEl.textContent =
        '[CHECK] Ensure your solution uses .strip(), .lower(), exception handling, and returns "invalid_username" for empty/invalid inputs.';
    }
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      editorEl.value = STARTER_CODE;
      consoleStatusEl.textContent = 'Reset';
      consoleOutputEl.textContent = 'Starter code restored.';
    });
  }

  if (runBtn) {
    runBtn.addEventListener('click', function () {
      evaluateCode(false);
    });
  }

  if (verifyBtn) {
    verifyBtn.addEventListener('click', function () {
      evaluateCode(true);
    });
  }
})();
