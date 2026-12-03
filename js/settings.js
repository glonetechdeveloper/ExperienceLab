/**
 * Experience Lab — Profile & Settings Script
 * Manages account details, career track switching, boundary reset,
 * and Light/Dark theme persistence across the entire platform.
 */

(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'experiencelab-theme';
  const ONBOARDING_STORAGE_KEY = 'experiencelab-onboarding';
  const PROFILE_STORAGE_KEY = 'experiencelab-profile';

  const rootEl = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeChoiceBtns = document.querySelectorAll('.theme-choice');
  const toastEl = document.getElementById('settings-toast');

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.hidden = false;
    toastEl.textContent = '✓ ' + msg;
  }

  function applyTheme(theme) {
    rootEl.setAttribute('data-theme', theme);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
    themeChoiceBtns.forEach(function (btn) {
      const isCurrent = btn.getAttribute('data-theme-choice') === theme;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-checked', String(isCurrent));
    });
  }

  applyTheme(rootEl.getAttribute('data-theme') || 'light');

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
      const next = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch (e) {}
    });
  }

  themeChoiceBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const chosen = btn.getAttribute('data-theme-choice') || 'light';
      applyTheme(chosen);
      try { localStorage.setItem(THEME_STORAGE_KEY, chosen); } catch (e) {}
      showToast('Theme updated to ' + (chosen === 'dark' ? 'Dark Mode' : 'Light Mode') + '.');
    });
  });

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

  // Account Form
  const nameInput = document.getElementById('profile-name');
  const emailInput = document.getElementById('profile-email');
  const accountForm = document.getElementById('account-form');

  try {
    const savedProfile = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (savedProfile) {
      const p = JSON.parse(savedProfile);
      if (p.name && nameInput) nameInput.value = p.name;
      if (p.email && emailInput) emailInput.value = p.email;
    }
  } catch (e) {}

  if (accountForm) {
    accountForm.addEventListener('submit', function (event) {
      event.preventDefault();
      try {
        localStorage.setItem(
          PROFILE_STORAGE_KEY,
          JSON.stringify({ name: nameInput.value.trim(), email: emailInput.value.trim() })
        );
      } catch (e) {}
      showToast('Account details saved.');
    });
  }

  // Track Selector & Reset Boundary
  const trackSelect = document.getElementById('track-select');
  const resetBoundaryBtn = document.getElementById('reset-boundary-btn');

  let onboarding = { skill: 'python', topics: ['variables', 'data-types', 'strings'], direction: 'backend' };
  try {
    const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.topics) && parsed.topics.length) onboarding.topics = parsed.topics;
      if (parsed.direction) onboarding.direction = parsed.direction;
    }
  } catch (e) {}

  if (trackSelect) {
    trackSelect.value = onboarding.direction;
    trackSelect.addEventListener('change', function () {
      onboarding.direction = trackSelect.value;
      try { localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(onboarding)); } catch (e) {}
      showToast('Active career track switched.');
    });
  }

  if (resetBoundaryBtn) {
    resetBoundaryBtn.addEventListener('click', function () {
      onboarding.topics = ['variables', 'data-types', 'strings'];
      try { localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(onboarding)); } catch (e) {}
      showToast('Python topics reset to Starter Basics (Variables, Data Types, Strings).');
    });
  }
})();
