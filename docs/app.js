import { NAV_GROUPS, SEARCH_INDEX, PAGES } from './data/sections.js';
import * as lib from './lib/index.js';

const { v, SchemaConfigError } = lib;

const ALL_PAGE_IDS = NAV_GROUPS.flatMap((g) => g.items.map((item) => item.id));
const PAGE_META = Object.fromEntries(
  NAV_GROUPS.flatMap((g) => g.items.map((item) => [item.id, item]))
);

let currentPageId = 'intro';
let activePlaygroundPreset = 'config';
let searchSelectedIdx = 0;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Single-pass syntax highlighter for JS/TS/JSX/Bash code blocks.
 */
function highlightCode(code, lang = 'js') {
  const escaped = escapeHtml(code);
  if (lang === 'bash') {
    return escaped.replace(/^(\s*)(npm|npx|pnpm|yarn)\b/gm, '$1<span class="tok-fn">$2</span>');
  }

  const tokenRegex =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|export|from|const|let|var|function|return|async|await|try|catch|if|else|new|typeof|instanceof|type|true|false|null|undefined)\b|\b(?:ValidationError|SchemaConfigError|Date|RegExp|Promise|Record|Infer|InferInput|InferOutput)\b|\b\d+(?:\.\d+)?\b|\.[a-zA-Z_$][a-zA-Z0-9_$]*(?=\s*\())/g;

  return escaped.replace(tokenRegex, (match) => {
    if (match.startsWith('//') || match.startsWith('/*')) {
      return `<span class="tok-com">${match}</span>`;
    }
    if (match.startsWith('&quot;') || match.startsWith("'") || match.startsWith('`')) {
      return `<span class="tok-str">${match}</span>`;
    }
    if (match.startsWith('.')) {
      return `.<span class="tok-fn">${match.slice(1)}</span>`;
    }
    if (/^\d/.test(match)) {
      return `<span class="tok-num">${match}</span>`;
    }
    if (/^(ValidationError|SchemaConfigError|Date|RegExp|Promise|Record|Infer|InferInput|InferOutput)$/.test(match)) {
      return `<span class="tok-type">${match}</span>`;
    }
    return `<span class="tok-kw">${match}</span>`;
  });
}

function renderCodeBlock(code, lang = 'js', preset = null) {
  const id = `code-${Math.random().toString(36).slice(2, 9)}`;
  return `
    <div class="code-block">
      <div class="code-header">
        <span>${escapeHtml(lang)}</span>
        <div class="code-actions">
          ${preset ? `<button class="try-btn" type="button" data-try-preset="${escapeHtml(preset)}">Try it Live ▶</button>` : ''}
          <button class="copy-btn" type="button" data-copy-target="${id}">Copy</button>
        </div>
      </div>
      <pre><code id="${id}">${highlightCode(code, lang)}</code></pre>
    </div>
  `;
}

function renderInstallBox() {
  return `
    <div class="install-box">
      <div class="install-tabs">
        <div class="install-tab-list" role="tablist">
          <button type="button" class="install-tab active" data-install-cmd="npm install phani-validations">npm</button>
          <button type="button" class="install-tab" data-install-cmd="pnpm add phani-validations">pnpm</button>
          <button type="button" class="install-tab" data-install-cmd="yarn add phani-validations">yarn</button>
          <button type="button" class="install-tab" data-install-cmd="bun add phani-validations">bun</button>
        </div>
        <button class="copy-btn" type="button" data-copy-target="install-cmd-code">Copy</button>
      </div>
      <pre class="install-cmd"><code id="install-cmd-code">${highlightCode('npm install phani-validations', 'bash')}</code></pre>
    </div>
  `;
}

