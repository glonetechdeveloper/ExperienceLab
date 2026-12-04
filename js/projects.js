/**
 * Experience Lab — Projects Workspace Script
 * Filters real-world mini-projects by the user's unlocked Python topics & track.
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

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', function () { setSidebarOpen(!mobileSidebar.classList.contains('is-open')); });
  }
  if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', function () { setSidebarOpen(false); });
  if (sidebarBackdrop) sidebarBackdrop.addEventListener('click', function () { setSidebarOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileSidebar && mobileSidebar.classList.contains('is-open')) setSidebarOpen(false);
  });

  // Load onboarding context
  const DIRECTION_NAMES = {
    backend: 'Backend Development',
    ml: 'Machine Learning & Data',
    automation: 'Automation & Scripting',
    'game-app': 'Game & App Logic',
  };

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

  const unlockedSet = new Set(onboarding.topics);

  const PROJECTS = [
    {
      id: 'api-validator',
      track: 'backend',
      difficulty: 'Starter',
      time: '25 min',
      title: 'Simple API Request Payload Validator',
      desc: 'Validate incoming signup usernames and email strings, strip whitespace, and return clean error messages.',
      concepts: ['variables', 'strings'],
      steps: [
        'Store raw username and email inputs in Python variables.',
        'Strip leading/trailing whitespace and normalize to lowercase.',
        'Verify the cleaned string is non-empty and contains "@" for email.',
        'Print a structured validation summary for the caller.',
      ],
    },
    {
      id: 'rate-limiter-cli',
      track: 'backend',
      difficulty: 'Starter',
      time: '30 min',
      title: 'CLI Rate-Limit & Quota Checker',
      desc: 'Compute remaining API quota for a user session and flag warnings when thresholds are crossed.',
      concepts: ['variables', 'data-types', 'conditionals'],
      steps: [
        'Define max_requests, used_requests, and warning_threshold variables.',
        'Calculate remaining requests and percentage used.',
        'Use if/elif/else to classify status as OK, Near Limit, or Blocked.',
      ],
    },
    {
      id: 'safe-log-parser',
      track: 'backend',
      difficulty: 'Intermediate',
      time: '35 min',
      title: 'Crash-Proof Server Access Log Parser',
      desc: 'Iterate over raw HTTP access logs, extract endpoints, and catch malformed lines without crashing.',
      concepts: ['strings', 'loops', 'exceptions'],
      steps: [
        'Loop through a list of raw HTTP log lines.',
        'Split each line into method, path, and status code.',
        'Wrap integer conversion in try/except ValueError.',
        'Summarize valid endpoints and total skipped lines.',
      ],
    },
    {
      id: 'review-cleaner',
      track: 'ml',
      difficulty: 'Starter',
      time: '25 min',
      title: 'NLP Text Review Normalizer',
      desc: 'Clean raw customer feedback strings before passing them into a sentiment scoring pipeline.',
      concepts: ['variables', 'strings'],
      steps: [
        'Trim whitespace and convert raw review text to lowercase.',
        'Replace double spaces and count total words.',
        'Output a clean normalized string ready for tokenization.',
      ],
    },
    {
      id: 'sensor-filter',
      track: 'ml',
      difficulty: 'Intermediate',
      time: '35 min',
      title: 'Corrupted Sensor Data Filter',
      desc: 'Clean raw numeric sensor readings, skip non-numeric entries, and compute clean feature averages.',
      concepts: ['loops', 'lists-dicts', 'exceptions'],
      steps: [
        'Create an empty list for valid float readings.',
        'Loop over raw string inputs and attempt float() conversion.',
        'Catch ValueError on corrupted entries and compute mean of valid values.',
      ],
    },
    {
      id: 'alert-formatter',
      track: 'automation',
      difficulty: 'Starter',
      time: '20 min',
      title: 'Automated Team Status Alert Builder',
      desc: 'Transform raw worker names and job durations into formatted Slack-ready status messages.',
      concepts: ['variables', 'strings', 'data-types'],
      steps: [
        'Store service_name, duration_sec, and status variables.',
        'Clean underscores and format the service name in title case.',
        'Build a formatted alert string with clear status tags.',
      ],
    },
    {
      id: 'invoice-renamer',
      track: 'automation',
      difficulty: 'Intermediate',
      time: '30 min',
      title: 'Batch Invoice Filename Standardizer',
      desc: 'Process messy client filenames into clean snake_case names while skipping files without extensions.',
      concepts: ['strings', 'loops', 'exceptions'],
      steps: [
        'Iterate over a list of raw invoice filenames.',
        'Split filename and extension safely inside try/except.',
        'Replace spaces with underscores and print the standardized name.',
      ],
    },
    {
      id: 'command-parser',
      track: 'game-app',
      difficulty: 'Starter',
      time: '25 min',
      title: 'Text Adventure Command Parser',
      desc: 'Normalize player text commands and calculate stamina/health updates for a CLI game loop.',
      concepts: ['variables', 'strings', 'conditionals'],
      steps: [
        'Read and normalize the player command string.',
        'Check if the command matches move, inspect, or rest.',
        'Update player health/stamina variables accordingly.',
      ],
    },
  ];

  let activeDifficulty = 'all';
  let onlyUnlocked = true;
  let selectedProjectId = null;
  const completedStepsByProject = {};

  const projectsListEl = document.getElementById('projects-list');
  const detailTitleEl = document.getElementById('detail-title');
  const detailDescEl = document.getElementById('detail-desc');
  const detailConceptsEl = document.getElementById('detail-concepts');
  const detailStepsEl = document.getElementById('detail-steps');
  const detailProgressEl = document.getElementById('detail-progress');
  const detailFeedbackEl = document.getElementById('detail-feedback');
  const completeBtn = document.getElementById('complete-project-btn');

  function isProjectUnlocked(project) {
    return project.concepts.every(function (c) {
      return unlockedSet.has(c);
    });
  }

  function getFilteredProjects() {
    // Prioritize user's chosen track first, while keeping unlocked items visible
    return PROJECTS.filter(function (p) {
      const matchesDiff = activeDifficulty === 'all' || p.difficulty === activeDifficulty;
      const matchesUnlock = !onlyUnlocked || isProjectUnlocked(p);
      return matchesDiff && matchesUnlock;
    }).sort(function (a, b) {
      if (a.track === onboarding.direction && b.track !== onboarding.direction) return -1;
      if (b.track === onboarding.direction && a.track !== onboarding.direction) return 1;
      return 0;
    });
  }

  function renderDetail(project) {
    if (!project) return;
    selectedProjectId = project.id;

    detailTitleEl.textContent = project.title;
    detailDescEl.textContent = project.desc;
    if (detailFeedbackEl) detailFeedbackEl.hidden = true;

    detailConceptsEl.innerHTML = '';
    const chipsWrap = document.createElement('div');
    chipsWrap.className = 'concept-chips';
    project.concepts.forEach(function (c) {
      const span = document.createElement('span');
      span.className = 'concept-chip' + (unlockedSet.has(c) ? '' : ' is-missing');
      span.textContent = TOPIC_NAMES[c] || c;
      chipsWrap.appendChild(span);
    });
    detailConceptsEl.appendChild(chipsWrap);

    if (!completedStepsByProject[project.id]) {
      completedStepsByProject[project.id] = new Set();
    }
    const doneSet = completedStepsByProject[project.id];

    detailStepsEl.innerHTML = '';
    project.steps.forEach(function (stepText, idx) {
      const label = document.createElement('label');
      label.className = 'step-check-item';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = doneSet.has(idx);
      cb.addEventListener('change', function () {
        if (cb.checked) doneSet.add(idx);
        else doneSet.delete(idx);
        updateStepProgress(project);
      });
      const text = document.createElement('span');
      text.textContent = stepText;
      label.appendChild(cb);
      label.appendChild(text);
      detailStepsEl.appendChild(label);
    });

    updateStepProgress(project);
  }

  function updateStepProgress(project) {
    const doneCount = (completedStepsByProject[project.id] || new Set()).size;
    detailProgressEl.textContent = doneCount + ' / ' + project.steps.length + ' steps done';
  }

  function renderList() {
    const filtered = getFilteredProjects();
    projectsListEl.innerHTML = '';

    if (filtered.length === 0) {
      projectsListEl.innerHTML =
        '<div class="empty-state">No projects match this filter yet. Try unchecking "Only 100% unlocked" or adding more Python topics.</div>';
      return;
    }

    if (!selectedProjectId || !filtered.some(function (p) { return p.id === selectedProjectId; })) {
      selectedProjectId = filtered[0].id;
    }

    filtered.forEach(function (project) {
      const unlocked = isProjectUnlocked(project);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'project-card' + (project.id === selectedProjectId ? ' is-selected' : '');

      const chipsHtml = project.concepts
        .map(function (c) {
          return (
            '<span class="concept-chip' +
            (unlockedSet.has(c) ? '' : ' is-missing') +
            '">' +
            (TOPIC_NAMES[c] || c) +
            '</span>'
          );
        })
        .join('');

      btn.innerHTML =
        '<div class="project-card-top">' +
        '  <div class="project-meta">' +
        '    <span class="pill-diff">' + project.difficulty + '</span>' +
        '    <span class="pill-time">' + project.time + '</span>' +
        '  </div>' +
        '  <span class="pill-status">' + (unlocked ? '✓ Unlocked' : 'Needs more topics') + '</span>' +
        '</div>' +
        '<h3>' + project.title + '</h3>' +
        '<p>' + project.desc + '</p>' +
        '<div class="concept-chips">' + chipsHtml + '</div>';

      btn.addEventListener('click', function () {
        selectedProjectId = project.id;
        renderList();
        renderDetail(project);
      });

      projectsListEl.appendChild(btn);
    });

    const activeProj = filtered.find(function (p) { return p.id === selectedProjectId; }) || filtered[0];
    renderDetail(activeProj);
  }

  document.querySelectorAll('.filter-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeDifficulty = btn.getAttribute('data-difficulty') || 'all';
      document.querySelectorAll('.filter-btn').forEach(function (other) {
        const isCurrent = other === btn;
        other.classList.toggle('is-active', isCurrent);
        other.setAttribute('aria-selected', String(isCurrent));
      });
      renderList();
    });
  });

  const unlockedToggle = document.getElementById('only-unlocked-toggle');
  if (unlockedToggle) {
    unlockedToggle.addEventListener('change', function () {
      onlyUnlocked = unlockedToggle.checked;
      renderList();
    });
  }

  if (completeBtn) {
    completeBtn.addEventListener('click', function () {
      if (!detailFeedbackEl) return;
      detailFeedbackEl.hidden = false;
      detailFeedbackEl.textContent = 'Project marked complete! +120 XP added to your portfolio progress.';
    });
  }

  renderList();
})();
