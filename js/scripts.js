/**
 * Experience Lab — Landing Page Scripts
 * Handles:
 *  1. Light / Dark theme toggle (Light mode default)
 *  2. Left-opening mobile sidebar (hamburger stays on right)
 *  3. Multi-skill Interactive Mini-Demo (Skill × Topics × Track)
 *  4. Mascot click interaction & footer year
 */

(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'experiencelab-theme';

  // -------------------------------------------------------------------------
  // 1. Theme Toggle (Light mode default)
  // -------------------------------------------------------------------------
  const themeToggleBtn = document.getElementById('theme-toggle');
  const rootEl = document.documentElement;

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
      } catch (err) {
        // Ignore storage errors in restricted environments
      }
    });
  }

  // -------------------------------------------------------------------------
  // 2. Left-Opening Mobile Sidebar
  // -------------------------------------------------------------------------
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileSidebar = document.getElementById('mobile-sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarCloseBtn = document.getElementById('sidebar-close-btn');

  function setSidebarOpen(isOpen) {
    if (!mobileMenuBtn || !mobileSidebar || !sidebarBackdrop) return;

    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileMenuBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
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
        if (!mobileSidebar.classList.contains('is-open')) {
          sidebarBackdrop.hidden = true;
        }
      }, 280);
    }
  }

  if (mobileMenuBtn && mobileSidebar && sidebarBackdrop) {
    mobileMenuBtn.addEventListener('click', function () {
      const currentlyOpen = mobileSidebar.classList.contains('is-open');
      setSidebarOpen(!currentlyOpen);
    });

    if (sidebarCloseBtn) {
      sidebarCloseBtn.addEventListener('click', function () {
        setSidebarOpen(false);
      });
    }

    sidebarBackdrop.addEventListener('click', function () {
      setSidebarOpen(false);
    });

    mobileSidebar.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setSidebarOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && mobileSidebar.classList.contains('is-open')) {
        setSidebarOpen(false);
      }
    });
  }

  // -------------------------------------------------------------------------
  // 3. Multi-Skill Interactive Mini-Demo Generator
  // -------------------------------------------------------------------------
  const SKILL_LABELS = {
    python: 'Python',
    javascript: 'JavaScript',
    sql: 'SQL',
  };

  const TOPIC_LABELS_BY_SKILL = {
    python: {
      variables: 'Variables',
      strings: 'Strings',
      loops: 'Loops',
      exceptions: 'Exception Handling',
    },
    javascript: {
      variables: 'Variables (let/const)',
      strings: 'Strings',
      loops: 'Loops',
      exceptions: 'try / catch',
    },
    sql: {
      variables: 'SELECT & Filters',
      strings: 'Text Functions',
      loops: 'GROUP BY / Aggregations',
      exceptions: 'NULL Handling',
    },
  };

  const TRACK_LABELS = {
    backend: 'Backend Track',
    ml: 'Machine Learning Track',
    automation: 'Automation Track',
  };

  const DEMO_SCENARIOS = {
    python: {
      backend: {
        loops_exceptions: {
          mode: 'Project',
          title: 'Batch-Parse Server Access Logs Safely',
          desc: 'Iterate through incoming request log lines, extract endpoint paths, and catch malformed entries so a single bad line never halts your backend worker.',
          code: `logs = ["GET /api/users 200", "CORRUPT_LINE", "POST /api/login 401"]

for line in logs:
    try:
        method, path, status = line.split(" ")
        print(f"Endpoint: {path.lower()} -> {int(status)}")
    except ValueError:
        print("Skipped malformed log entry")`,
        },
        strings_exceptions: {
          mode: 'Simulation',
          title: 'Sanitize & Validate Incoming API Username Payloads',
          desc: 'A client signup endpoint is receiving messy whitespace and unexpected non-string types. Clean the input string and return a safe validation message without crashing.',
          code: `def clean_username(raw_input):
    try:
        username = raw_input.strip().lower()
        if not username:
            raise ValueError("Username cannot be empty")
        return username
    except AttributeError:
        return "Invalid input: expected text"`,
        },
        loops_only: {
          mode: 'Task',
          title: 'Count Failed API Requests Across a Response Batch',
          desc: 'Loop over a list of HTTP status codes returned by a microservice and calculate how many requests resulted in errors.',
          code: `statuses = [200, 201, 404, 500, 200, 429]
error_count = 0

for code in statuses:
    if code >= 400:
        error_count += 1

print("Total failed requests:", error_count)`,
        },
        strings_only: {
          mode: 'Task',
          title: 'Normalize Incoming Route Paths & Query Keys',
          desc: 'Format inconsistent URL route strings from client requests by stripping extra whitespace and slashes.',
          code: `raw_route = "  /API/v1/Users/Profile/ "
clean_route = raw_route.strip().lower().rstrip("/")
endpoint_name = clean_route.split("/")[-1]

print("Normalized:", clean_route)`,
        },
        exceptions_only: {
          mode: 'Quiz + Fix',
          title: 'Guard Port Configuration Parsing Against Bad Env Values',
          desc: 'A staging server crashes at startup when PORT is non-numeric. Wrap the conversion in a try/except block with a safe fallback.',
          code: `raw_port = "not_a_number"

try:
    port = int(raw_port)
except ValueError:
    port = 8000

print("Server listening on port:", port)`,
        },
        variables_only: {
          mode: 'Task',
          title: 'Configure Service Rate-Limit Thresholds',
          desc: 'Store API request quota variables, compute remaining requests for a user session, and flag whether the limit is close.',
          code: `max_requests = 100
requests_used = 84
remaining_requests = max_requests - requests_used
is_near_limit = remaining_requests <= 20

print("Remaining:", remaining_requests, "| Near limit:", is_near_limit)`,
        },
      },
      ml: {
        loops_exceptions: {
          mode: 'Project',
          title: 'Clean Corrupted Feature Rows Before Model Training',
          desc: 'Loop through raw sensor readings, normalize text values, and safely skip corrupted non-numeric entries before training.',
          code: `raw_samples = [" 0.82 ", "N/A", "0.45", "error", "0.91"]
clean_features = []

for item in raw_samples:
    try:
        clean_features.append(float(item.strip()))
    except ValueError:
        continue

print("Valid features:", clean_features)`,
        },
        strings_exceptions: {
          mode: 'Simulation',
          title: 'Preprocess & Validate Text Labels for Sentiment Inference',
          desc: 'Your inference pipeline receives user reviews with inconsistent casing and missing values. Standardize text safely without breaking batch runs.',
          code: `def prepare_review(text):
    try:
        return text.strip().lower()
    except AttributeError:
        return "[missing_review]"

print(prepare_review("  Great Model Accuracy! "))`,
        },
        loops_only: {
          mode: 'Task',
          title: 'Count High-Confidence Model Predictions',
          desc: 'Iterate through prediction confidence scores and count how many meet your 0.80 deployment threshold.',
          code: `confidences = [0.92, 0.74, 0.88, 0.65, 0.95]
high_conf = 0

for score in confidences:
    if score >= 0.80:
        high_conf += 1

print("High confidence predictions:", high_conf)`,
        },
        strings_only: {
          mode: 'Task',
          title: 'Tokenize & Standardize Raw Dataset Prompts',
          desc: 'Clean whitespace, lowercase text, and split a raw training sentence into clean word tokens.',
          code: `prompt = "  Predict Customer Churn Rate  "
tokens = prompt.strip().lower().split(" ")

print("Tokens:", tokens)`,
        },
        exceptions_only: {
          mode: 'Quiz + Fix',
          title: 'Handle Division-by-Zero in Precision Metrics',
          desc: 'When a model predicts zero positive cases, precision raises ZeroDivisionError. Catch the edge case cleanly.',
          code: `true_positives = 0
predicted_positives = 0

try:
    precision = true_positives / predicted_positives
except ZeroDivisionError:
    precision = 0.0

print("Precision:", precision)`,
        },
        variables_only: {
          mode: 'Task',
          title: 'Track Training Epoch Loss Improvement',
          desc: 'Define learning rate and validation loss variables to measure improvement after a training step.',
          code: `prev_val_loss = 0.482
curr_val_loss = 0.395
improvement = prev_val_loss - curr_val_loss

print("Loss improved by:", round(improvement, 3))`,
        },
      },
      automation: {
        loops_exceptions: {
          mode: 'Project',
          title: 'Automated Invoice Filename Standardizer',
          desc: 'Scan a batch of messy client filenames, format them into clean snake_case names, and handle missing extensions gracefully.',
          code: `files = ["Invoice April.PDF", "broken_file", "Receipt_May .pdf"]

for name in files:
    try:
        base, ext = name.strip().lower().split(".")
        print(base.replace(" ", "_") + "." + ext)
    except ValueError:
        print("Skipped file without extension:", name)`,
        },
        strings_exceptions: {
          mode: 'Simulation',
          title: 'Parse & Verify Automated Email Subject Triggers',
          desc: 'Extract ticket IDs from incoming email subjects and safely ignore messages that do not match the expected format.',
          code: `subject = "URGENT: Ticket #4821 - Server Backup"

try:
    ticket_id = int(subject.split("#")[1].split(" ")[0])
    print("Queued ticket:", ticket_id)
except (IndexError, ValueError):
    print("No valid ticket ID found")`,
        },
        loops_only: {
          mode: 'Task',
          title: 'Filter Daily Reports Ready for Archiving',
          desc: 'Loop through generated report filenames and collect only the CSV exports scheduled for cloud backup.',
          code: `exports = ["sales_q1.csv", "notes.txt", "users_daily.csv"]
csv_queue = []

for filename in exports:
    if filename.endswith(".csv"):
        csv_queue.append(filename)

print("Ready to upload:", csv_queue)`,
        },
        strings_only: {
          mode: 'Task',
          title: 'Format Team Alert Messages Automatically',
          desc: 'Clean up raw service names and build a consistent status message for your morning notification bot.',
          code: `service = "  billing_sync_worker "
clean_name = service.strip().replace("_", " ").title()
print(f"[OK] {clean_name} completed scheduled run.")`,
        },
        exceptions_only: {
          mode: 'Quiz + Fix',
          title: 'Prevent Cron Job Crash on Missing Config Key',
          desc: 'Catch a missing dictionary key so your scheduled script falls back to a safe default URL.',
          code: `config = {"retry_limit": 3}

try:
    webhook_url = config["webhook_url"]
except KeyError:
    webhook_url = "https://hooks.local/default"

print("Using webhook:", webhook_url)`,
        },
        variables_only: {
          mode: 'Task',
          title: 'Calculate Scheduled Backup Retention Storage',
          desc: 'Use variables to compute total storage needed for daily automated snapshots across a 14-day window.',
          code: `daily_backup_gb = 4.5
retention_days = 14
total_storage_gb = daily_backup_gb * retention_days

print("Required storage (GB):", total_storage_gb)`,
        },
      },
    },
    javascript: {
      loops_exceptions: {
        mode: 'Project',
        title: 'Parse & Validate Incoming JSON Webhook Events',
        desc: 'Loop through queued webhook strings, parse each payload safely, and skip corrupted entries without halting the worker.',
        code: `const payloads = ['{"event":"signup"}', 'BAD_JSON', '{"event":"paid"}'];

for (const raw of payloads) {
  try {
    const data = JSON.parse(raw);
    console.log("Processed:", data.event.toUpperCase());
  } catch (err) {
    console.log("Skipped invalid payload");
  }
}`,
      },
      strings_exceptions: {
        mode: 'Simulation',
        title: 'Normalize & Validate User Handle Input',
        desc: 'Clean whitespace and casing from an incoming handle string and throw a clear validation error when empty.',
        code: `function cleanHandle(raw) {
  try {
    const handle = raw.trim().toLowerCase();
    if (!handle) throw new Error("Handle is required");
    return "@" + handle;
  } catch (err) {
    return "Invalid handle input";
  }
}`,
      },
      loops_only: {
        mode: 'Task',
        title: 'Filter Active API Endpoints from Health Checks',
        desc: 'Iterate through service health statuses and count how many endpoints responded with 200 OK.',
        code: `const checks = [200, 503, 200, 200, 404];
let healthy = 0;

for (const status of checks) {
  if (status === 200) healthy += 1;
}
console.log("Healthy services:", healthy);`,
      },
      strings_only: {
        mode: 'Task',
        title: 'Format Slug URLs for New Content Items',
        desc: 'Convert raw article or product titles into clean lowercase URL slugs.',
        code: `const rawTitle = "  Intro to Experience Lab  ";
const slug = rawTitle.trim().toLowerCase().replaceAll(" ", "-");
console.log("Slug:", slug);`,
      },
      exceptions_only: {
        mode: 'Quiz + Fix',
        title: 'Safely Parse Stored User Preferences',
        desc: 'Wrap localStorage JSON parsing in try/catch so malformed browser data falls back to defaults.',
        code: `const rawPrefs = "{broken";
let theme = "light";

try {
  theme = JSON.parse(rawPrefs).theme;
} catch (err) {
  theme = "light";
}`,
      },
      variables_only: {
        mode: 'Task',
        title: 'Track Session Timeout Remaining Time',
        desc: 'Calculate remaining session minutes from configured limits and elapsed time.',
        code: `const maxMinutes = 60;
const elapsedMinutes = 42;
const remaining = maxMinutes - elapsedMinutes;
console.log("Minutes left:", remaining);`,
      },
    },
    sql: {
      loops_exceptions: {
        mode: 'Project',
        title: 'Summarize Clean Customer Revenue by Region',
        desc: 'Normalize region text, handle NULL discounts safely with COALESCE, and aggregate total revenue per region.',
        code: `SELECT
  LOWER(TRIM(region)) AS clean_region,
  COUNT(*) AS total_orders,
  SUM(amount - COALESCE(discount, 0)) AS net_revenue
FROM orders
GROUP BY LOWER(TRIM(region));`,
      },
      strings_exceptions: {
        mode: 'Simulation',
        title: 'Standardize Customer Email Records With NULL Safety',
        desc: 'Clean whitespace and casing on user emails while providing a safe fallback when an email is missing.',
        code: `SELECT
  user_id,
  COALESCE(LOWER(TRIM(email)), 'missing@placeholder.local') AS clean_email
FROM users
WHERE account_status = 'active';`,
      },
      loops_only: {
        mode: 'Task',
        title: 'Group Daily Support Tickets by Priority',
        desc: 'Aggregate open support tickets across priority levels to spot bottlenecks.',
        code: `SELECT priority, COUNT(*) AS ticket_count
FROM support_tickets
WHERE status = 'open'
GROUP BY priority;`,
      },
      strings_only: {
        mode: 'Task',
        title: 'Normalize Product SKU Codes for Reporting',
        desc: 'Trim trailing spaces and uppercase SKU codes so exports match warehouse records.',
        code: `SELECT id, UPPER(TRIM(sku_code)) AS normalized_sku
FROM inventory_items;`,
      },
      exceptions_only: {
        mode: 'Quiz + Fix',
        title: 'Prevent NULL Math Bugs in Order Totals',
        desc: 'Use COALESCE so optional tax or tip columns never turn an entire order total into NULL.',
        code: `SELECT
  order_id,
  subtotal + COALESCE(shipping_fee, 0) AS total_due
FROM invoices;`,
      },
      variables_only: {
        mode: 'Task',
        title: 'Query Recent High-Value Signups',
        desc: 'Filter active workspace accounts created above a target seat threshold.',
        code: `SELECT organization_name, seat_count
FROM workspaces
WHERE is_active = TRUE AND seat_count >= 10;`,
      },
    },
  };

  const skillButtons = document.querySelectorAll('.skill-btn');
  const topicButtons = document.querySelectorAll('.topic-btn');
  const trackButtons = document.querySelectorAll('.track-btn');

  const demoModeEl = document.getElementById('demo-mode');
  const demoTrackLabelEl = document.getElementById('demo-track-label');
  const demoLevelEl = document.getElementById('demo-level');
  const demoTitleEl = document.getElementById('demo-title');
  const demoDescEl = document.getElementById('demo-desc');
  const demoCodeEl = document.getElementById('demo-code');

  const state = {
    skill: 'python',
    topics: new Set(['variables', 'strings', 'exceptions']),
    track: 'backend',
  };

  function pickScenarioKey(topicsSet) {
    const hasLoops = topicsSet.has('loops');
    const hasStrings = topicsSet.has('strings');
    const hasExceptions = topicsSet.has('exceptions');

    if (hasLoops && hasExceptions) return 'loops_exceptions';
    if (hasStrings && hasExceptions) return 'strings_exceptions';
    if (hasLoops) return 'loops_only';
    if (hasStrings) return 'strings_only';
    if (hasExceptions) return 'exceptions_only';
    return 'variables_only';
  }

  function updateTopicLabelsForSkill(skill) {
    const labelMap = TOPIC_LABELS_BY_SKILL[skill] || TOPIC_LABELS_BY_SKILL.python;
    topicButtons.forEach(function (btn) {
      const key = btn.getAttribute('data-topic');
      if (!key || !labelMap[key]) return;
      const checkSpan = btn.querySelector('.check-mark');
      btn.textContent = '';
      if (checkSpan) btn.appendChild(checkSpan);
      btn.appendChild(document.createTextNode(' ' + labelMap[key]));
    });
  }

  function renderDemo() {
    if (!demoTitleEl || !demoCodeEl) return;

    const skillScenarios = DEMO_SCENARIOS[state.skill] || DEMO_SCENARIOS.python;
    // Python has track-specific variants; JS/SQL share track-agnostic variants cleanly
    const trackScenarios =
      state.skill === 'python' ? skillScenarios[state.track] || skillScenarios.backend : skillScenarios;

    const scenarioKey = pickScenarioKey(state.topics);
    const scenario = trackScenarios[scenarioKey];
    const topicLabels = TOPIC_LABELS_BY_SKILL[state.skill] || TOPIC_LABELS_BY_SKILL.python;

    const selectedNames = Array.from(state.topics).map(function (key) {
      return topicLabels[key];
    });

    demoModeEl.textContent = scenario.mode;
    demoTrackLabelEl.textContent = SKILL_LABELS[state.skill] + ' · ' + TRACK_LABELS[state.track];
    demoLevelEl.textContent = 'Uses: ' + selectedNames.join(', ');
    demoTitleEl.textContent = scenario.title;
    demoDescEl.textContent = scenario.desc;
    demoCodeEl.textContent = scenario.code;
  }

  skillButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const skill = btn.getAttribute('data-skill');
      if (!skill || skill === state.skill) return;

      state.skill = skill;
      skillButtons.forEach(function (other) {
        const isCurrent = other === btn;
        other.classList.toggle('is-selected', isCurrent);
        other.setAttribute('aria-selected', String(isCurrent));
      });

      updateTopicLabelsForSkill(skill);
      renderDemo();
    });
  });

  topicButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const topic = btn.getAttribute('data-topic');
      if (!topic) return;

      if (state.topics.has(topic) && state.topics.size === 1) {
        return;
      }

      if (state.topics.has(topic)) {
        state.topics.delete(topic);
        btn.classList.remove('is-selected');
        btn.setAttribute('aria-pressed', 'false');
      } else {
        state.topics.add(topic);
        btn.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');
      }

      renderDemo();
    });
  });

  trackButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const track = btn.getAttribute('data-track');
      if (!track || track === state.track) return;

      state.track = track;
      trackButtons.forEach(function (other) {
        const isCurrent = other === btn;
        other.classList.toggle('is-selected', isCurrent);
        other.setAttribute('aria-selected', String(isCurrent));
      });

      renderDemo();
    });
  });

  updateTopicLabelsForSkill(state.skill);
  renderDemo();

  // -------------------------------------------------------------------------
  // 4. Mascot Click Interaction & Footer Year
  // -------------------------------------------------------------------------
  const mascotStage = document.getElementById('mascot-stage');
  if (mascotStage) {
    mascotStage.addEventListener('click', function () {
      mascotStage.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.06) translateY(-6px)' },
          { transform: 'scale(1)' },
        ],
        { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    });
  }

  const footerYear = document.getElementById('footer-year');
  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }
})();