function renderHero(block) {
  return `
    <section class="hero">
      <a href="#config-driven" class="hero-pill" data-nav="config-driven">
        <span class="new-tag">NEW</span>
        <span>${escapeHtml(block.pill)} →</span>
      </a>
      <div class="hero-emblem" aria-hidden="true">
        <svg viewBox="0 0 120 120" fill="none">
          <defs>
            <linearGradient id="heroShield" x1="12" y1="8" x2="108" y2="112" gradientUnits="userSpaceOnUse">
              <stop stop-color="#93C5FD" />
              <stop offset="0.45" stop-color="#3B82F6" />
              <stop offset="1" stop-color="#1D4ED8" />
            </linearGradient>
          </defs>
          <path
            d="M60 8L106 32L93 88L60 112L27 88L14 32L60 8Z"
            fill="url(#heroShield)"
            stroke="#BFDBFE"
            stroke-width="3"
          />
          <path
            d="M36 42L60 82L84 42"
            stroke="#FFFFFF"
            stroke-width="10"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>
      <h1 class="hero-title">${escapeHtml(block.title)}</h1>
      <p class="hero-sub">${escapeHtml(block.subtitle)}</p>
      <div class="badge-row">
        <span class="shield-badge"><span class="shield-label">tests</span><span class="shield-val shield-green">64 passing</span></span>
        <span class="shield-badge"><span class="shield-label">dependencies</span><span class="shield-val shield-blue">0</span></span>
        <span class="shield-badge"><span class="shield-label">version</span><span class="shield-val shield-pink">v1.4.0</span></span>
        <span class="shield-badge"><span class="shield-label">license</span><span class="shield-val shield-purple">MIT</span></span>
      </div>
      <div class="hero-actions">
        <a href="#basic-usage" class="btn btn-primary" data-nav="basic-usage">Get Started →</a>
        <a href="#playground" class="btn" data-nav="playground">Open Live Playground</a>
        <a href="https://www.npmjs.com/package/phani-validations" target="_blank" rel="noreferrer" class="btn">View on npm ↗</a>
      </div>
    </section>
  `;
}

