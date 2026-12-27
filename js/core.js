// ============================================================
// App State, Theme Manager & Router — Lightweight SPA framework
// ============================================================

window.ThemeManager = {
  STORAGE_KEY: 'scholarpath_theme',

  init() {
    const saved = this.get();
    this.apply(saved);
  },

  get() {
    try {
      return localStorage.getItem(this.STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  },

  apply(mode) {
    const isDark = mode === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#0B1324' : '#13294B');
    this.syncButtons(mode);
  },

  set(mode) {
    try {
      localStorage.setItem(this.STORAGE_KEY, mode);
    } catch (e) {}
    this.apply(mode);
  },

  toggle() {
    const next = this.get() === 'dark' ? 'light' : 'dark';
    this.set(next);
  },

  syncButtons(mode) {
    const isDark = mode === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('title', isDark ? 'Switch to warm light mode' : 'Switch to dark mode');
      const iconSpan = btn.querySelector('[data-theme-icon]');
      const labelSpan = btn.querySelector('[data-theme-label]');
      if (iconSpan) iconSpan.innerHTML = isDark ? icons.sun : icons.moon;
      if (labelSpan) labelSpan.textContent = isDark ? 'Light' : 'Dark';
    });
  },

  renderToggleButton(compact = false) {
    const isDark = this.get() === 'dark';
    return `
      <button type="button" data-theme-toggle onclick="ThemeManager.toggle()"
        aria-pressed="${isDark}"
        aria-label="${isDark ? 'Switch to light mode' : 'Switch to dark mode'}"
        title="${isDark ? 'Switch to warm light mode' : 'Switch to dark mode'}"
        class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border sp-border bg-white dark:bg-navy-900 sp-text-secondary hover:border-saffron-500 text-xs font-semibold transition-colors cursor-pointer">
        <span data-theme-icon class="flex items-center">${isDark ? icons.sun : icons.moon}</span>
        ${compact ? '' : `<span data-theme-label class="hidden sm:inline">${isDark ? 'Light' : 'Dark'}</span>`}
      </button>`;
  }
};

window.AppState = {
  currentUser: null,
  currentPage: 'landing',
  pageParams: {},
  dashboardQuery: '',
  dashboardChip: 'all',
  editingProfile: false,
  listeners: [],

  _profileStorageKey(user) {
    if (!user) return null;
    const idPart = (user.email || user.id || '').toLowerCase();
    return idPart ? `scholarpath_profile_${user.role}_${idPart}` : null;
  },

  applySavedProfileOverrides(user) {
    if (!user) return user;
    const key = this._profileStorageKey(user);
    if (!key) return user;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const saved = JSON.parse(raw);
        return { ...user, ...saved };
      }
    } catch (e) {}
    return user;
  },

  saveProfileOverride(user) {
    if (!user) return;
    const key = this._profileStorageKey(user);
    if (!key) return;
    try {
      const fields = {
        name: user.name,
        avatar: user.avatar,
        course: user.course,
        year: user.year,
        college: user.college,
        state: user.state,
        category: user.category,
        gender: user.gender,
        annualIncome: user.annualIncome,
        cgpa: user.cgpa,
        attendance: user.attendance,
        achievements: user.achievements,
        department: user.department,
        designation: user.designation,
        documents: user.documents,
        savedSchemes: user.savedSchemes,
        reminderSchemes: user.reminderSchemes,
        applications: user.applications,
        aiChatConsent: user.aiChatConsent,
        consentFaculty: user.consentFaculty,
        consentDocs: user.consentDocs,
        consentReminders: user.consentReminders
      };
      localStorage.setItem(key, JSON.stringify(fields));
    } catch (e) {}
  },

  init() {
    // Check session storage for persisted login
    const saved = sessionStorage.getItem('currentUser');
    if (saved) {
      try {
        this.currentUser = this.applySavedProfileOverrides(JSON.parse(saved));
      } catch(e) {}
    }
  },

  login(user) {
    const merged = this.applySavedProfileOverrides({ ...user });
    this.currentUser = merged;
    this.editingProfile = false;
    // Also sync back into APP_DATA.users so lookups see edited fields
    if (window.APP_DATA && Array.isArray(APP_DATA.users)) {
      const idx = APP_DATA.users.findIndex(u => u.id === merged.id);
      if (idx >= 0) APP_DATA.users[idx] = merged;
      else APP_DATA.users.push(merged);
    }
    sessionStorage.setItem('currentUser', JSON.stringify(this.currentUser));
  },

  logout() {
    this.currentUser = null;
    this.dashboardQuery = '';
    this.dashboardChip = 'all';
    this.editingProfile = false;
    sessionStorage.removeItem('currentUser');
    sessionStorage.removeItem('oauth_desired_role');
    if (window.SupabaseService && typeof window.SupabaseService.clearStoredAuthTokens === 'function') {
      window.SupabaseService.clearStoredAuthTokens();
    }
    this.navigate('landing');
  },

  navigate(page, params = {}) {
    this.currentPage = page;
    this.pageParams = params;
    this.editingProfile = false;
    this.render();
    window.scrollTo(0, 0);
  },

  render() {
    const app = document.getElementById('app');
    if (!app) return;
    if (this.currentUser) {
      app.innerHTML = renderShell(this.currentUser);
    } else {
      app.innerHTML = renderPublicPage(this.currentPage, this.pageParams);
    }
    ThemeManager.syncButtons(ThemeManager.get());
    attachHandlers();
    if (window.SathiBot && typeof window.SathiBot.syncContext === 'function') {
      window.SathiBot.syncContext();
    }
  },

  refreshUser() {
    // Re-fetch current user from data to pick up any mutations
    if (this.currentUser) {
      const fresh = APP_DATA.getUserById(this.currentUser.id);
      if (fresh) {
        this.currentUser = { ...fresh };
        sessionStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        this.saveProfileOverride(this.currentUser);
      }
    }
  }
};

