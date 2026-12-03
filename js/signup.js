/**
 * Experience Lab — Sign Up Page Script
 * Keeps Light/Dark mode synced with index.html & login.html via localStorage.
 */

(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'experiencelab-theme';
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

  // Password visibility toggle
  const passwordInput = document.getElementById('password');
  const togglePasswordBtn = document.getElementById('toggle-password');

  if (passwordInput && togglePasswordBtn) {
    togglePasswordBtn.addEventListener('click', function () {
      const isHidden = passwordInput.type === 'password';
      passwordInput.type = isHidden ? 'text' : 'password';
      togglePasswordBtn.textContent = isHidden ? 'Hide' : 'Show';
      togglePasswordBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
      togglePasswordBtn.setAttribute('aria-pressed', String(isHidden));
    });
  }

  // Client-side validation & feedback
  const signupForm = document.getElementById('signup-form');
  const feedbackEl = document.getElementById('form-feedback');

  function showFeedback(message, type) {
    if (!feedbackEl) return;
    feedbackEl.textContent = message;
    feedbackEl.className = 'form-feedback ' + (type === 'success' ? 'is-success' : 'is-error');
  }

  if (signupForm) {
    signupForm.addEventListener('submit', function (event) {
      event.preventDefault();

      const fullName = document.getElementById('fullname').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = passwordInput ? passwordInput.value : '';

      if (!fullName) {
        showFeedback('Please enter your full name.', 'error');
        return;
      }

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFeedback('Please enter a valid email address.', 'error');
        return;
      }

      if (password.length < 8) {
        showFeedback('Password must be at least 8 characters long.', 'error');
        return;
      }

      try {
        localStorage.setItem(
          'experiencelab-profile',
          JSON.stringify({ name: fullName, email: email })
        );
      } catch (err) {}

      showFeedback('Account ready! Taking you to skill setup...', 'success');
      setTimeout(function () {
        window.location.href = 'skill-input.html';
      }, 650);
    });
  }
})();
