/**
 * Experience Lab — Tasks Workspace Script
 * Renders bite-sized 10–15 minute Python drills filtered by concept & track.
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

  const DIRECTION_NAMES = {
    backend: 'Backend Development',
    ml: 'Machine Learning & Data',
    automation: 'Automation & Scripting',
    'game-app': 'Game & App Logic',
  };

  let onboarding = { direction: 'backend', topics: ['variables', 'data-types', 'strings'] };
  try {
    const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.direction && DIRECTION_NAMES[parsed.direction]) onboarding.direction = parsed.direction;
    }
  } catch (e) {}

  const trackBadge = document.getElementById('track-badge');
  if (trackBadge) trackBadge.textContent = DIRECTION_NAMES[onboarding.direction];

  const TASKS = [
    {
      id: 't1',
      concept: 'strings',
      conceptLabel: 'Strings',
      time: '10 min',
      xp: '+35 XP',
      title: 'Sanitize 5 Incoming Username Strings for a Database',
      desc: 'Strip outer spaces, convert to lowercase, and replace internal spaces with underscores.',
      code: `raw_name = "  Maya Lin  "\nclean_name = raw_name.strip().lower().replace(" ", "_")\nprint(clean_name)`,
    },
    {
      id: 't2',
      concept: 'variables',
      conceptLabel: 'Variables',
      time: '10 min',
      xp: '+30 XP',
      title: 'Compute API Rate-Limit Remaining Quota',
      desc: 'Store daily request limits and used counts, then output remaining quota for the response header.',
      code: `daily_limit = 500\nused_today = 387\nremaining = daily_limit - used_today\nprint("X-RateLimit-Remaining:", remaining)`,
    },
    {
      id: 't3',
      concept: 'loops',
      conceptLabel: 'Loops',
      time: '12 min',
      xp: '+45 XP',
      title: 'Count Failed HTTP Responses in a Log Batch',
      desc: 'Iterate through status codes and count every response >= 400.',
      code: `codes = [200, 201, 404, 500, 200, 429]\nerrors = 0\nfor c in codes:\n    if c >= 400:\n        errors += 1`,
    },
    {
      id: 't4',
      concept: 'exceptions',
      conceptLabel: 'Exception Handling',
      time: '15 min',
      xp: '+50 XP',
      title: 'Guard Staging Port Parsing Against Non-Numeric Env',
      desc: 'Wrap int() conversion in try/except ValueError and fall back to port 8000.',
      code: `raw_port = "abc"\ntry:\n    port = int(raw_port)\nexcept ValueError:\n    port = 8000`,
    },
  ];

  let activeFilter = 'all';
  const completedIds = new Set();

  const gridEl = document.getElementById('tasks-grid');
  const repsCounterEl = document.getElementById('reps-counter');

  function updateCounter() {
    if (repsCounterEl) {
      repsCounterEl.textContent = completedIds.size + (completedIds.size === 1 ? ' Rep Done' : ' Reps Done');
    }
  }

  function renderTasks() {
    const items = TASKS.filter(function (t) {
      return activeFilter === 'all' || t.concept === activeFilter;
    });

    gridEl.innerHTML = '';
    items.forEach(function (task) {
      const isDone = completedIds.has(task.id);
      const card = document.createElement('article');
      card.className = 'task-card' + (isDone ? ' is-done' : '');

      card.innerHTML =
        '<div class="task-top">' +
        '  <span class="task-concept">' + task.conceptLabel + '</span>' +
        '  <span class="task-time">' + task.time + '</span>' +
        '</div>' +
        '<h2>' + task.title + '</h2>' +
        '<p>' + task.desc + '</p>' +
        '<pre class="task-snippet"><code>' + task.code + '</code></pre>' +
        '<div class="task-footer">' +
        '  <span class="task-xp">' + task.xp + '</span>' +
        '  <button type="button" class="btn ' + (isDone ? 'btn-done' : 'btn-primary') + '">' +
        (isDone ? '✓ Completed' : 'Complete Drill') +
        '</button>' +
        '</div>';

      const btn = card.querySelector('button');
      btn.addEventListener('click', function () {
        if (completedIds.has(task.id)) completedIds.delete(task.id);
        else completedIds.add(task.id);
        updateCounter();
        renderTasks();
      });

      gridEl.appendChild(card);
    });
  }

  document.querySelectorAll('.filter-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeFilter = btn.getAttribute('data-concept') || 'all';
      document.querySelectorAll('.filter-btn').forEach(function (other) {
        const isCurrent = other === btn;
        other.classList.toggle('is-active', isCurrent);
        other.setAttribute('aria-selected', String(isCurrent));
      });
      renderTasks();
    });
  });

  updateCounter();
  renderTasks();
})();
