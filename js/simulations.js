/**
 * Experience Lab — Simulations Workspace Script
 * Presents realistic workplace tickets, logs, and interactive patch verification.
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

  const TICKETS = [
    {
      id: 'TICKET-104',
      track: 'backend',
      priority: 'High Priority',
      role: 'Junior Backend Dev',
      title: 'Fix Broken User-Input Parser Before Deployment',
      brief: 'Signups are failing when users submit usernames with leading spaces or uppercase letters. Clean the input before saving.',
      log: '[ERROR] SignupService: Username "  Alex_99 " rejected by strict_match()\n[TRACE] Expected lowercase trimmed string, got untrimmed input.',
      constraints: [
        'Strip whitespace from both ends of raw_username.',
        'Convert the username to lowercase.',
        'Ensure an empty string returns "invalid_username".',
      ],
      starterCode: `raw_username = "  Alex_99 "
# Patch the parser below:
clean_username = raw_username
print(clean_username)`,
      checkHint: 'Use .strip() and .lower() and guard empty strings.',
    },
    {
      id: 'TICKET-112',
      track: 'ml',
      priority: 'Medium Priority',
      role: 'Junior ML Engineer',
      title: 'Debug Failing Sentiment Data Pipeline',
      brief: 'A batch inference job crashed on a missing review value (None). Guard the string preprocessing step so the batch finishes.',
      log: '[CRASH] PipelineWorker: AttributeError: \'NoneType\' object has no attribute \'strip\'\n[BATCH] Failed at record #412 of 1,000',
      constraints: [
        'Handle non-string / None values safely with try/except AttributeError.',
        'Return "[missing]" as fallback when text cannot be stripped.',
      ],
      starterCode: `raw_review = None
try:
    cleaned = raw_review.strip().lower()
except AttributeError:
    cleaned = ""
print("Result:", cleaned)`,
      checkHint: 'Return "[missing]" inside the except block.',
    },
    {
      id: 'TICKET-119',
      track: 'automation',
      priority: 'High Priority',
      role: 'Automation Engineer',
      title: 'Prevent Nightly Backup Script Crash on Missing Key',
      brief: 'The nightly Slack alert script failed because "webhook_url" was omitted from the staging config dictionary.',
      log: '[ALERT] CronJob #22 exited with code 1\nKeyError: \'webhook_url\' at notify.py:14',
      constraints: [
        'Catch KeyError when reading config["webhook_url"].',
        'Fallback to "https://hooks.local/staging".',
      ],
      starterCode: `config = {"env": "staging"}
# Add try/except KeyError handling:
url = config["webhook_url"]
print("Posting to:", url)`,
      checkHint: 'Wrap config["webhook_url"] in try/except KeyError.',
    },
    {
      id: 'TICKET-125',
      track: 'game-app',
      priority: 'Medium Priority',
      role: 'Gameplay Scripter',
      title: 'Fix Negative Player Health Overflow Bug',
      brief: 'Players taking heavy damage drop to negative HP (-15), breaking the HUD bar. Clamp HP to 0.',
      log: '[QA-BUG] Player.hp = -15 after BossHit(45)\nExpected hp >= 0.',
      constraints: [
        'Subtract damage from current_hp.',
        'If current_hp falls below 0, set it to 0.',
      ],
      starterCode: `current_hp = 30
damage = 45
current_hp = current_hp - damage
print("HP:", current_hp)`,
      checkHint: 'Add a conditional check so current_hp never drops below 0.',
    },
  ];

  // Sort active track ticket first
  TICKETS.sort(function (a, b) {
    if (a.track === onboarding.direction && b.track !== onboarding.direction) return -1;
    if (b.track === onboarding.direction && a.track !== onboarding.direction) return 1;
    return 0;
  });

  let activeTicket = TICKETS[0];

  const queueEl = document.getElementById('ticket-queue');
  const ticketIdEl = document.getElementById('ticket-id');
  const ticketPriorityEl = document.getElementById('ticket-priority');
  const ticketRoleEl = document.getElementById('ticket-role');
  const ticketTitleEl = document.getElementById('ticket-title');
  const ticketBriefEl = document.getElementById('ticket-brief');
  const ticketLogEl = document.getElementById('ticket-log');
  const constraintsListEl = document.getElementById('ticket-constraints-list');
  const editorEl = document.getElementById('sim-code-editor');
  const resultEl = document.getElementById('ticket-result');
  const resetBtn = document.getElementById('reset-patch-btn');
  const submitBtn = document.getElementById('submit-patch-btn');

  function loadTicket(ticket) {
    activeTicket = ticket;
    ticketIdEl.textContent = ticket.id;
    ticketPriorityEl.textContent = ticket.priority;
    ticketRoleEl.textContent = ticket.role;
    ticketTitleEl.textContent = ticket.title;
    ticketBriefEl.textContent = ticket.brief;
    ticketLogEl.textContent = ticket.log;
    editorEl.value = ticket.starterCode;
    resultEl.hidden = true;

    constraintsListEl.innerHTML = '';
    ticket.constraints.forEach(function (c) {
      const li = document.createElement('li');
      li.textContent = c;
      constraintsListEl.appendChild(li);
    });

    renderQueue();
  }

  function renderQueue() {
    queueEl.innerHTML = '';
    TICKETS.forEach(function (t) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ticket-card' + (t.id === activeTicket.id ? ' is-selected' : '');
      btn.innerHTML =
        '<div class="ticket-card-top">' +
        '  <span class="ticket-code">' + t.id + '</span>' +
        '  <span class="ticket-role-pill">' + t.role + '</span>' +
        '</div>' +
        '<h3>' + t.title + '</h3>' +
        '<p>' + t.brief + '</p>';
      btn.addEventListener('click', function () {
        loadTicket(t);
      });
      queueEl.appendChild(btn);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      editorEl.value = activeTicket.starterCode;
      resultEl.hidden = true;
    });
  }

  if (submitBtn) {
    submitBtn.addEventListener('click', function () {
      const code = editorEl.value.trim();
      resultEl.hidden = false;
      if (code === activeTicket.starterCode.trim()) {
        resultEl.textContent = 'Checks not passed yet — hint: ' + activeTicket.checkHint;
      } else {
        resultEl.textContent = '✓ All ticket checks passed! ' + activeTicket.id + ' resolved (+80 XP).';
      }
    });
  }

  loadTicket(activeTicket);
})();
