/**
 * Experience Lab — User Dashboard Script
 * Handles:
 *  - Collapsible desktop sidebar (persisted in localStorage)
 *  - Left-opening mobile sidebar drawer
 *  - Light/Dark theme persistence
 *  - Creative personalized greeting, boundary progress & activities
 */

(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'experiencelab-theme';
  const SIDEBAR_COLLAPSE_KEY = 'experiencelab-sidebar-collapsed';
  const ONBOARDING_STORAGE_KEY = 'experiencelab-onboarding';
  const PROFILE_STORAGE_KEY = 'experiencelab-profile';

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
      try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch (err) {}
    });
  }

  // -------------------------------------------------------------------------
  // Collapsible Desktop Sidebar + Mobile Drawer
  // -------------------------------------------------------------------------
  const appSidebar = document.getElementById('app-sidebar');
  const collapseBtn = document.getElementById('sidebar-collapse-btn');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarCloseBtn = document.getElementById('sidebar-close-btn');

  // Sync body class from early-init class
  if (rootEl.classList.contains('sidebar-collapsed-init')) {
    document.body.classList.add('sidebar-collapsed');
    rootEl.classList.remove('sidebar-collapsed-init');
    if (collapseBtn) {
      collapseBtn.setAttribute('aria-expanded', 'false');
      collapseBtn.setAttribute('aria-label', 'Expand sidebar');
      collapseBtn.setAttribute('title', 'Expand sidebar');
    }
  }

  if (collapseBtn) {
    collapseBtn.addEventListener('click', function () {
      const isCollapsed = document.body.classList.toggle('sidebar-collapsed');
      collapseBtn.setAttribute('aria-expanded', String(!isCollapsed));
      collapseBtn.setAttribute('aria-label', isCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
      collapseBtn.setAttribute('title', isCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
      try {
        localStorage.setItem(SIDEBAR_COLLAPSE_KEY, String(isCollapsed));
      } catch (err) {}
    });
  }

  function setMobileSidebarOpen(isOpen) {
    if (!mobileMenuBtn || !appSidebar || !sidebarBackdrop) return;
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));

    if (isOpen) {
      sidebarBackdrop.hidden = false;
      requestAnimationFrame(function () {
        sidebarBackdrop.classList.add('is-visible');
        appSidebar.classList.add('is-open');
      });
      document.body.classList.add('sidebar-open');
    } else {
      sidebarBackdrop.classList.remove('is-visible');
      appSidebar.classList.remove('is-open');
      document.body.classList.remove('sidebar-open');
      setTimeout(function () {
        if (!appSidebar.classList.contains('is-open')) sidebarBackdrop.hidden = true;
      }, 260);
    }
  }

  if (mobileMenuBtn && appSidebar && sidebarBackdrop) {
    mobileMenuBtn.addEventListener('click', function () {
      setMobileSidebarOpen(!appSidebar.classList.contains('is-open'));
    });
    if (sidebarCloseBtn) {
      sidebarCloseBtn.addEventListener('click', function () { setMobileSidebarOpen(false); });
    }
    sidebarBackdrop.addEventListener('click', function () { setMobileSidebarOpen(false); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && appSidebar.classList.contains('is-open')) {
        setMobileSidebarOpen(false);
      }
    });
  }

  // -------------------------------------------------------------------------
  // Personalized Greeting & Dashboard Data
  // -------------------------------------------------------------------------
  let firstName = 'Builder';
  try {
    const profileRaw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (profileRaw) {
      const profile = JSON.parse(profileRaw);
      if (profile.name && profile.name.trim()) {
        firstName = profile.name.trim().split(/\s+/)[0];
      }
    }
  } catch (e) {}

  const ALL_TOPICS = [
    { key: 'variables', label: 'Variables' },
    { key: 'data-types', label: 'Data Types' },
    { key: 'strings', label: 'Strings' },
    { key: 'conditionals', label: 'Conditionals' },
    { key: 'loops', label: 'Loops' },
    { key: 'functions', label: 'Functions' },
    { key: 'lists-dicts', label: 'Lists & Dicts' },
    { key: 'exceptions', label: 'Exception Handling' },
  ];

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
      if (Array.isArray(parsed.topics) && parsed.topics.length > 0) onboarding.topics = parsed.topics;
      if (parsed.direction && DIRECTION_NAMES[parsed.direction]) onboarding.direction = parsed.direction;
    }
  } catch (err) {}

  const trackName = DIRECTION_NAMES[onboarding.direction];
  const unlockedSet = new Set(onboarding.topics);
  const unlockedCount = unlockedSet.size;
  const totalCount = ALL_TOPICS.length;
  const percent = Math.round((unlockedCount / totalCount) * 100);

  const GREETINGS = [
    'Back at the bench, ' + firstName + '? Let’s ship something real.',
    'Hey ' + firstName + ', your ' + trackName + ' lab is warmed up.',
    'Good to see you, ' + firstName + ' — ready for a quick rep or a build?',
    'Welcome back, ' + firstName + '. Time to turn syntax into proof.',
  ];
  const greetingIndex = new Date().getMinutes() % GREETINGS.length;

  const greetingEl = document.getElementById('dash-greeting');
  const contextLineEl = document.getElementById('dash-context-line');
  const trackSublabelEl = document.getElementById('track-sublabel');

  if (greetingEl) greetingEl.textContent = GREETINGS[greetingIndex];
  if (contextLineEl) {
    contextLineEl.textContent = 'Python · ' + trackName + ' · ' + unlockedCount + ' concepts unlocked';
  }
  if (trackSublabelEl) trackSublabelEl.textContent = 'Scoped for ' + trackName;

  const statTopicsRatio = document.getElementById('stat-topics-ratio');
  const progressPercentEl = document.getElementById('progress-percent');
  const progressFillEl = document.getElementById('topics-progress-fill');
  const progressBarEl = document.getElementById('topics-progressbar');
  const topicsListEl = document.getElementById('dashboard-topics-list');

  if (statTopicsRatio) statTopicsRatio.textContent = unlockedCount + ' / ' + totalCount;
  if (progressPercentEl) progressPercentEl.textContent = percent + '%';
  if (progressFillEl) progressFillEl.style.width = percent + '%';
  if (progressBarEl) progressBarEl.setAttribute('aria-valuenow', String(percent));

  if (topicsListEl) {
    topicsListEl.innerHTML = '';
    ALL_TOPICS.forEach(function (item) {
      const pill = document.createElement('span');
      const isUnlocked = unlockedSet.has(item.key);
      pill.className = 'topic-pill' + (isUnlocked ? ' is-unlocked' : '');
      pill.textContent = (isUnlocked ? '✓ ' : '') + item.label;
      topicsListEl.appendChild(pill);
    });
  }

  const ACTIVITIES_BY_TRACK = {
    backend: [
      {
        mode: 'Simulation',
        time: '15 min left',
        pct: 65,
        title: 'Sanitize Incoming API Username Payloads',
        desc: 'Clean whitespace, normalize casing, and guard against empty strings.',
      },
      {
        mode: 'Project',
        time: '25 min',
        pct: 35,
        title: 'CLI Rate-Limit Quota Checker',
        desc: 'Compute remaining user requests and flag threshold warnings.',
      },
      {
        mode: 'Game',
        time: '5 min',
        pct: 10,
        title: 'Bug Hunt: Broken Staging Config',
        desc: 'Spot and fix 3 type-mismatch bugs before deployment.',
      },
    ],
    ml: [
      {
        mode: 'Simulation',
        time: '15 min left',
        pct: 50,
        title: 'Preprocess Raw Sentiment Text Reviews',
        desc: 'Standardize messy user feedback strings for model inference.',
      },
      {
        mode: 'Task',
        time: '10 min',
        pct: 30,
        title: 'Validation Loss Delta Tracker',
        desc: 'Compare epoch loss variables and flag training improvements.',
      },
      {
        mode: 'Quiz',
        time: '5 min',
        pct: 15,
        title: 'Data Cleaning Edge-Case Check',
        desc: 'Predict how string & type conversions behave on missing values.',
      },
    ],
    automation: [
      {
        mode: 'Project',
        time: '20 min left',
        pct: 40,
        title: 'Invoice Filename Standardizer',
        desc: 'Convert messy client filenames into clean snake_case outputs.',
      },
      {
        mode: 'Task',
        time: '8 min',
        pct: 25,
        title: 'Morning Slack Status Formatter',
        desc: 'Build readable alert strings from raw service identifiers.',
      },
      {
        mode: 'Game',
        time: '6 min',
        pct: 10,
        title: 'Regex-Free String Cleanup Sprint',
        desc: 'Parse ticket IDs from email subjects under a 60-second timer.',
      },
    ],
    'game-app': [
      {
        mode: 'Project',
        time: '20 min left',
        pct: 60,
        title: 'Text Adventure Command Parser',
        desc: 'Normalize player commands and route valid actions cleanly.',
      },
      {
        mode: 'Task',
        time: '10 min',
        pct: 30,
        title: 'Player Health & Shield Calculator',
        desc: 'Compute damage variables and clamp minimum HP at zero.',
      },
      {
        mode: 'Quiz',
        time: '5 min',
        pct: 15,
        title: 'State & String Edge Cases',
        desc: 'Check how player input casing affects command matching.',
      },
    ],
  };

  const MODE_ROUTES = {
    Project: 'projects.html',
    Simulation: 'simulations.html',
    Task: 'tasks.html',
    Quiz: 'quizzes.html',
    Game: 'games.html',
  };

  const activitiesEl = document.getElementById('unfinished-activities');
  if (activitiesEl) {
    const items = ACTIVITIES_BY_TRACK[onboarding.direction] || ACTIVITIES_BY_TRACK.backend;
    activitiesEl.innerHTML = '';
    items.forEach(function (act) {
      const target = MODE_ROUTES[act.mode] || 'experience-hub.html';
      const card = document.createElement('article');
      card.className = 'activity-card';
      card.innerHTML =
        '<div class="activity-body">' +
        '  <div class="activity-meta"><strong>' + act.mode + '</strong> · ' + act.time + ' · ' + act.pct + '% complete</div>' +
        '  <h3>' + act.title + '</h3>' +
        '  <p>' + act.desc + '</p>' +
        '  <div class="mini-progress" aria-hidden="true"><div class="mini-progress-fill" style="width: ' + act.pct + '%;"></div></div>' +
        '</div>' +
        '<a href="' + target + '" class="btn btn-primary btn-sm">Resume →</a>';
      activitiesEl.appendChild(card);
    });
  }
})();
