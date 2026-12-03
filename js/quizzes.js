/**
 * Experience Lab — Quizzes Page Script
 * Interactive contextual quizzes framed around the user's track & Python boundary.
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

  const QUESTIONS = [
    {
      type: 'Code Output Prediction',
      question: 'An API endpoint normalizes a user handle. What does this code print?',
      code: `handle = "  Dev_Alex  "\nprint(handle.strip().lower())`,
      options: ['"  dev_alex  "', '"dev_alex"', '"DEV_ALEX"', 'Raises AttributeError'],
      correctIndex: 1,
      explanation: '.strip() removes leading and trailing spaces, and .lower() converts all characters to lowercase.',
    },
    {
      type: 'Exception Handling',
      question: 'What happens when this backend config parser receives "invalid_port"?',
      code: `raw_port = "invalid_port"\ntry:\n    port = int(raw_port)\nexcept ValueError:\n    port = 8000\nprint(port)`,
      options: ['Crashes with ValueError', 'Prints None', 'Prints 8000', 'Prints "invalid_port"'],
      correctIndex: 2,
      explanation: 'int("invalid_port") raises a ValueError, which is caught by except ValueError and falls back to 8000.',
    },
    {
      type: 'Spot the Bug',
      question: 'Why does this rate-limit check fail to trigger when remaining requests hit 0?',
      code: `remaining = 0\nif remaining = 0:\n    print("Rate limit reached")`,
      options: [
        'It uses "=" (assignment) instead of "==" (comparison)',
        '0 is not a valid integer in Python',
        'print() needs single quotes',
        'if statements cannot check zero',
      ],
      correctIndex: 0,
      explanation: 'In Python, "=" assigns a value whereas "==" compares two values for equality.',
    },
    {
      type: 'Data Types & Safety',
      question: 'Which value causes raw_input.strip() to raise an AttributeError?',
      code: `def clean_text(raw_input):\n    return raw_input.strip()`,
      options: ['"   "', '"hello"', 'None', '"123"'],
      correctIndex: 2,
      explanation: 'None has no .strip() method, so calling raw_input.strip() on None raises AttributeError.',
    },
  ];

  let currentIdx = 0;
  let score = 0;
  let answeredCount = 0;
  let answeredCurrent = false;

  const typeEl = document.getElementById('quiz-type');
  const progressEl = document.getElementById('quiz-progress');
  const scoreEl = document.getElementById('quiz-score');
  const questionEl = document.getElementById('quiz-question');
  const codeEl = document.getElementById('quiz-code');
  const optionsEl = document.getElementById('quiz-options');
  const explanationEl = document.getElementById('quiz-explanation');
  const nextBtn = document.getElementById('next-quiz-btn');
  const restartBtn = document.getElementById('restart-quiz-btn');

  function updateScore() {
    if (scoreEl) scoreEl.textContent = 'Score: ' + score + ' / ' + answeredCount;
  }

  function renderQuestion() {
    const q = QUESTIONS[currentIdx];
    answeredCurrent = false;

    typeEl.textContent = q.type;
    progressEl.textContent = 'Question ' + (currentIdx + 1) + ' of ' + QUESTIONS.length;
    questionEl.textContent = q.question;
    codeEl.textContent = q.code;
    explanationEl.hidden = true;
    nextBtn.disabled = true;
    nextBtn.textContent = currentIdx === QUESTIONS.length - 1 ? 'Finish Quiz →' : 'Next Question →';

    optionsEl.innerHTML = '';
    q.options.forEach(function (optText, idx) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option';
      btn.textContent = optText;

      btn.addEventListener('click', function () {
        if (answeredCurrent) return;
        answeredCurrent = true;
        answeredCount += 1;

        const isCorrect = idx === q.correctIndex;
        if (isCorrect) score += 1;

        const allOptionBtns = optionsEl.querySelectorAll('.quiz-option');
        allOptionBtns.forEach(function (b, bIdx) {
          b.disabled = true;
          if (bIdx === q.correctIndex) b.classList.add('is-correct');
          else if (bIdx === idx && !isCorrect) b.classList.add('is-wrong');
        });

        explanationEl.hidden = false;
        explanationEl.textContent = (isCorrect ? '✓ Correct! ' : 'Not quite. ') + q.explanation;
        nextBtn.disabled = false;
        updateScore();
      });

      optionsEl.appendChild(btn);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      if (currentIdx < QUESTIONS.length - 1) {
        currentIdx += 1;
        renderQuestion();
      } else {
        questionEl.textContent = 'Quiz Complete! You scored ' + score + ' out of ' + QUESTIONS.length + '.';
        codeEl.textContent = '# Great work reinforcing your Python fundamentals!';
        optionsEl.innerHTML = '';
        explanationEl.hidden = false;
        explanationEl.textContent = 'Click "Restart Quiz" to practice again or head back to the Experience Hub.';
        nextBtn.disabled = true;
      }
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener('click', function () {
      currentIdx = 0;
      score = 0;
      answeredCount = 0;
      updateScore();
      renderQuestion();
    });
  }

  updateScore();
  renderQuestion();
})();