// ============================================================
// ICONS (inline SVG helpers)
// ============================================================
window.icons = {
  home: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>`,
  search: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path stroke-linecap="round" stroke-width="2" d="m21 21-4.35-4.35"/></svg>`,
  bookmark: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>`,
  bookmarkFilled: `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>`,
  check: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>`,
  checkCircle: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
  xCircle: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
  info: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
  user: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>`,
  bell: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.437L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>`,
  logout: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>`,
  doc: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>`,
  chart: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>`,
  settings: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>`,
  external: `<svg class="w-4 h-4 inline ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>`,
  calendar: `<svg class="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>`,
  shield: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>`,
  flag: `<svg class="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"/></svg>`,
  upload: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>`,
  star: `<svg class="w-4 h-4 inline" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
  trash: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>`,
  menu: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>`,
  x: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>`,
  chevronRight: `<svg class="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>`,
  award: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>`,
  sun: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>`,
  moon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>`,
  arrowRight: `<svg class="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>`
};

// ============================================================
// UTILITY FUNCTIONS
// ============================================================
window.utils = {
  escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  },
  formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  },
  daysLabel(dateStr) {
    const days = APP_DATA.daysUntil(dateStr);
    if (days < 0) return `<span class="text-red-700 dark:text-red-400 font-semibold">Deadline passed</span>`;
    if (days === 0) return `<span class="text-red-700 dark:text-red-400 font-semibold">Closes today</span>`;
    if (days <= 14) return `<span class="text-saffron-700 dark:text-amber-300 font-semibold">${days} day${days===1?'':'s'} left</span>`;
    if (days <= 30) return `<span class="text-saffron-600 dark:text-amber-400 font-semibold">${days} days left</span>`;
    return `<span class="text-forest-600 dark:text-emerald-400 font-medium">${days} days left</span>`;
  },
  deadlineBadge(dateStr) {
    const days = APP_DATA.daysUntil(dateStr);
    if (days < 0) return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60">Closed</span>`;
    if (days <= 14) return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700/60">Closing in ${days}d</span>`;
    if (days <= 35) return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700/50">${days}d left</span>`;
    return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-forest-50 text-forest-700 border border-forest-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60">Open · ${days}d</span>`;
  },
  categoryBadge(cat) {
    const colors = {
      SC: 'bg-navy-50 text-navy-800 border border-navy-200 dark:bg-navy-800/60 dark:text-navy-100 dark:border-navy-600',
      OBC: 'bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      ST: 'bg-orange-50 text-orange-800 border border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800',
      BC: 'bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      EBC: 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      EWS: 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      All: 'bg-forest-50 text-forest-700 border border-forest-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
      General: 'bg-warm-100 text-navy-800 border border-warm-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
    };
    const fallback = 'bg-warm-100 text-navy-800 border border-warm-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700';
    if (Array.isArray(cat)) return cat.map(c => `<span class="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold mr-1 ${colors[c] || fallback}">${c}</span>`).join('');
    return `<span class="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${colors[cat] || fallback}">${cat}</span>`;
  },
  statusBadge(status) {
    const map = {
      preparing: 'bg-navy-50 text-navy-800 border border-navy-200 dark:bg-navy-800 dark:text-navy-100 dark:border-navy-600',
      applied: 'bg-navy-50 text-navy-800 border border-navy-200 dark:bg-navy-800 dark:text-navy-100 dark:border-navy-600',
      shortlisted: 'bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700',
      selected: 'bg-forest-50 text-forest-700 border border-forest-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700',
      declined: 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
      pending: 'bg-warm-100 text-navy-700 border border-warm-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
      published: 'bg-forest-50 text-forest-700 border border-forest-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700',
      draft: 'bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700'
    };
    return `<span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${map[status] || map.pending}">${status}</span>`;
  },
  eligibilityBadge(state) {
    if (state === 'match') return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-forest-50 text-forest-700 border border-forest-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700">${icons.checkCircle} Likely match</span>`;
    if (state === 'check') return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700">${icons.info} Check criteria</span>`;
    return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800">${icons.xCircle} May not match</span>`;
  },
  unreadCount(user) {
    return (user.notifications || []).filter(n => !n.read).length;
  },
  computeCollegeScore(user, cs) {
    const cr = cs?.criteria || {};
    const cgpaW = Number(cr.cgpa?.weight || 40);
    const incW = Number(cr.income?.weight || 30);
    const attW = Number(cr.attendance?.weight || 20);
    const achW = Number(cr.achievements?.weight || 10);

    const cgpaNum = Math.min(10, Math.max(0, Number(user.cgpa || 0)));
    const cgpaScore = Math.round((cgpaNum / 10) * cgpaW);

    const incomeNum = Math.max(0, Number(user.annualIncome || 0));
    const incomeFactor = incomeNum <= 100000 ? 1 : incomeNum >= 800000 ? 0.15 : (1 - ((incomeNum - 100000) / 700000) * 0.85);
    const incomeScore = Math.round(incomeFactor * incW);

    const attNum = Math.min(100, Math.max(0, Number(user.attendance || 0)));
    const attendanceScore = Math.round((attNum / 100) * attW);

    const achCount = Array.isArray(user.achievements) ? user.achievements.length : Number(user.achievements || 0);
    const achFactor = Math.min(1, achCount / 3);
    const achievementsScore = Math.round(achFactor * achW);

    const scores = { cgpa: cgpaScore, income: incomeScore, attendance: attendanceScore, achievements: achievementsScore };
    const total = cgpaScore + incomeScore + attendanceScore + achievementsScore;
    return { scores, total };
  },
  evaluateSchemeEligibility(answers, scheme) {
    const a = answers || {};
    const checks = [];
    const missingFields = [];

    const catReq = Array.isArray(scheme.category) && scheme.category.length ? scheme.category : ['All'];
    if (catReq.includes('All')) {
      checks.push({ criterion: 'Social category', result: 'match', note: `This scheme is open to all categories. Your category (${a.category || 'selected'}) is eligible.` });
    } else if (!a.category) {
      missingFields.push('social category');
      checks.push({ criterion: 'Social category', result: 'check', note: `Designated for ${catReq.join(' or ')} category. Confirm your category.` });
    } else if (catReq.includes(a.category) || (a.category === 'General' && catReq.includes('EWS'))) {
      checks.push({ criterion: 'Social category', result: 'match', note: `Your category (${a.category}) matches the scheme requirements (${catReq.join(', ')}).` });
    } else {
      checks.push({ criterion: 'Social category', result: 'nomatch', note: `This scheme is designated for ${catReq.join(' or ')} category. You selected ${a.category}.` });
    }

    const isFemaleOnly = scheme.genderRequired === 'Female' || scheme.id === 's3' || scheme.id === 'st_tn1' || scheme.id === 'st_hp1';
    if (isFemaleOnly) {
      if (!a.gender || a.gender === 'Not specified') {
        missingFields.push('gender');
        checks.push({ criterion: 'Gender requirement', result: 'check', note: 'This scheme supports female students. Confirm your gender.' });
      } else if (a.gender === 'Female') {
        checks.push({ criterion: 'Gender requirement', result: 'match', note: 'This scheme supports female students, matching your response.' });
      } else {
        checks.push({ criterion: 'Gender requirement', result: 'nomatch', note: 'This scheme is designated for female students only.' });
      }
    }

    const incomeLimit = Number(scheme.incomeLimit || (scheme.id === 's1' ? 250000 : 800000));
    const hasIncome = a.income !== undefined && a.income !== null && a.income !== '' && !Number.isNaN(Number(a.income));
    if (!hasIncome) {
      missingFields.push('annual family income');
      checks.push({ criterion: 'Annual family income', result: 'check', note: `Income not provided. Confirm you hold a valid income certificate within ₹${incomeLimit.toLocaleString('en-IN')}.` });
    } else {
      const income = Number(a.income);
      if (income <= incomeLimit) {
        checks.push({ criterion: 'Annual family income', result: 'match', note: `Your income (₹${income.toLocaleString('en-IN')}) appears within the typical ₹${incomeLimit.toLocaleString('en-IN')} ceiling.` });
      } else {
        checks.push({ criterion: 'Annual family income', result: 'nomatch', note: `Your income (₹${income.toLocaleString('en-IN')}) exceeds the ₹${incomeLimit.toLocaleString('en-IN')} threshold.` });
      }
    }

    const eduLevel = a.eduLevel || '';
    const allowedEdu = Array.isArray(scheme.educationLevel) ? scheme.educationLevel : ['Undergraduate'];
    if (!eduLevel) {
      missingFields.push('education level');
      checks.push({ criterion: 'Education level', result: 'check', note: `This scheme covers: ${allowedEdu.join(', ')}. Confirm your current level.` });
    } else if (allowedEdu.includes(eduLevel)) {
      checks.push({ criterion: 'Education level', result: 'match', note: `${eduLevel} is covered by this scheme.` });
    } else {
      checks.push({ criterion: 'Education level', result: 'nomatch', note: `This scheme covers: ${allowedEdu.join(', ')}. Your level (${eduLevel}) may not be covered.` });
    }

    if (scheme.state === 'All India') {
      checks.push({ criterion: 'State / domicile', result: 'match', note: `This is an All India scheme — your domicile state (${a.state || 'India'}) is eligible.` });
    } else if (!a.state) {
      missingFields.push('domicile state');
      checks.push({ criterion: 'State / domicile', result: 'check', note: `This state scheme requires ${scheme.state} domicile. Confirm your state.` });
    } else if (a.state === scheme.state) {
      checks.push({ criterion: 'State / domicile', result: 'match', note: `Your domicile state (${a.state}) matches the scheme requirement.` });
    } else {
      checks.push({ criterion: 'State / domicile', result: 'nomatch', note: `This state scheme requires ${scheme.state} domicile. You selected ${a.state}.` });
    }

    const cgpa = Number(a.cgpa);
    if (!a.cgpa && a.cgpa !== 0) {
      missingFields.push('academic marks / CGPA');
      checks.push({ criterion: 'Academic marks / CGPA', result: 'check', note: 'Marks not provided. Confirm the exact academic threshold on the official portal.' });
    } else if ((cgpa >= 6.0 && cgpa <= 10) || (cgpa >= 50 && cgpa <= 100)) {
      checks.push({ criterion: 'Academic marks / CGPA', result: 'match', note: `Your score (${cgpa}) appears to meet typical minimum academic requirements.` });
    } else {
      checks.push({ criterion: 'Academic marks / CGPA', result: 'check', note: `Your marks (${cgpa}) may need confirmation against the official cut-off.` });
    }

    const matches = checks.filter(c => c.result === 'match').length;
    const checkItems = checks.filter(c => c.result === 'check').length;
    const noMatches = checks.filter(c => c.result === 'nomatch').length;

    let overallState = 'match';
    let overallLabel = 'Likely match';
    if (noMatches > 0) {
      overallState = 'nomatch';
      overallLabel = 'May not match';
    } else if (checkItems > 0) {
      overallState = 'check';
      overallLabel = 'Check these criteria';
    }

    return { checks, matches, checkItems, noMatches, overallState, overallLabel, missingFields };
  },
  toast(msg, type='success') {
    const t = document.createElement('div');
    const bg = type === 'success'
      ? 'bg-forest-600 text-white border border-forest-700'
      : type === 'error'
      ? 'bg-red-700 text-white border border-red-800'
      : 'bg-navy-800 text-white border border-navy-700 dark:bg-amber-500 dark:text-navy-950 dark:border-amber-600';
    t.className = `fixed bottom-20 md:bottom-5 left-1/2 -translate-x-1/2 ${bg} px-4 py-2.5 rounded-xl shadow-xl z-50 text-xs sm:text-sm font-semibold transition-all`;
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }
};
