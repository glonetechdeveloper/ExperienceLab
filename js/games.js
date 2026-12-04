/**
 * Experience Lab — Coding Games Script
 * Implements:
 *  1. Timed Bug-Squash Sprint
 *  2. Code-Block Ordering Puzzle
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

  let onboarding = { direction: 'backend' };
  try {
    const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.direction && DIRECTION_NAMES[parsed.direction]) onboarding.direction = parsed.direction;
    }
  } catch (e) {}

  const trackBadge = document.getElementById('track-badge');
  if (trackBadge) trackBadge.textContent = DIRECTION_NAMES[onboarding.direction];

  // -------------------------------------------------------------------------
  // Game 1: Timed Bug-Squash Sprint
  // -------------------------------------------------------------------------
  const BUG_ROUNDS = [
    {
      lines: [
        'username = "  Alex  ".strip()',
        'if username = "":',
        '    print("Empty username")',
      ],
      bugIndex: 1,
      hint: 'Line 2 uses "=" instead of "==" inside an if condition.',
    },
    {
      lines: [
        'raw_port = "8080"',
        'port = int(raw_port)',
        'print("Listening on: " + port)',
      ],
      bugIndex: 2,
      hint: 'Line 3 concatenates a string and an integer without str(port).',
    },
    {
      lines: [
        'try:',
        '    score = int("abc")',
        'except KeyError:',
        '    score = 0',
      ],
      bugIndex: 2,
      hint: 'Line 3 catches KeyError instead of ValueError.',
    },
  ];

  let bugRoundIdx = 0;
  let bugScore = 0;
  let timeLeft = 30;
  let timerId = null;
  let sprintActive = false;

  const bugTimerEl = document.getElementById('bug-timer');
  const bugScoreEl = document.getElementById('bug-score');
  const bugLinesEl = document.getElementById('bug-lines');
  const bugFeedbackEl = document.getElementById('bug-feedback');
  const startBugBtn = document.getElementById('start-bug-btn');

  function renderBugRound() {
    const round = BUG_ROUNDS[bugRoundIdx % BUG_ROUNDS.length];
    bugLinesEl.innerHTML = '';

    round.lines.forEach(function (lineText, idx) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bug-line-btn';
      btn.textContent = (idx + 1) + ' | ' + lineText;
      btn.disabled = !sprintActive;

      btn.addEventListener('click', function () {
        if (!sprintActive) return;
        const isCorrect = idx === round.bugIndex;
        bugFeedbackEl.hidden = false;

        if (isCorrect) {
          btn.classList.add('is-correct');
          bugScore += 10;
          bugScoreEl.textContent = 'Score: ' + bugScore;
          bugFeedbackEl.textContent = '✓ Bug squashed! +10 pts — ' + round.hint;
          setTimeout(function () {
            if (sprintActive) {
              bugRoundIdx += 1;
              bugFeedbackEl.hidden = true;
              renderBugRound();
            }
          }, 900);
        } else {
          btn.classList.add('is-wrong');
          bugFeedbackEl.textContent = 'Not that line — look closely at operators and types.';
        }
      });

      bugLinesEl.appendChild(btn);
    });
  }

  if (startBugBtn) {
    startBugBtn.addEventListener('click', function () {
      clearInterval(timerId);
      sprintActive = true;
      timeLeft = 30;
      bugScore = 0;
      bugRoundIdx = 0;
      bugTimerEl.textContent = timeLeft + 's';
      bugScoreEl.textContent = 'Score: 0';
      bugFeedbackEl.hidden = true;
      startBugBtn.textContent = 'Restart Sprint';
      renderBugRound();

      timerId = setInterval(function () {
        timeLeft -= 1;
        bugTimerEl.textContent = timeLeft + 's';
        if (timeLeft <= 0) {
          clearInterval(timerId);
          sprintActive = false;
          bugFeedbackEl.hidden = false;
          bugFeedbackEl.textContent = 'Time up! Final Bug-Squash Score: ' + bugScore + ' pts.';
          renderBugRound();
        }
      }, 1000);
    });
  }

  renderBugRound();

  // -------------------------------------------------------------------------
  // Game 2: Code-Block Ordering Puzzle
  // -------------------------------------------------------------------------
  const CORRECT_ORDER = [
    'raw_input = "  DEV_USER  "',
    'clean_user = raw_input.strip().lower()',
    'if not clean_user:',
    '    clean_user = "guest"',
    'print("Welcome,", clean_user)',
  ];

  let currentOrder = [
    CORRECT_ORDER[2],
    CORRECT_ORDER[0],
    CORRECT_ORDER[4],
    CORRECT_ORDER[1],
    CORRECT_ORDER[3],
  ];

  const orderListEl = document.getElementById('order-list');
  const orderFeedbackEl = document.getElementById('order-feedback');
  const shuffleOrderBtn = document.getElementById('shuffle-order-btn');
  const checkOrderBtn = document.getElementById('check-order-btn');

  function renderOrderList() {
    orderListEl.innerHTML = '';
    currentOrder.forEach(function (line, idx) {
      const row = document.createElement('div');
      row.className = 'order-item';

      const codeSpan = document.createElement('span');
      codeSpan.className = 'order-code';
      codeSpan.textContent = line;

      const controls = document.createElement('div');
      controls.className = 'order-controls';

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'move-btn';
      upBtn.textContent = '↑';
      upBtn.setAttribute('aria-label', 'Move line up');
      upBtn.disabled = idx === 0;
      upBtn.addEventListener('click', function () {
        const tmp = currentOrder[idx - 1];
        currentOrder[idx - 1] = currentOrder[idx];
        currentOrder[idx] = tmp;
        orderFeedbackEl.hidden = true;
        renderOrderList();
      });

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'move-btn';
      downBtn.textContent = '↓';
      downBtn.setAttribute('aria-label', 'Move line down');
      downBtn.disabled = idx === currentOrder.length - 1;
      downBtn.addEventListener('click', function () {
        const tmp = currentOrder[idx + 1];
        currentOrder[idx + 1] = currentOrder[idx];
        currentOrder[idx] = tmp;
        orderFeedbackEl.hidden = true;
        renderOrderList();
      });

      controls.appendChild(upBtn);
      controls.appendChild(downBtn);
      row.appendChild(codeSpan);
      row.appendChild(controls);
      orderListEl.appendChild(row);
    });
  }

  if (shuffleOrderBtn) {
    shuffleOrderBtn.addEventListener('click', function () {
      currentOrder.sort(function () { return Math.random() - 0.5; });
      orderFeedbackEl.hidden = true;
      renderOrderList();
    });
  }

  if (checkOrderBtn) {
    checkOrderBtn.addEventListener('click', function () {
      const isSolved = currentOrder.every(function (line, i) {
        return line === CORRECT_ORDER[i];
      });
      orderFeedbackEl.hidden = false;
      orderFeedbackEl.textContent = isSolved
        ? '✓ Perfect order! Your Python logic executes cleanly (+50 XP).'
        : 'Not quite in order yet — check where raw_input is defined and cleaned.';
    });
  }

  renderOrderList();
})();