function renderBlock(block) {
  switch (block.type) {
    case 'hero':
      return renderHero(block);
    case 'h2':
      return `<h2 id="${escapeHtml(block.id)}">${escapeHtml(block.text)}</h2>`;
    case 'h3':
      return `<h3 id="${escapeHtml(block.id)}">${escapeHtml(block.text)}</h3>`;
    case 'p':
      return `<p>${block.html}</p>`;
    case 'ul':
      return `<ul>${block.items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
    case 'callout':
      return `<div class="callout ${block.warn ? 'callout-warn' : ''}">${block.html}</div>`;
    case 'features':
      return `
        <div class="feature-grid">
          ${block.items
            .map(
              (f) => `
              <div class="feature-card">
                <h4>${escapeHtml(f.title)}</h4>
                <p>${escapeHtml(f.desc)}</p>
              </div>`
            )
            .join('')}
        </div>
      `;
    case 'install':
      return renderInstallBox();
    case 'steps':
      return `
        <div class="steps-grid">
          ${block.items
            .map(
              (s) => `
              <div class="step-card">
                <span class="step-num">${escapeHtml(s.num)}</span>
                <h4>${escapeHtml(s.title)}</h4>
                <p>${escapeHtml(s.desc)}</p>
              </div>`
            )
            .join('')}
        </div>
      `;
    case 'code':
      return renderCodeBlock(block.code, block.lang || 'js', block.preset || null);
    case 'table':
      return `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>${block.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${block.rows
                .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`)
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    default:
      return '';
  }
}

const PLAYGROUND_PRESETS = {
  config: {
    label: 'Config-Driven (v.fromConfig)',
    schemaCode: `v.fromConfig({
  type: "object",
  properties: {
    amount: {
      type: "number",
      validation: {
        required: [true, "Amount is required"],
        minValue: 3,
        maxValue: 100,
        isDecimal: true,
        minDecimalValue: 2,
        maxDecimalValue: 5,
        isNegative: false,
      },
    },
    email: {
      type: "string",
      validation: {
        required: true,
        trim: true,
        email: [true, "Enter a valid email"],
      },
    },
  },
})`,
    inputJson: `{
  "amount": "10.20",
  "email": "  phani@gmail.com  "
}`,
  },
  chainable: {
    label: 'Chainable (v.object)',
    schemaCode: `v.object({
  username: v.string().trim().required().min(3).max(20).alphanumeric(),
  email: v.string().trim().required().email(),
  password: v.string()
    .required()
    .min(8)
    .uppercase()
    .lowercase()
    .number()
    .specialChar(),
  age: v.number().coerce().integer().min(18),
  skills: v.array(v.string().min(2)).nonempty().unique(),
})`,
    inputJson: `{
  "username": "Phani123",
  "email": "phani@gmail.com",
  "password": "Password@1",
  "age": "26",
  "skills": ["JS", "React"]
}`,
  },
  conditional: {
    label: 'Conditional (.when & .refine)',
    schemaCode: `v.object({
  country: v.enum(["India", "USA", "UK"]),
  taxId: v.string()
    .trim()
    .toUpperCase()
    .optional()
    .when(
      (data) => data.country === "India",
      (s) => s.required("PAN required for India").regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, "Invalid PAN format")
    ),
  password: v.string().required().min(8),
  confirmPassword: v.string().required(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: "confirmPassword",
})`,
    inputJson: `{
  "country": "India",
  "taxId": "abcde1234f",
  "password": "StrongPassword1",
  "confirmPassword": "StrongPassword1"
}`,
  },
  invalidDemo: {
    label: 'Multi-Error Demo',
    schemaCode: `v.fromConfig({
  type: "object",
  properties: {
    amount: {
      type: "number",
      validation: {
        minValue: 3,
        maxValue: 100,
        isDecimal: true,
        minDecimalValue: 2,
        maxDecimalValue: 5,
        isNegative: false,
      },
    },
    username: {
      type: "string",
      validation: {
        required: true,
        minLength: [3, "Username must be at least 3 chars"],
        noSpaces: true,
      },
    },
    email: {
      type: "string",
      validation: { required: true, email: true },
    },
  },
})`,
    inputJson: `{
  "amount": -5.1,
  "username": "a b",
  "email": "not-an-email"
}`,
  },
};

function renderPlayground() {
  return `
    <h1>Live Playground</h1>
    <p class="page-lead">
      Edit any <code>phani-validations</code> schema or <code>v.fromConfig()</code> definition on the left and test JSON input on the right — executed live using the real <code>phani-validations</code> engine.
    </p>
    <div class="playground-presets" id="pg-presets">
      ${Object.entries(PLAYGROUND_PRESETS)
        .map(
          ([key, preset], idx) =>
            `<button type="button" class="preset-btn ${idx === 0 ? 'active' : ''}" data-preset="${key}">${escapeHtml(preset.label)}</button>`
        )
        .join('')}
    </div>
    <div class="playground-grid">
      <div class="pg-panel">
        <div class="pg-panel-header">
          <span>Schema Expression (has access to <code>v</code>)</span>
          <span>JS</span>
        </div>
        <textarea id="pg-schema" class="pg-editor" spellcheck="false"></textarea>
      </div>
      <div class="pg-panel">
        <div class="pg-panel-header">
          <span>Input Data</span>
          <span>JSON</span>
        </div>
        <textarea id="pg-input" class="pg-editor" spellcheck="false"></textarea>
      </div>
    </div>
    <div class="pg-toolbar">
      <button id="pg-run" type="button" class="btn btn-primary">Run safeParseAsync() ▶</button>
      <span id="pg-status" class="pg-status">Ready</span>
    </div>
    <pre id="pg-output" class="pg-output">Click "Run safeParseAsync()" to validate.</pre>
  `;
}

function wirePlayground() {
  const schemaEl = document.getElementById('pg-schema');
  const inputEl = document.getElementById('pg-input');
  const outputEl = document.getElementById('pg-output');
  const statusEl = document.getElementById('pg-status');
  const runBtn = document.getElementById('pg-run');
  const presetsWrap = document.getElementById('pg-presets');

  if (!schemaEl || !inputEl) return;

  async function runValidation() {
    try {
      const parsedInput = JSON.parse(inputEl.value);
      const factory = new Function('v', 'lib', `return (${schemaEl.value});`);
      const schema = factory(v, lib);

      if (!schema || typeof schema.safeParseAsync !== 'function') {
        throw new Error('Schema expression must return a phani-validations schema (e.g. v.object(...) or v.fromConfig(...)).');
      }

      const start = performance.now();
      const result = await schema.safeParseAsync(parsedInput);
      const elapsed = (performance.now() - start).toFixed(2);

      if (result.success) {
        statusEl.className = 'pg-status ok';
        statusEl.textContent = `✓ Valid (${elapsed} ms)`;
        outputEl.className = 'pg-output ok';
        outputEl.textContent = JSON.stringify(result, null, 2);
      } else {
        statusEl.className = 'pg-status err';
        statusEl.textContent = `✕ Invalid · ${result.errors.length} issue(s) (${elapsed} ms)`;
        outputEl.className = 'pg-output err';
        const display = {
          success: false,
          errors: result.errors,
          flattened: result.error.flatten(),
        };
        outputEl.textContent = JSON.stringify(display, null, 2);
      }
    } catch (err) {
      statusEl.className = 'pg-status err';
      statusEl.textContent = err instanceof SchemaConfigError ? '✕ SchemaConfigError' : '✕ Error';
      outputEl.className = 'pg-output err';
      outputEl.textContent = `${err.name || 'Error'}: ${err.message}`;
    }
  }

  function loadPreset(key) {
    const preset = PLAYGROUND_PRESETS[key];
    if (!preset) return;
    schemaEl.value = preset.schemaCode;
    inputEl.value = preset.inputJson;
    presetsWrap.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === key);
    });
    void runValidation();
  }

  presetsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-btn');
    if (btn) loadPreset(btn.dataset.preset);
  });

  runBtn.addEventListener('click', () => void runValidation());

  let debounceTimer;
  const scheduleRun = () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => void runValidation(), 350);
  };
  schemaEl.addEventListener('input', scheduleRun);
  inputEl.addEventListener('input', scheduleRun);

  loadPreset(activePlaygroundPreset || 'config');
}

function renderSidebar() {
  const nav = document.getElementById('sidebar-nav');
  nav.innerHTML = NAV_GROUPS.map(
    (group) => `
      <div class="nav-group">
        <div class="nav-group-title">${escapeHtml(group.title)}</div>
        ${group.items
          .map(
            (item) => `
              <a
                href="#${item.id}"
                class="nav-item ${item.id === currentPageId ? 'active' : ''}"
                data-nav="${item.id}"
              >
                <span>${escapeHtml(item.label)}</span>
                ${item.pill ? `<span class="nav-pill">${escapeHtml(item.pill)}</span>` : ''}
              </a>`
          )
          .join('')}
      </div>
    `
  ).join('');
}

function renderToc() {
  const tocList = document.getElementById('toc-list');
  const article = document.getElementById('doc-article');
  const headings = [...article.querySelectorAll('h2[id], h3[id]')];

  if (headings.length === 0) {
    tocList.innerHTML = '<li><span class="toc-link">Interactive editor</span></li>';
    return;
  }

  tocList.innerHTML = headings
    .map(
      (h, idx) => `
        <li>
          <a
            href="#${currentPageId}/${h.id}"
            class="toc-link ${h.tagName === 'H3' ? 'toc-sub' : ''} ${idx === 0 ? 'active' : ''}"
            data-heading-id="${h.id}"
          >
            ${escapeHtml(h.textContent)}
          </a>
        </li>
      `
    )
    .join('');

  tocList.querySelectorAll('a[data-heading-id]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById(a.dataset.headingId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

function renderPager(pageId) {
  const idx = ALL_PAGE_IDS.indexOf(pageId);
  const prevId = idx > 0 ? ALL_PAGE_IDS[idx - 1] : null;
  const nextId = idx >= 0 && idx < ALL_PAGE_IDS.length - 1 ? ALL_PAGE_IDS[idx + 1] : null;
  const pager = document.getElementById('pager');

  pager.innerHTML = `
    ${
      prevId
        ? `<a href="#${prevId}" class="pager-btn prev" data-nav="${prevId}">
            <span class="pager-label">← Previous</span>
            <span class="pager-title">${escapeHtml(PAGE_META[prevId].label)}</span>
          </a>`
        : '<div></div>'
    }
    ${
      nextId
        ? `<a href="#${nextId}" class="pager-btn next" data-nav="${nextId}">
            <span class="pager-label">Next →</span>
            <span class="pager-title">${escapeHtml(PAGE_META[nextId].label)}</span>
          </a>`
        : ''
    }
  `;
}

function renderPage(pageId, scrollToTop = true) {
  const resolvedId = PAGES[pageId] ? pageId : 'intro';
  currentPageId = resolvedId;
  const page = PAGES[resolvedId];
  const article = document.getElementById('doc-article');

  if (page.isPlayground) {
    article.innerHTML = renderPlayground();
    wirePlayground();
  } else {
    const headerHtml = page.isHero
      ? ''
      : `<h1>${escapeHtml(page.title)}</h1>${page.lead ? `<p class="page-lead">${escapeHtml(page.lead)}</p>` : ''}`;
    article.innerHTML = headerHtml + page.blocks.map(renderBlock).join('');
  }

  renderSidebar();
  renderToc();
  renderPager(resolvedId);
  closeMobileSidebar();

  document.querySelectorAll('.top-links .top-link').forEach((link) => {
    link.classList.toggle('active', link.dataset.nav === resolvedId);
  });

  if (scrollToTop) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

function navigateTo(pageId) {
  if (!PAGES[pageId]) return;
  if (window.location.hash !== `#${pageId}`) {
    window.location.hash = `#${pageId}`;
  } else {
    renderPage(pageId, true);
  }
}

function handleHashChange() {
  const raw = (window.location.hash || '#intro').slice(1);
  const [pageId, anchorId] = raw.split('/');
  renderPage(pageId || 'intro', !anchorId);
  if (anchorId) {
    requestAnimationFrame(() => {
      const target = document.getElementById(anchorId);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  }
}

// Theme toggle
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('pv-docs-theme', theme);
  document.getElementById('theme-dark').classList.toggle('active', theme === 'dark');
  document.getElementById('theme-light').classList.toggle('active', theme === 'light');
}

// Mobile drawer
function openMobileSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebar-backdrop').classList.add('open');
}

function closeMobileSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-backdrop').classList.remove('open');
}

// Search Modal (Ctrl + K)
function openSearch() {
  const modal = document.getElementById('search-modal');
  const input = document.getElementById('search-input');
  modal.hidden = false;
  input.value = '';
  searchSelectedIdx = 0;
  renderSearchResults('');
  requestAnimationFrame(() => input.focus());
}

function closeSearch() {
  document.getElementById('search-modal').hidden = true;
}

function getFilteredSearch(query) {
  const q = query.trim().toLowerCase();
  if (!q) return SEARCH_INDEX.slice(0, 10);
  return SEARCH_INDEX.filter(
    (entry) =>
      entry.title.toLowerCase().includes(q) ||
      entry.desc.toLowerCase().includes(q) ||
      entry.cat.toLowerCase().includes(q)
  );
}

function renderSearchResults(query) {
  const list = document.getElementById('search-results');
  const matches = getFilteredSearch(query);
  if (matches.length === 0) {
    list.innerHTML = `<div class="search-empty">No methods or sections found for "${escapeHtml(query)}".</div>`;
    return;
  }
  searchSelectedIdx = Math.min(searchSelectedIdx, matches.length - 1);
  list.innerHTML = matches
    .map(
      (m, idx) => `
        <button
          type="button"
          class="search-item ${idx === searchSelectedIdx ? 'selected' : ''}"
          data-search-page="${m.page}"
        >
          <div>
            <div class="search-item-title">${escapeHtml(m.title)}</div>
            <div class="search-item-desc">${escapeHtml(m.desc)}</div>
          </div>
          <span class="search-item-cat">${escapeHtml(m.cat)}</span>
        </button>
      `
    )
    .join('');
}

// Global event wiring
document.addEventListener('click', (e) => {
  const tryBtn = e.target.closest('[data-try-preset]');
  if (tryBtn) {
    activePlaygroundPreset = tryBtn.dataset.tryPreset;
    navigateTo('playground');
    return;
  }

  const installTab = e.target.closest('[data-install-cmd]');
  if (installTab) {
    const cmd = installTab.dataset.installCmd;
    const codeEl = document.getElementById('install-cmd-code');
    if (codeEl) {
      codeEl.innerHTML = highlightCode(cmd, 'bash');
    }
    installTab
      .closest('.install-tab-list')
      .querySelectorAll('.install-tab')
      .forEach((btn) => btn.classList.toggle('active', btn === installTab));
    return;
  }

  const navTarget = e.target.closest('[data-nav]');
  if (navTarget) {
    e.preventDefault();
    navigateTo(navTarget.dataset.nav);
    return;
  }

  const copyBtn = e.target.closest('.copy-btn');
  if (copyBtn) {
    const codeEl = document.getElementById(copyBtn.dataset.copyTarget);
    if (codeEl && navigator.clipboard) {
      navigator.clipboard.writeText(codeEl.textContent || '');
      copyBtn.textContent = 'Copied ✓';
      copyBtn.classList.add('copied');
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
        copyBtn.classList.remove('copied');
      }, 1500);
    }
    return;
  }

  const searchItem = e.target.closest('[data-search-page]');
  if (searchItem) {
    closeSearch();
    navigateTo(searchItem.dataset.searchPage);
  }
});

// Active TOC scroll spy
window.addEventListener(
  'scroll',
  () => {
    const headings = [...document.querySelectorAll('#doc-article h2[id], #doc-article h3[id]')];
    if (headings.length === 0) return;
    let activeId = headings[0].id;
    for (const h of headings) {
      if (h.getBoundingClientRect().top <= 110) {
        activeId = h.id;
      }
    }
    document.querySelectorAll('#toc-list .toc-link').forEach((link) => {
      link.classList.toggle('active', link.dataset.headingId === activeId);
    });
  },
  { passive: true }
);

// Keyboard shortcuts (Ctrl+K / Cmd+K / Esc / Arrows)
document.addEventListener('keydown', (e) => {
  const modal = document.getElementById('search-modal');
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (modal.hidden) openSearch();
    else closeSearch();
    return;
  }
  if (!modal.hidden) {
    const input = document.getElementById('search-input');
    const matches = getFilteredSearch(input.value);
    if (e.key === 'Escape') {
      closeSearch();
    } else if (e.key === 'ArrowDown' && matches.length > 0) {
      e.preventDefault();
      searchSelectedIdx = (searchSelectedIdx + 1) % matches.length;
      renderSearchResults(input.value);
    } else if (e.key === 'ArrowUp' && matches.length > 0) {
      e.preventDefault();
      searchSelectedIdx = (searchSelectedIdx - 1 + matches.length) % matches.length;
      renderSearchResults(input.value);
    } else if (e.key === 'Enter' && matches[searchSelectedIdx]) {
      e.preventDefault();
      closeSearch();
      navigateTo(matches[searchSelectedIdx].page);
    }
  }
});

document.getElementById('open-search').addEventListener('click', openSearch);
document.getElementById('mobile-search-btn').addEventListener('click', openSearch);
document.getElementById('search-backdrop').addEventListener('click', closeSearch);
document.getElementById('search-input').addEventListener('input', (e) => {
  searchSelectedIdx = 0;
  renderSearchResults(e.target.value);
});

document.getElementById('theme-dark').addEventListener('click', () => setTheme('dark'));
document.getElementById('theme-light').addEventListener('click', () => setTheme('light'));
document.getElementById('mobile-menu-btn').addEventListener('click', openMobileSidebar);
document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);
document.getElementById('close-banner').addEventListener('click', () => {
  document.getElementById('announcement-bar').hidden = true;
});

window.addEventListener('hashchange', handleHashChange);

// Init
setTheme(localStorage.getItem('pv-docs-theme') || 'dark');
handleHashChange();
