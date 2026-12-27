// ============================================================
// STUDENT PAGES — Discovery Dashboard, Progress Path & Interactive Flows
// ============================================================

function filterSchemesList(schemes, { q = '', chip = 'all', cat = '', edu = '', state = '', user = null } = {}) {
  let list = [...schemes];
  if (q) {
    const ql = q.toLowerCase();
    list = list.filter(s =>
      s.name.toLowerCase().includes(ql) ||
      s.shortSummary.toLowerCase().includes(ql) ||
      (s.state && s.state.toLowerCase().includes(ql)) ||
      (s.tags && s.tags.some(t => t.toLowerCase().includes(ql)))
    );
  }
  if (chip && chip !== 'all') {
    if (chip === 'closing') {
      list = list.filter(s => {
        const d = APP_DATA.daysUntil(s.deadline);
        return d >= 0 && d <= 35;
      });
    } else if (chip === 'my-state' && user?.state) {
      list = list.filter(s => s.state === user.state || s.state === 'All India');
    } else if (chip === 'central') {
      list = list.filter(s => s.type === 'Central Government');
    } else if (chip === 'state-govt') {
      list = list.filter(s => s.type === 'State Government');
    } else if (chip === 'saved' && user) {
      list = list.filter(s => (user.savedSchemes || []).includes(s.id));
    } else if (['SC', 'OBC', 'ST', 'General'].includes(chip)) {
      list = list.filter(s => s.category.includes(chip) || s.category.includes('All'));
    }
  }
  if (cat) list = list.filter(s => s.category.includes(cat) || s.category.includes('All'));
  if (edu) list = list.filter(s => s.educationLevel.includes(edu));
  if (state) list = list.filter(s => s.state === state || s.state === 'All India');
  return list;
}

function renderJourneyProgressPath(user, docPct) {
  const savedCount = (user.savedSchemes || []).length;
  const appsCount = (user.applications || []).length;
  const firstSchemeId = (user.savedSchemes && user.savedSchemes[0]) || 's1';

  const steps = [
    {
      num: 1,
      title: 'Discover',
      subtitle: `${APP_DATA.schemes.length} schemes · ${savedCount} saved`,
      done: savedCount > 0,
      active: savedCount === 0,
      action: "AppState.navigate('schemes')"
    },
    {
      num: 2,
      title: 'Check eligibility',
      subtitle: 'Guided profile check',
      done: appsCount > 0,
      active: savedCount > 0 && appsCount === 0,
      action: `AppState.navigate('eligibility', {id:'${firstSchemeId}'})`
    },
    {
      num: 3,
      title: 'Prepare documents',
      subtitle: `${docPct}% checklist ready`,
      done: docPct === 100,
      active: docPct > 0 && docPct < 100,
      action: `AppState.navigate('doc-checklist', {id:'${firstSchemeId}'})`
    },
    {
      num: 4,
      title: 'Apply',
      subtitle: `${appsCount} tracked · Official portal`,
      done: (user.applications || []).some(a => a.status === 'selected' || a.status === 'shortlisted'),
      active: docPct === 100 || appsCount > 0,
      action: "AppState.navigate('my-applications')"
    }
  ];

  return `
  <section class="sp-card p-4 sm:p-5 mb-5" aria-label="Scholarship preparation progress path">
    <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
      <div>
        <h2 class="font-bold text-sm sp-text-primary flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-saffron-500"></span>
          Your Scholarship Journey
        </h2>
        <p class="text-xs sp-text-muted">Click any stage to continue where you left off</p>
      </div>
      <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800">
        Guidance Only · Apply on Official Portals
      </span>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
      ${steps.map((st, idx) => `
        <button type="button" onclick="${st.action}"
          class="sp-step-card p-3 text-left relative group cursor-pointer ${st.done ? 'border-forest-200 dark:border-emerald-800/70' : st.active ? 'border-saffron-200 dark:border-amber-700/70' : ''}">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 ${
              st.done
                ? 'bg-forest-600 text-white dark:bg-emerald-500 dark:text-navy-950'
                : st.active
                ? 'bg-saffron-500 text-white dark:bg-amber-400 dark:text-navy-950'
                : 'bg-navy-800 text-white dark:bg-navy-700 dark:text-slate-200'
            }">${st.done ? '✓' : st.num}</span>
            ${idx < steps.length - 1 ? `<span class="hidden lg:inline sp-text-muted text-xs group-hover:translate-x-0.5 transition-transform">→</span>` : ''}
          </div>
          <div class="font-bold text-xs sm:text-sm sp-text-primary group-hover:text-saffron-600 dark:group-hover:text-amber-400 transition-colors">${st.title}</div>
          <div class="text-[11px] sp-text-muted mt-0.5 truncate">${st.subtitle}</div>
        </button>
      `).join('')}
    </div>
  </section>`;
}

function renderStudentDashboard(user) {
  const saved = user.savedSchemes || [];
  const reminders = user.reminderSchemes || [];
  const apps = user.applications || [];
  const unread = utils.unreadCount(user);
  const upcoming = APP_DATA.schemes.filter(s => {
    const days = APP_DATA.daysUntil(s.deadline);
    return days >= 0 && days <= 35;
  });

  // Document readiness %
  const docs = user.documents || {};
  const docKeys = ['incomeCert', 'casteCert', 'marksheet', 'photo', 'bankPassbook', 'domicile'];
  const readyCount = docKeys.filter(k => docs[k]).length;
  const docPct = Math.round((readyCount / docKeys.length) * 100);

  const dashQ = AppState.dashboardQuery || '';
  const dashChip = AppState.dashboardChip || 'all';
  const filteredSchemes = filterSchemesList(APP_DATA.schemes, { q: dashQ, chip: dashChip, user });

  const chips = [
    { id: 'all', label: `All (${APP_DATA.schemes.length})` },
    { id: 'my-state', label: `My State: ${user.state || 'All'}` },
    { id: 'closing', label: `Closing Soon (${upcoming.length})` },
    { id: 'central', label: 'Central Govt' },
    { id: 'state-govt', label: 'State Govt' },
    { id: 'SC', label: 'SC' },
    { id: 'OBC', label: 'OBC' },
    { id: 'ST', label: 'ST' },
    { id: 'saved', label: `Saved (${saved.length})` }
  ];

  return `
  <div class="max-w-5xl mx-auto px-3 sm:px-5 py-5">
    <!-- Page header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
      <div>
        <h1 class="text-2xl font-extrabold sp-text-primary tracking-tight">Welcome back, ${user.name.split(' ')[0]}</h1>
        <p class="text-xs sm:text-sm sp-text-muted mt-0.5">${user.course} · ${user.state} · <span class="text-saffron-600 dark:text-amber-400 font-semibold">Demo profile data</span></p>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="AppState.navigate('eligibility', {id: '${saved[0] || 's1'}'})" class="btn-secondary text-xs px-3 py-2">
          ${icons.checkCircle} Check Eligibility
        </button>
        <button onclick="AppState.navigate('schemes')" class="btn-primary text-xs px-3 py-2">
          ${icons.search} Full Directory
        </button>
      </div>
    </div>

    <!-- Unread notifications alert -->
    ${unread > 0 ? `
      <div class="sp-card p-3.5 mb-5 border-l-4 border-l-saffron-500 flex items-center gap-3">
        <span class="text-saffron-600 dark:text-amber-400 flex-shrink-0">${icons.bell}</span>
        <div class="flex-1 min-w-0">
          <div class="font-bold sp-text-primary text-sm">${unread} unread update${unread>1?'s':''}</div>
          <div class="text-xs sp-text-muted truncate">${user.notifications.filter(n=>!n.read).map(n=>n.title).join(' · ')}</div>
        </div>
        <button onclick="AppState.navigate('notifications')" class="btn-outline text-xs px-3 py-1.5 flex-shrink-0">View →</button>
      </div>
    ` : ''}

    <!-- Visible Progress Path -->
    ${renderJourneyProgressPath(user, docPct)}

    <!-- COLLEGE SCHOLARSHIPS (APPLY DIRECTLY IN PLATFORM) -->
    <section class="sp-card p-4 sm:p-5 mb-5" aria-label="College scholarships open for application">
      <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
        <div>
          <h2 class="font-extrabold text-base sp-text-primary flex items-center gap-2">
            <span class="text-saffron-600 dark:text-amber-400">${icons.award}</span>
            College Scholarships (Apply Directly)
          </h2>
          <p class="text-xs sp-text-muted">Scholarships published by college faculty — review criteria weights & apply with consent</p>
        </div>
        <button onclick="AppState.navigate('my-applications')" class="text-xs font-semibold text-saffron-600 dark:text-amber-400 hover:underline">My Applications →</button>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${APP_DATA.collegeScholarships.filter(cs => cs.status === 'published').map(cs => {
          const myApp = (cs.applicants || []).find(a =>
            a.studentId === user.id || (a.email && user.email && a.email.toLowerCase() === user.email.toLowerCase())
          );
          return `
          <div class="sp-card-muted p-4 flex flex-col justify-between gap-3">
            <div>
              <div class="flex items-center justify-between gap-2 flex-wrap mb-1.5">
                ${utils.deadlineBadge(cs.deadline)}
                ${myApp ? utils.statusBadge(myApp.status) : `<span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-forest-50 text-forest-700 border border-forest-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800">Open for Application</span>`}
              </div>
              <h3 class="font-bold text-sm sp-text-primary leading-snug">${cs.name}</h3>
              <div class="text-[11px] sp-text-muted mt-0.5">${cs.college} · ${cs.seats} seats · <strong class="text-forest-600 dark:text-emerald-400">${cs.amount}</strong></div>
              <p class="text-xs sp-text-secondary mt-1.5 line-clamp-2">${cs.description}</p>
              <div class="flex flex-wrap gap-1 mt-2">
                ${Object.entries(cs.criteria).map(([k, cr]) => `
                  <span class="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white dark:bg-navy-900 border sp-border sp-text-secondary">${cr.weight}% ${cr.label.split('(')[0].trim()}</span>
                `).join('')}
              </div>
            </div>
            <div class="flex items-center justify-between gap-2 pt-2 border-t sp-divider">
              <span class="text-[11px] sp-text-muted">${icons.calendar} Due ${utils.formatDate(cs.deadline)}</span>
              ${myApp ? `
                <button onclick="AppState.navigate('college-apply', {id:'${cs.id}'})" class="btn-outline text-xs px-3 py-1.5">View Application</button>
              ` : `
                <button onclick="AppState.navigate('college-apply', {id:'${cs.id}'})" class="btn-primary text-xs px-3.5 py-1.5">Apply Now →</button>
              `}
            </div>
          </div>`;
        }).join('')}
      </div>
    </section>

    <!-- KPI strip -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
      ${[
        { label: 'Saved Schemes', value: saved.length, sub: `${reminders.length} reminder${reminders.length===1?'':'s'} on`, accent: 'text-navy-800 dark:text-amber-400', icon: icons.bookmark, action: 'saved-schemes' },
        { label: 'Applications', value: apps.length, sub: 'Tracked in prototype', accent: 'text-navy-800 dark:text-sky-400', icon: icons.doc, action: 'my-applications' },
        { label: 'Docs Ready', value: `${docPct}%`, sub: `${readyCount} of ${docKeys.length} items`, accent: 'text-forest-600 dark:text-emerald-400', icon: icons.checkCircle, action: 'doc-checklist', params: {id: saved[0] || 's1'} },
        { label: 'Closing Soon', value: upcoming.length, sub: 'Within 35 days', accent: 'text-saffron-600 dark:text-amber-400', icon: icons.calendar, action: 'schemes' }
      ].map(s => `
        <button type="button" onclick="AppState.navigate('${s.action}'${s.params ? `, ${JSON.stringify(s.params)}` : ''})"
          class="sp-card sp-card-hover p-3.5 text-left cursor-pointer">
          <div class="flex items-center justify-between mb-1">
            <span class="${s.accent}">${s.icon}</span>
            <span class="text-2xl font-extrabold sp-text-primary">${s.value}</span>
          </div>
          <div class="text-xs font-bold sp-text-primary">${s.label}</div>
          <div class="text-[11px] sp-text-muted">${s.sub}</div>
        </button>
      `).join('')}
    </div>

    <!-- SCHOLARSHIP DISCOVERY SEARCH & FILTER CHIPS -->
    <section class="sp-card p-4 sm:p-5 mb-5" aria-label="Discover scholarships">
      <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
        <div>
          <h2 class="font-extrabold text-base sp-text-primary">Discover Scholarships</h2>
          <p class="text-xs sp-text-muted">Search by scheme name, state, or tag and filter with quick chips</p>
        </div>
        <span class="text-xs font-semibold sp-text-muted">${filteredSchemes.length} matching</span>
      </div>

      <form onsubmit="handleDashboardSearch(event)" class="flex gap-2 mb-3">
        <div class="relative flex-1">
          <input type="text" id="dashSearch" value="${dashQ}" oninput="updateDashboardQuery(this.value)"
            placeholder="Search scholarships, states (e.g. Maharashtra, Karnataka, SC, AICTE)..."
            class="form-input pl-3 pr-8" aria-label="Search scholarships" />
        </div>
        <button type="submit" class="btn-primary px-4 py-2 text-xs sm:text-sm flex-shrink-0">${icons.search} <span class="hidden sm:inline">Search</span></button>
        ${(dashQ || dashChip !== 'all') ? `<button type="button" onclick="resetDashboardDiscovery()" class="btn-outline px-3 py-2 text-xs flex-shrink-0">Reset</button>` : ''}
      </form>

      <!-- Filter chips -->
      <div class="flex gap-1.5 overflow-x-auto pb-1 mb-4" role="group" aria-label="Quick scholarship filter chips">
        ${chips.map(c => `
          <button type="button" onclick="setDashboardChip('${c.id}')"
            class="sp-chip ${dashChip === c.id ? 'sp-chip-active' : ''}">
            ${c.label}
          </button>
        `).join('')}
      </div>

      <!-- Filtered scholarship cards preview -->
      ${filteredSchemes.length === 0 ? `
        <div class="sp-card-muted p-6 text-center">
          <div class="text-sm font-bold sp-text-primary mb-1">No scholarships match this filter</div>
          <p class="text-xs sp-text-muted mb-3">Try clearing your search or choosing "All".</p>
          <button type="button" onclick="resetDashboardDiscovery()" class="btn-outline text-xs px-3 py-1.5">Show all scholarships</button>
        </div>
      ` : `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
          ${filteredSchemes.slice(0, 4).map(s => renderSchemeCard(s, user)).join('')}
        </div>
        ${filteredSchemes.length > 4 ? `
          <div class="mt-4 text-center">
            <button onclick="AppState.navigate('schemes', {q: '${dashQ.replace(/'/g, "\\'")}'})" class="btn-outline text-xs px-5 py-2">
              View all ${filteredSchemes.length} matching scholarships →
            </button>
          </div>
        ` : ''}
      `}
    </section>

    <!-- Secondary grid: Readiness, Applications, Notices -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <!-- Document readiness -->
      <div class="sp-card p-4">
        <div class="flex items-center justify-between mb-2">
          <h2 class="font-bold text-sm sp-text-primary flex items-center gap-2">${icons.doc} Document Readiness</h2>
          <span class="text-sm font-extrabold text-forest-600 dark:text-emerald-400">${docPct}%</span>
        </div>
        <div class="w-full bg-warm-200 dark:bg-navy-800 rounded-full h-2 mb-3 overflow-hidden">
          <div class="bg-forest-600 dark:bg-emerald-400 h-2 rounded-full transition-all" style="width: ${docPct}%"></div>
        </div>
        <div class="space-y-1.5">
          ${docKeys.map(k => {
            const labels = { incomeCert:'Income Certificate', casteCert:'Caste Certificate', marksheet:'Marksheet', photo:'Passport Photo', bankPassbook:'Bank Passbook', domicile:'Domicile Certificate' };
            return `<div class="flex items-center gap-2 text-xs">
              <span class="${docs[k] ? 'text-forest-600 dark:text-emerald-400' : 'sp-text-muted opacity-50'}">${icons.checkCircle}</span>
              <span class="flex-1 ${docs[k] ? 'sp-text-primary font-medium' : 'sp-text-muted'}">${labels[k]}</span>
              ${docs[k] ? '<span class="text-[10px] font-semibold text-forest-600 dark:text-emerald-400">Ready</span>' : '<span class="text-[10px] text-saffron-600 dark:text-amber-400 font-semibold">Needed</span>'}
            </div>`;
          }).join('')}
        </div>
        <button onclick="AppState.navigate('doc-checklist', {id: '${saved[0] || 's1'}'})" class="mt-3 w-full btn-outline text-xs py-2">Open Checklist →</button>
      </div>

      <!-- My Applications -->
      <div class="sp-card p-4">
        <div class="flex items-center justify-between mb-3">
          <h2 class="font-bold text-sm sp-text-primary flex items-center gap-2">${icons.award} My Applications</h2>
          <button onclick="AppState.navigate('my-applications')" class="text-xs font-semibold text-saffron-600 dark:text-amber-400 hover:underline">All →</button>
        </div>
        ${apps.length === 0 ? `
          <p class="text-xs sp-text-muted mb-3">No applications tracked yet. Save a scheme and begin document preparation.</p>
          <button onclick="AppState.navigate('schemes')" class="btn-primary text-xs px-3 py-2 w-full">Browse Schemes →</button>
        ` : apps.map(a => {
          const scheme = APP_DATA.getSchemeById(a.schemeId);
          return scheme ? `
            <div class="py-2.5 border-b sp-divider last:border-0">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="font-semibold text-xs sp-text-primary truncate">${scheme.name}</div>
                  <div class="text-[11px] sp-text-muted mt-0.5">${a.applied ? 'Prepared: ' + utils.formatDate(a.applied) : 'Preparing documents'}</div>
                </div>
                <div class="flex-shrink-0">${utils.statusBadge(a.status)}</div>
              </div>
            </div>
          ` : '';
        }).join('')}
      </div>

      <!-- College & Portal Notices -->
      <div class="sp-card p-4">
        <div class="flex items-center justify-between mb-3">
          <h2 class="font-bold text-sm sp-text-primary flex items-center gap-2">${icons.bell} Verified Notices</h2>
        </div>
        <div class="space-y-2.5">
          ${APP_DATA.notices.slice(0, 3).map(n => `
            <div class="pb-2.5 border-b sp-divider last:border-0 last:pb-0">
              <div class="flex items-start gap-2">
                ${n.pinned ? `<span class="text-[10px] bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 px-1.5 py-0.5 rounded font-bold mt-0.5 flex-shrink-0">Pinned</span>` : ''}
                <div class="min-w-0">
                  <div class="font-semibold text-xs sp-text-primary leading-snug">${n.title}</div>
                  <div class="text-[11px] sp-text-muted mt-0.5 line-clamp-2">${n.body}</div>
                  <div class="text-[10px] sp-text-muted mt-1">${n.source} · ${utils.formatDate(n.date)}</div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  </div>`;
}

// ============================================================
// SCHEME DIRECTORY
// ============================================================
function renderSchemeDirectory(user, params = {}) {
  const q = params.q || '';
  const filterCat = params.cat || '';
  const filterEdu = params.edu || '';
  const filterState = params.state || '';
  const chip = params.chip || 'all';

  const schemes = filterSchemesList(APP_DATA.schemes, { q, chip, cat: filterCat, edu: filterEdu, state: filterState, user });

  const chips = [
    { id: 'all', label: 'All Schemes' },
    { id: 'my-state', label: `My State (${user.state || 'All'})` },
    { id: 'closing', label: 'Closing Soon' },
    { id: 'central', label: 'Central Govt' },
    { id: 'state-govt', label: 'State Govt' },
    { id: 'saved', label: `Saved (${(user.savedSchemes||[]).length})` }
  ];

  return `
  <div class="max-w-5xl mx-auto px-3 sm:px-5 py-5">
    <div class="mb-4">
      <h1 class="text-2xl font-extrabold sp-text-primary tracking-tight">Scholarship Directory</h1>
      <p class="text-xs sm:text-sm sp-text-muted mt-0.5">All-India & State Government schemes · <span class="font-semibold text-saffron-600 dark:text-amber-400">Demo catalog only</span></p>
    </div>

    <!-- Search, chips & dropdown filters -->
    <div class="sp-card p-4 mb-4">
      <form onsubmit="searchSchemes(event)">
        <div class="flex gap-2 mb-3">
          <input type="text" id="schemeSearch" value="${q}" placeholder="Search schemes, states, or keywords..."
            class="form-input flex-1" aria-label="Search scholarship directory" />
          <button type="submit" class="btn-primary px-4 py-2 text-xs sm:text-sm flex-shrink-0">${icons.search} Search</button>
        </div>

        <!-- Quick chips -->
        <div class="flex gap-1.5 overflow-x-auto pb-2 mb-3" role="group" aria-label="Directory filter chips">
          ${chips.map(c => `
            <button type="button" onclick="applyDirectoryChip('${c.id}')"
              class="sp-chip ${chip === c.id ? 'sp-chip-active' : ''}">
              ${c.label}
            </button>
          `).join('')}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select id="filterCat" onchange="applyFilters()" class="form-input" aria-label="Filter by category">
            <option value="" ${!filterCat ? 'selected' : ''}>All Categories</option>
            <option value="SC" ${filterCat==='SC'?'selected':''}>SC</option>
            <option value="OBC" ${filterCat==='OBC'?'selected':''}>OBC</option>
            <option value="ST" ${filterCat==='ST'?'selected':''}>ST</option>
            <option value="General" ${filterCat==='General'?'selected':''}>General / EWS</option>
            <option value="All" ${filterCat==='All'?'selected':''}>Open to All</option>
          </select>
          <select id="filterEdu" onchange="applyFilters()" class="form-input" aria-label="Filter by education level">
            <option value="" ${!filterEdu ? 'selected' : ''}>All Education Levels</option>
            <option value="Undergraduate" ${filterEdu==='Undergraduate'?'selected':''}>Undergraduate</option>
            <option value="Postgraduate" ${filterEdu==='Postgraduate'?'selected':''}>Postgraduate</option>
            <option value="Diploma" ${filterEdu==='Diploma'?'selected':''}>Diploma</option>
          </select>
          <select id="filterState" onchange="applyFilters()" class="form-input" aria-label="Filter by state">
            <option value="" ${!filterState ? 'selected' : ''}>All States & UTs (36)</option>
            <option value="All India" ${filterState==='All India'?'selected':''}>All India (Central)</option>
            ${APP_DATA.allStates.map(st => `<option value="${st}" ${filterState===st?'selected':''}>${st}</option>`).join('')}
          </select>
        </div>
      </form>

      ${(q || filterCat || filterEdu || filterState || chip !== 'all') ? `
        <div class="mt-3 pt-2.5 border-t sp-divider flex items-center flex-wrap gap-2 text-xs sp-text-muted">
          <span class="font-semibold">Active:</span>
          ${chip !== 'all' ? `<span class="sp-chip sp-chip-active">${chip}</span>` : ''}
          ${q ? `<span class="sp-chip">"${q}"</span>` : ''}
          ${filterCat ? `<span class="sp-chip">${filterCat}</span>` : ''}
          ${filterEdu ? `<span class="sp-chip">${filterEdu}</span>` : ''}
          ${filterState ? `<span class="sp-chip">${filterState}</span>` : ''}
          <button onclick="AppState.navigate('schemes')" class="text-red-600 dark:text-red-400 font-semibold hover:underline ml-auto">Clear all</button>
        </div>
      ` : ''}
    </div>

    <div class="text-xs font-semibold sp-text-muted mb-3">${schemes.length} scholarship scheme${schemes.length !== 1 ? 's' : ''} found</div>

    <!-- Scheme cards -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
      ${schemes.length === 0 ? `
        <div class="sp-card p-8 text-center lg:col-span-2">
          <div class="text-3xl mb-2">🔍</div>
          <div class="font-bold sp-text-primary">No schemes match your filters</div>
          <div class="text-xs sp-text-muted mt-1 mb-3">Try clearing one or more filters to explore all Indian state & central schemes.</div>
          <button onclick="AppState.navigate('schemes')" class="btn-outline text-xs px-4 py-2">Reset filters</button>
        </div>
      ` : schemes.map(s => renderSchemeCard(s, user)).join('')}
    </div>
  </div>`;
}

function renderSchemeCard(s, user) {
  const isSaved = (user.savedSchemes || []).includes(s.id);
  const hasReminder = (user.reminderSchemes || []).includes(s.id);
  return `
  <article class="sp-card sp-card-hover p-4 flex flex-col justify-between">
    <div>
      <div class="flex items-start justify-between gap-2 mb-2">
        <div class="flex items-center gap-1.5 flex-wrap">
          ${utils.deadlineBadge(s.deadline)}
          ${utils.categoryBadge(s.category)}
          <span class="text-[11px] font-medium sp-text-muted bg-warm-100 dark:bg-navy-800 px-2 py-0.5 rounded-full">${s.state}</span>
        </div>
        <div class="flex items-center gap-1 flex-shrink-0">
          <button type="button" onclick="toggleReminder('${s.id}', event)"
            title="${hasReminder ? 'Deadline reminder on — click to turn off' : 'Set deadline reminder (opt-in)'}"
            aria-label="${hasReminder ? 'Turn off deadline reminder' : 'Set deadline reminder'}"
            class="p-1.5 rounded-lg border transition-colors ${hasReminder ? 'bg-saffron-50 border-saffron-200 text-saffron-600 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-300' : 'border-transparent sp-text-muted hover:bg-warm-100 dark:hover:bg-navy-800'}">
            ${icons.bell}
          </button>
          <button type="button" onclick="toggleSave('${s.id}', event)"
            title="${isSaved ? 'Remove from saved' : 'Save scheme'}"
            aria-label="${isSaved ? 'Remove from saved schemes' : 'Save scheme'}"
            class="p-1.5 rounded-lg border transition-colors ${isSaved ? 'bg-navy-50 border-navy-200 text-navy-800 dark:bg-amber-500/20 dark:border-amber-500/40 dark:text-amber-300' : 'border-transparent sp-text-muted hover:bg-warm-100 dark:hover:bg-navy-800'}">
            ${isSaved ? icons.bookmarkFilled : icons.bookmark}
          </button>
        </div>
      </div>

      <h3 class="font-bold sp-text-primary text-sm sm:text-base leading-snug mb-1.5 cursor-pointer hover:text-saffron-600 dark:hover:text-amber-400 transition-colors"
        onclick="AppState.navigate('scheme-detail', {id:'${s.id}'})">${s.name}</h3>

      <p class="text-xs sm:text-sm sp-text-secondary mb-3 leading-relaxed">${s.shortSummary}</p>

      <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs sp-text-muted mb-3">
        <span class="flex items-center gap-1">${icons.calendar} <strong class="sp-text-primary">${utils.formatDate(s.deadline)}</strong></span>
        <span class="flex items-center gap-1 text-forest-600 dark:text-emerald-400 font-semibold">${icons.award} ${s.amount}</span>
      </div>

      <div class="sp-card-muted p-2.5 mb-3">
        <div class="text-[11px] font-bold sp-text-secondary mb-1">Key eligibility points:</div>
        <ul class="space-y-0.5">
          ${s.eligibility.slice(0, 2).map(e => `<li class="text-xs sp-text-secondary flex items-start gap-1.5"><span class="text-forest-600 dark:text-emerald-400 font-bold flex-shrink-0">•</span><span>${e}</span></li>`).join('')}
          ${s.eligibility.length > 2 ? `<li class="text-[11px] font-semibold text-saffron-600 dark:text-amber-400 cursor-pointer hover:underline" onclick="AppState.navigate('scheme-detail', {id:'${s.id}'})">+${s.eligibility.length-2} more criteria…</li>` : ''}
        </ul>
      </div>
    </div>

    <div>
      <div class="text-[11px] sp-text-muted mb-3 flex items-center flex-wrap gap-1.5">
        <span class="inline-flex items-center gap-1">${icons.shield} ${s.source}</span>
        <span>· Checked ${utils.formatDate(s.lastChecked)}</span>
        <button type="button" onclick="reportOutdated('${s.id}')" class="text-saffron-600 dark:text-amber-400 hover:underline inline-flex items-center gap-0.5 ml-auto">${icons.flag} Report</button>
      </div>

      <div class="flex gap-1.5 flex-wrap">
        <button onclick="AppState.navigate('scheme-detail', {id:'${s.id}'})" class="btn-primary text-xs px-3 py-1.5">Details</button>
        <button onclick="AppState.navigate('eligibility', {id:'${s.id}'})" class="btn-outline text-xs px-3 py-1.5">Check Eligibility</button>
        <button onclick="AppState.navigate('doc-checklist', {id:'${s.id}'})" class="btn-outline text-xs px-3 py-1.5">Docs</button>
        <a href="${s.officialLink}" target="_blank" rel="noopener noreferrer" class="btn-secondary text-xs px-3 py-1.5 ml-auto">
          Official Portal ${icons.external}
        </a>
      </div>
    </div>
  </article>`;
}

// ============================================================
// SCHEME DETAIL PAGE
// ============================================================
function renderSchemeDetail(user, params) {
  const scheme = APP_DATA.getSchemeById(params.id);
  if (!scheme) return `<div class="p-6 text-red-600">Scheme not found.</div>`;
  const isSaved = (user.savedSchemes || []).includes(scheme.id);
  const hasReminder = (user.reminderSchemes || []).includes(scheme.id);
  const isTracked = (user.applications || []).some(a => a.schemeId === scheme.id);

  return `
  <div class="max-w-3xl mx-auto px-3 sm:px-5 py-5">
    <button onclick="AppState.navigate('schemes')" class="text-xs font-semibold text-navy-800 dark:text-amber-400 hover:underline mb-4 flex items-center gap-1">
      ← Back to Scholarship Directory
    </button>

    <!-- Demo notice -->
    <div class="bg-saffron-50 dark:bg-amber-950/40 border border-saffron-200 dark:border-amber-800/60 rounded-xl p-3 mb-4 text-xs text-saffron-700 dark:text-amber-300">
      <strong>⚠️ Demo data:</strong> Scheme details below are sample content for prototype testing. Always verify on the official portal before applying.
    </div>

    <!-- Header -->
    <div class="sp-card p-5 mb-4">
      <div class="flex items-start justify-between gap-3 mb-3">
        <div>
          <div class="flex items-center gap-1.5 flex-wrap mb-2">
            ${utils.deadlineBadge(scheme.deadline)}
            ${utils.categoryBadge(scheme.category)}
            <span class="text-[11px] font-semibold sp-text-muted bg-warm-100 dark:bg-navy-800 px-2.5 py-0.5 rounded-full">${scheme.type}</span>
            <span class="text-[11px] font-semibold sp-text-muted bg-warm-100 dark:bg-navy-800 px-2.5 py-0.5 rounded-full">${scheme.state}</span>
          </div>
          <h1 class="text-xl font-extrabold sp-text-primary leading-tight">${scheme.name}</h1>
        </div>
        <button onclick="toggleSave('${scheme.id}', event)" class="p-2 rounded-xl border sp-border ${isSaved ? 'bg-navy-50 text-navy-800 dark:bg-amber-500/20 dark:text-amber-300' : 'sp-text-muted'} flex-shrink-0" aria-label="Save scheme">
          ${isSaved ? icons.bookmarkFilled : icons.bookmark}
        </button>
      </div>
      <p class="text-sm sp-text-secondary leading-relaxed mb-4">${scheme.shortSummary}</p>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
        <div class="sp-card-muted p-3">
          <div class="text-[11px] sp-text-muted font-semibold mb-0.5">Benefit Amount</div>
          <div class="font-bold text-forest-600 dark:text-emerald-400 text-xs sm:text-sm">${scheme.amount}</div>
        </div>
        <div class="sp-card-muted p-3">
          <div class="text-[11px] sp-text-muted font-semibold mb-0.5">Application Deadline</div>
          <div class="font-bold sp-text-primary">${utils.formatDate(scheme.deadline)}</div>
          <div class="text-xs mt-0.5">${utils.daysLabel(scheme.deadline)}</div>
        </div>
        <div class="sp-card-muted p-3">
          <div class="text-[11px] sp-text-muted font-semibold mb-0.5">Education Level</div>
          <div class="font-bold sp-text-primary text-xs sm:text-sm">${scheme.educationLevel.join(', ')}</div>
        </div>
      </div>
    </div>

    <!-- Eligibility -->
    <div class="sp-card p-5 mb-4">
      <h2 class="font-bold sp-text-primary mb-3 flex items-center gap-2">${icons.checkCircle} Eligibility Criteria</h2>
      <ul class="space-y-2">
        ${scheme.eligibility.map(e => `
          <li class="flex items-start gap-2 text-sm">
            <span class="text-forest-600 dark:text-emerald-400 mt-0.5 flex-shrink-0">${icons.check}</span>
            <span class="sp-text-secondary">${e}</span>
          </li>
        `).join('')}
      </ul>
      <div class="mt-3 sp-card-muted p-3 text-xs sp-text-secondary">
        ${icons.info} Eligibility decisions are made solely by the scholarship authority. The guided check below provides non-official guidance only.
      </div>
      <button onclick="AppState.navigate('eligibility', {id:'${scheme.id}'})" class="mt-3 btn-primary text-sm px-4 py-2">
        Check My Likely Eligibility →
      </button>
    </div>

    <!-- Documents -->
    <div class="sp-card p-5 mb-4">
      <h2 class="font-bold sp-text-primary mb-3 flex items-center gap-2">${icons.doc} Required Documents</h2>
      <div class="space-y-2">
        ${scheme.documents.map(d => `
          <div class="flex items-start gap-3 p-2.5 rounded-xl border ${d.required ? 'bg-saffron-50/70 border-saffron-200 dark:bg-amber-950/30 dark:border-amber-800/50' : 'sp-card-muted'}">
            <span class="text-[11px] font-bold mt-0.5 flex-shrink-0 ${d.required ? 'text-saffron-700 dark:text-amber-300' : 'sp-text-muted'}">${d.required ? '★ Required' : 'Optional'}</span>
            <div>
              <div class="font-semibold text-sm sp-text-primary">${d.name}</div>
              <div class="text-xs sp-text-muted mt-0.5">${d.purpose}</div>
            </div>
          </div>
        `).join('')}
      </div>
      <button onclick="AppState.navigate('doc-checklist', {id:'${scheme.id}'})" class="mt-3 w-full btn-outline text-sm py-2.5">
        Go to Document Checklist & Readiness Tracker →
      </button>
    </div>

    <!-- Step-by-Step Preparation & Official Portal Handoff -->
    <div class="sp-card p-5 mb-4">
      <h2 class="font-bold sp-text-primary mb-3 flex items-center gap-2">${icons.shield} Step-by-Step Application Guide & Official Portal</h2>
      <ol class="space-y-2 text-xs sm:text-sm sp-text-secondary mb-4 list-decimal list-inside">
        <li>Verify your likely eligibility criteria above (guidance only).</li>
        <li>Gather and verify all required certificates in the <button onclick="AppState.navigate('doc-checklist', {id:'${scheme.id}'})" class="text-saffron-600 dark:text-amber-400 font-semibold hover:underline">Document Checklist</button>.</li>
        <li>Confirm your bank account is Aadhaar-seeded for Direct Benefit Transfer (DBT).</li>
        <li>Submit your official application directly on the government portal below.</li>
      </ol>
      <div class="text-xs sp-text-muted mb-3">
        <strong class="sp-text-primary">Official Source:</strong> ${scheme.source} · <strong class="sp-text-primary">Last checked:</strong> ${utils.formatDate(scheme.lastChecked)}
      </div>
      <div class="bg-saffron-50 dark:bg-amber-950/40 border border-saffron-200 dark:border-amber-800/60 rounded-xl p-2.5 text-xs text-saffron-700 dark:text-amber-300 mb-3">
        ${icons.info} Applications are <strong>not</strong> submitted inside ScholarPath. Clicking below opens the official external portal.
      </div>
      <div class="flex flex-col sm:flex-row gap-2">
        <a href="${scheme.officialLink}" target="_blank" rel="noopener noreferrer"
          class="btn-forest flex-1 py-3 text-sm font-bold">
          Open Official Application Portal ${icons.external}
        </a>
        ${!isTracked ? `
          <button onclick="trackSchemeApplication('${scheme.id}')" class="btn-outline py-3 px-4 text-xs sm:text-sm">
            + Track Preparation
          </button>
        ` : `
          <button onclick="AppState.navigate('my-applications')" class="btn-secondary py-3 px-4 text-xs sm:text-sm">
            ✓ Tracked in Applications
          </button>
        `}
      </div>
      <button onclick="reportOutdated('${scheme.id}')" class="mt-3 w-full text-xs text-saffron-600 dark:text-amber-400 hover:underline flex items-center justify-center gap-1">
        ${icons.flag} Report outdated or incorrect scheme information
      </button>
    </div>

    <!-- Save & reminder -->
    <div class="sp-card p-4">
      <div class="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div class="font-bold sp-text-primary text-sm">${isSaved ? '📌 Saved to your list' : 'Save this scheme'}</div>
          <div class="text-xs sp-text-muted">Keep it bookmarked and opt into demo deadline reminders</div>
        </div>
        <div class="flex gap-2">
          <button onclick="toggleSave('${scheme.id}', event)" class="${isSaved ? 'btn-secondary' : 'btn-primary'} text-xs px-3 py-2">
            ${isSaved ? 'Remove Save' : 'Save Scheme'}
          </button>
          <button onclick="toggleReminder('${scheme.id}')" class="btn-outline text-xs px-3 py-2">
            ${hasReminder ? '🔔 Reminder On' : '🔕 Set Reminder'}
          </button>
        </div>
      </div>
    </div>
  </div>`;
}

// ============================================================
// ELIGIBILITY CHECK
// ============================================================
function renderEligibilityCheck(user, params) {
  const scheme = APP_DATA.getSchemeById(params.id || 's1');
  if (!scheme) return `<div class="p-6 text-red-600">Scheme not found.</div>`;

  return `
  <div class="max-w-2xl mx-auto px-3 sm:px-5 py-5">
    <button onclick="AppState.navigate('scheme-detail', {id:'${scheme.id}'})" class="text-xs font-semibold text-navy-800 dark:text-amber-400 hover:underline mb-4 flex items-center gap-1">
      ← Back to Scheme Details
    </button>

    <div class="bg-navy-50 dark:bg-navy-900 border border-navy-200 dark:border-navy-700 rounded-xl p-3.5 mb-4 text-xs sp-text-secondary">
      <strong class="sp-text-primary">Guidance only:</strong> This check compares your inputs against the scheme's published criteria. The official scholarship authority makes the final eligibility decision.
    </div>

    <div class="mb-4">
      <h1 class="text-xl font-extrabold sp-text-primary mb-2">Check Likely Eligibility</h1>
      <label class="block text-xs font-semibold sp-text-muted mb-1" for="eligSchemeSwitch">Checking scheme:</label>
      <select id="eligSchemeSwitch" onchange="AppState.navigate('eligibility', {id: this.value})" class="form-input">
        ${APP_DATA.schemes.map(sc => `<option value="${sc.id}" ${sc.id===scheme.id?'selected':''}>${sc.name} (${sc.state})</option>`).join('')}
      </select>
    </div>

    <form onsubmit="checkEligibility(event, '${scheme.id}')">
      <div class="space-y-3.5">
        <!-- Category -->
        <div class="sp-card p-4">
          <label class="block font-bold sp-text-primary mb-2 text-sm">What is your social category?</label>
          <select name="category" required class="form-input">
            <option value="">— Select —</option>
            <option value="SC" ${user.category==='SC'?'selected':''}>SC (Scheduled Caste)</option>
            <option value="ST" ${user.category==='ST'?'selected':''}>ST (Scheduled Tribe)</option>
            <option value="OBC" ${user.category==='OBC'?'selected':''}>OBC (Other Backward Class)</option>
            <option value="General" ${user.category==='General'?'selected':''}>General / Open / EWS</option>
          </select>
        </div>

        <!-- Gender -->
        <div class="sp-card p-4">
          <label class="block font-bold sp-text-primary mb-2 text-sm">Gender</label>
          <div class="flex gap-4 flex-wrap">
            ${['Female', 'Male', 'Other'].map(g => `
              <label class="flex items-center gap-2 text-sm sp-text-secondary cursor-pointer">
                <input type="radio" name="gender" value="${g}" ${user.gender===g?'checked':''} class="accent-amber-600"> ${g}
              </label>
            `).join('')}
          </div>
        </div>

        <!-- Annual income -->
        <div class="sp-card p-4">
          <label class="block font-bold sp-text-primary mb-2 text-sm">Annual family income (₹)</label>
          <input type="number" name="income" value="${user.annualIncome || ''}" min="0" required class="form-input" placeholder="e.g. 180000" />
          <p class="text-xs sp-text-muted mt-1">Combined annual income from all family sources</p>
        </div>

        <!-- Education level -->
        <div class="sp-card p-4">
          <label class="block font-bold sp-text-primary mb-2 text-sm">Current education level</label>
          <select name="eduLevel" required class="form-input">
            <option value="">— Select —</option>
            <option value="Undergraduate" selected>Undergraduate (B.Tech / B.Sc / B.Com / etc.)</option>
            <option value="Postgraduate">Postgraduate (M.Tech / M.Sc / etc.)</option>
            <option value="Diploma">Diploma</option>
          </select>
        </div>

        <!-- State -->
        <div class="sp-card p-4">
          <label class="block font-bold sp-text-primary mb-2 text-sm">State of domicile</label>
          <select name="state" required class="form-input">
            <option value="">— Select Your State of Domicile —</option>
            ${APP_DATA.allStates.map(st => `<option value="${st}" ${user.state===st?'selected':''}>${st}</option>`).join('')}
          </select>
        </div>

        <!-- CGPA -->
        <div class="sp-card p-4">
          <label class="block font-bold sp-text-primary mb-2 text-sm">CGPA / Percentage in last exam</label>
          <input type="number" name="cgpa" value="${user.cgpa || ''}" min="0" max="100" step="0.01" required class="form-input" placeholder="e.g. 8.4 (CGPA) or 78 (%)" />
          <p class="text-xs sp-text-muted mt-1">Enter CGPA on 10-point scale or percentage</p>
        </div>

        ${scheme.id === 's3' ? `
          <div class="sp-card p-4">
            <label class="block font-bold sp-text-primary mb-2 text-sm">Is your course AICTE-approved?</label>
            <div class="flex gap-4">
              ${['Yes', 'No', 'Not sure'].map(v => `
                <label class="flex items-center gap-2 text-sm sp-text-secondary cursor-pointer">
                  <input type="radio" name="aicte" value="${v}" class="accent-amber-600"> ${v}
                </label>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>

      <button type="submit" class="mt-5 w-full btn-primary py-3 font-bold text-sm">
        Check Likely Eligibility →
      </button>
    </form>
  </div>`;
}

function renderEligibilityResult(user, params) {
  const scheme = APP_DATA.getSchemeById(params.id || 's1');
  const answers = params.answers || {};
  if (!scheme) return `<div class="p-6 text-red-600">Scheme not found.</div>`;

  const checks = [];

  // Category check
  const catReq = scheme.category || ['All'];
  if (catReq.includes('All')) {
    checks.push({ criterion: 'Social category', result: 'match', note: `This scheme is open to all categories. Your category (${answers.category || 'selected'}) is eligible.` });
  } else if (catReq.includes(answers.category)) {
    checks.push({ criterion: 'Social category', result: 'match', note: `Your category (${answers.category}) matches the scheme requirements (${catReq.join(', ')}).` });
  } else {
    checks.push({ criterion: 'Social category', result: 'nomatch', note: `This scheme is designated for ${catReq.join(' or ')} category. You selected ${answers.category}.` });
  }

  // Gender check
  if (scheme.id === 's3' || scheme.id === 'st_tn1' || scheme.id === 'st_hp1') {
    if (answers.gender === 'Female') {
      checks.push({ criterion: 'Gender requirement', result: 'match', note: 'This scheme supports female students, matching your response.' });
    } else {
      checks.push({ criterion: 'Gender requirement', result: 'nomatch', note: 'This scheme is designated for female students only.' });
    }
  }

  // Income check
  const incomeLimit = scheme.id === 's1' ? 250000 : 800000;
  const income = Number(answers.income);
  if (!income && income !== 0) {
    checks.push({ criterion: 'Annual family income', result: 'check', note: 'Income not provided. Confirm you hold a valid income certificate within the scheme threshold.' });
  } else if (income <= incomeLimit) {
    checks.push({ criterion: 'Annual family income', result: 'match', note: `Your income (₹${income.toLocaleString('en-IN')}) appears within the typical ₹${incomeLimit.toLocaleString('en-IN')} ceiling.` });
  } else {
    checks.push({ criterion: 'Annual family income', result: 'nomatch', note: `Your income (₹${income.toLocaleString('en-IN')}) exceeds the ₹${incomeLimit.toLocaleString('en-IN')} threshold.` });
  }

  // Education level
  const eduMatch = scheme.educationLevel.includes(answers.eduLevel);
  if (eduMatch) {
    checks.push({ criterion: 'Education level', result: 'match', note: `${answers.eduLevel} is covered by this scheme.` });
  } else {
    checks.push({ criterion: 'Education level', result: 'nomatch', note: `This scheme covers: ${scheme.educationLevel.join(', ')}. Your level (${answers.eduLevel}) may not be covered.` });
  }

  // State check
  if (scheme.state === 'All India') {
    checks.push({ criterion: 'State / domicile', result: 'match', note: `This is an All India scheme — your domicile state (${answers.state}) is eligible.` });
  } else if (answers.state === scheme.state) {
    checks.push({ criterion: 'State / domicile', result: 'match', note: `Your domicile state (${answers.state}) matches the scheme requirement.` });
  } else {
    checks.push({ criterion: 'State / domicile', result: 'nomatch', note: `This state scheme requires ${scheme.state} domicile. You selected ${answers.state}.` });
  }

  // Marks check
  const cgpa = Number(answers.cgpa);
  if (cgpa >= 6.0 || (cgpa >= 50 && cgpa <= 100)) {
    checks.push({ criterion: 'Academic marks / CGPA', result: 'match', note: `Your score (${cgpa}) appears to meet typical minimum academic requirements.` });
  } else if (!cgpa) {
    checks.push({ criterion: 'Academic marks / CGPA', result: 'check', note: 'Marks not provided. Confirm the exact academic threshold on the official portal.' });
  } else {
    checks.push({ criterion: 'Academic marks / CGPA', result: 'check', note: `Your marks (${cgpa}) may need confirmation against the official cut-off.` });
  }

  const matches = checks.filter(c => c.result === 'match').length;
  const checkItems = checks.filter(c => c.result === 'check').length;
  const noMatches = checks.filter(c => c.result === 'nomatch').length;

  let overallState, overallLabel, bannerClass;
  if (noMatches > 0) {
    overallState = 'nomatch';
    overallLabel = 'May not match';
    bannerClass = 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-800 dark:text-red-200';
  } else if (checkItems > 0) {
    overallState = 'check';
    overallLabel = 'Check these criteria';
    bannerClass = 'bg-saffron-50 border-saffron-200 text-saffron-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200';
  } else {
    overallState = 'match';
    overallLabel = 'Likely match';
    bannerClass = 'bg-forest-50 border-forest-200 text-forest-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200';
  }

  return `
  <div class="max-w-2xl mx-auto px-3 sm:px-5 py-5">
    <button onclick="AppState.navigate('eligibility', {id:'${scheme.id}'})" class="text-xs font-semibold text-navy-800 dark:text-amber-400 hover:underline mb-4 flex items-center gap-1">
      ← Redo questionnaire
    </button>

    <!-- Result banner -->
    <div class="border-2 rounded-2xl p-5 mb-4 text-center ${bannerClass}">
      <div class="text-3xl mb-1.5">${overallState === 'match' ? '✅' : overallState === 'check' ? '⚠️' : '❌'}</div>
      <h2 class="text-2xl font-extrabold mb-1">${overallLabel}</h2>
      <p class="text-sm font-medium opacity-90">${scheme.name}</p>
      <div class="mt-3 flex justify-center flex-wrap gap-4 text-xs font-bold">
        <span>${matches} criteria match</span>
        ${checkItems > 0 ? `<span>${checkItems} to confirm</span>` : ''}
        ${noMatches > 0 ? `<span>${noMatches} may not match</span>` : ''}
      </div>
    </div>

    <!-- Official disclaimer -->
    <div class="sp-card-muted p-3 mb-4 text-xs sp-text-secondary">
      <strong class="sp-text-primary">Guidance only:</strong> This assessment is based on your self-reported answers and sample scheme criteria. The official scholarship authority makes the final eligibility decision.
    </div>

    <!-- Detailed breakdown -->
    <div class="space-y-2.5 mb-5">
      ${checks.map(c => `
        <div class="sp-card p-4">
          <div class="flex items-start gap-3">
            <span class="mt-0.5 ${c.result==='match'?'text-forest-600 dark:text-emerald-400':c.result==='check'?'text-saffron-600 dark:text-amber-400':'text-red-600 dark:text-red-400'} flex-shrink-0">
              ${c.result==='match' ? icons.checkCircle : c.result==='check' ? icons.info : icons.xCircle}
            </span>
            <div class="flex-1 min-w-0">
              <div class="font-bold text-sm sp-text-primary">${c.criterion}</div>
              <div class="text-xs sm:text-sm sp-text-secondary mt-0.5">${c.note}</div>
            </div>
            <span class="flex-shrink-0">${utils.eligibilityBadge(c.result)}</span>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Next Actions -->
    <div class="sp-card p-4">
      <h3 class="font-bold sp-text-primary mb-3 text-sm">Next steps in your journey</h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button onclick="AppState.navigate('doc-checklist', {id:'${scheme.id}'})" class="btn-primary text-xs sm:text-sm py-2.5">
          Prepare Documents →
        </button>
        <a href="${scheme.officialLink}" target="_blank" rel="noopener noreferrer" class="btn-forest text-xs sm:text-sm py-2.5">
          Open Official Portal ${icons.external}
        </a>
        <button onclick="toggleSave('${scheme.id}', event)" class="btn-outline text-xs py-2.5">
          ${(user.savedSchemes||[]).includes(scheme.id) ? '✓ Saved (Click to remove)' : '+ Save Scheme'}
        </button>
        <button onclick="toggleReminder('${scheme.id}', event)" class="btn-outline text-xs py-2.5">
          ${(user.reminderSchemes||[]).includes(scheme.id) ? '🔔 Reminder On' : '🔕 Set Deadline Reminder'}
        </button>
      </div>
    </div>
  </div>`;
}

// ============================================================
// DOCUMENT CHECKLIST
// ============================================================
function renderDocChecklist(user, params) {
  const scheme = APP_DATA.getSchemeById(params.id || 's1');
  if (!scheme) return `<div class="p-6 text-red-600">Scheme not found.</div>`;
  const docs = user.documents || {};

  const readyCount = scheme.documents.filter(d => docs[d.key]).length;
  const reqCount = scheme.documents.filter(d => d.required).length;
  const readyReq = scheme.documents.filter(d => d.required && docs[d.key]).length;
  const pct = Math.round((readyCount / scheme.documents.length) * 100);

  return `
  <div class="max-w-2xl mx-auto px-3 sm:px-5 py-5">
    <button onclick="AppState.navigate('scheme-detail', {id:'${scheme.id}'})" class="text-xs font-semibold text-navy-800 dark:text-amber-400 hover:underline mb-4 flex items-center gap-1">
      ← Back to Scheme Details
    </button>

    <!-- Privacy notice -->
    <div class="sp-card-muted p-3.5 mb-4 text-xs sp-text-secondary">
      <strong class="sp-text-primary">${icons.shield} Privacy & consent:</strong> Document readiness and simulated uploads stay in this local demo session only. No real files are uploaded or exposed.
    </div>

    <div class="mb-4">
      <h1 class="text-xl font-extrabold sp-text-primary mb-1">Document Checklist</h1>
      <label class="block text-xs font-semibold sp-text-muted mb-1" for="docSchemeSwitch">Checklist for scheme:</label>
      <select id="docSchemeSwitch" onchange="AppState.navigate('doc-checklist', {id: this.value})" class="form-input">
        ${APP_DATA.schemes.map(sc => `<option value="${sc.id}" ${sc.id===scheme.id?'selected':''}>${sc.name} (${sc.state})</option>`).join('')}
      </select>
    </div>

    <!-- Progress -->
    <div class="sp-card p-4 mb-4">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-bold sp-text-primary">Readiness tracker</span>
        <span class="text-sm font-extrabold text-forest-600 dark:text-emerald-400">${pct}%</span>
      </div>
      <div class="w-full bg-warm-200 dark:bg-navy-800 rounded-full h-2.5 mb-2 overflow-hidden">
        <div class="bg-forest-600 dark:bg-emerald-400 h-2.5 rounded-full transition-all" style="width: ${pct}%"></div>
      </div>
      <div class="flex justify-between text-xs sp-text-muted">
        <span class="text-forest-600 dark:text-emerald-400 font-semibold">${readyCount}/${scheme.documents.length} total items ready</span>
        <span class="text-saffron-600 dark:text-amber-400 font-semibold">${readyReq}/${reqCount} required ready</span>
      </div>
    </div>

    <!-- Document list -->
    <div class="space-y-3 mb-4">
      ${scheme.documents.map(doc => {
        const isReady = !!docs[doc.key];
        return `
        <div class="sp-card p-4">
          <div class="flex items-start gap-3">
            <button type="button" onclick="toggleDocReady('${doc.key}')"
              aria-label="Toggle ${doc.name} ready status"
              class="w-6 h-6 mt-0.5 flex-shrink-0 rounded-md border-2 ${isReady ? 'bg-forest-600 border-forest-600 text-white dark:bg-emerald-500 dark:border-emerald-500 dark:text-navy-950' : 'border-warm-300 dark:border-navy-600 hover:border-saffron-500'} flex items-center justify-center transition-colors">
              ${isReady ? `<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>` : ''}
            </button>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-bold text-sm sp-text-primary">${doc.name}</span>
                <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full ${doc.required ? 'bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800' : 'sp-card-muted sp-text-muted'}">${doc.required ? '★ Required' : 'Optional'}</span>
                ${isReady ? `<span class="text-[11px] font-semibold bg-forest-50 text-forest-700 dark:bg-emerald-950/60 dark:text-emerald-300 px-2 py-0.5 rounded-full">✓ Ready</span>` : ''}
              </div>
              <p class="text-xs sp-text-muted mt-1">${doc.purpose}</p>
              <div class="mt-2.5">
                ${isReady ? `
                  <div class="flex items-center justify-between text-xs text-forest-700 dark:text-emerald-300 bg-forest-50 dark:bg-emerald-950/40 border border-forest-200 dark:border-emerald-800/50 rounded-lg px-2.5 py-1.5">
                    <span class="flex items-center gap-1.5">${icons.checkCircle} Demo: marked as ready</span>
                    <button type="button" onclick="toggleDocReady('${doc.key}')" class="text-red-600 dark:text-red-400 font-semibold hover:underline">Mark unready</button>
                  </div>
                ` : `
                  <label class="border-2 border-dashed sp-border rounded-lg p-2.5 text-center hover:border-saffron-500 transition-colors cursor-pointer text-xs sp-text-muted hover:sp-text-primary flex items-center justify-center gap-1.5">
                    ${icons.upload}
                    <span>Simulate upload (demo only — no file stored)</span>
                    <input type="file" class="hidden" onchange="simulateUpload('${doc.key}', this)" />
                  </label>
                `}
              </div>
            </div>
          </div>
        </div>`;
      }).join('')}
    </div>

    ${readyReq >= reqCount ? `
      <div class="bg-forest-50 dark:bg-emerald-950/40 border border-forest-200 dark:border-emerald-800 rounded-xl p-4 mb-4">
        <div class="text-forest-700 dark:text-emerald-300 font-bold mb-1">✅ Required documents ready</div>
        <p class="text-xs sm:text-sm text-forest-700 dark:text-emerald-200">You have marked all required items ready. Proceed to the official portal to submit your application.</p>
      </div>
    ` : `
      <div class="bg-saffron-50 dark:bg-amber-950/40 border border-saffron-200 dark:border-amber-800 rounded-xl p-4 mb-4">
        <div class="text-saffron-700 dark:text-amber-300 font-bold mb-1">⚠️ ${reqCount - readyReq} required document${reqCount-readyReq>1?'s':''} remaining</div>
        <p class="text-xs sm:text-sm text-saffron-700 dark:text-amber-200">Check off items as you gather them, then continue to the official portal.</p>
      </div>
    `}

    <a href="${scheme.officialLink}" target="_blank" rel="noopener noreferrer" class="btn-forest w-full py-3 text-sm font-bold">
      Apply on Official Portal ${icons.external}
    </a>
  </div>`;
}

// ============================================================
// SAVED SCHEMES
// ============================================================
function renderSavedSchemes(user) {
  const saved = (user.savedSchemes || []).map(id => APP_DATA.getSchemeById(id)).filter(Boolean);

  return `
  <div class="max-w-4xl mx-auto px-3 sm:px-5 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold sp-text-primary">Saved Schemes & Reminders</h1>
      <p class="text-xs sm:text-sm sp-text-muted mt-0.5">Manage bookmarked scholarships and opt-in deadline reminders</p>
    </div>

    ${saved.length === 0 ? `
      <div class="sp-card p-10 text-center">
        <div class="text-4xl mb-3">📌</div>
        <h2 class="font-bold sp-text-primary mb-2">No saved schemes yet</h2>
        <p class="text-xs sm:text-sm sp-text-muted mb-4">Browse scholarships and click the bookmark icon to track them here.</p>
        <button onclick="AppState.navigate('schemes')" class="btn-primary px-5 py-2 text-sm">Browse Schemes →</button>
      </div>
    ` : `
      <div class="space-y-3.5">
        ${saved.map(s => {
          const hasReminder = (user.reminderSchemes || []).includes(s.id);
          return `
          <div class="sp-card p-4">
            <div class="flex items-start justify-between gap-2 mb-2">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap mb-1">
                  ${utils.deadlineBadge(s.deadline)}
                  ${utils.categoryBadge(s.category)}
                  <span class="text-[11px] sp-text-muted bg-warm-100 dark:bg-navy-800 px-2 py-0.5 rounded-full">${s.state}</span>
                </div>
                <h3 class="font-bold sp-text-primary text-sm sm:text-base">${s.name}</h3>
              </div>
              <button onclick="toggleSave('${s.id}', event)" class="p-1.5 rounded-lg text-navy-800 dark:text-amber-300" aria-label="Remove save">${icons.bookmarkFilled}</button>
            </div>
            <p class="text-xs sm:text-sm sp-text-secondary mb-3 leading-relaxed">${s.shortSummary}</p>
            <div class="flex items-center gap-4 text-xs sp-text-muted mb-3">
              <span>${icons.calendar} ${utils.formatDate(s.deadline)}</span>
              ${utils.daysLabel(s.deadline)}
            </div>
            <!-- Reminder toggle -->
            <div class="flex items-center justify-between sp-card-muted px-3 py-2 mb-3">
              <div class="text-xs sp-text-secondary">
                ${hasReminder ? '🔔 Deadline reminder: <strong>ON</strong>' : '🔕 Deadline reminder: <strong>OFF</strong>'}
                <span class="sp-text-muted ml-1">(opt-in demo)</span>
              </div>
              <button onclick="toggleReminder('${s.id}')" class="text-xs font-bold text-saffron-600 dark:text-amber-400 hover:underline">
                ${hasReminder ? 'Turn off' : 'Turn on'}
              </button>
            </div>
            <div class="flex gap-2 flex-wrap">
              <button onclick="AppState.navigate('scheme-detail', {id:'${s.id}'})" class="btn-primary text-xs px-3 py-1.5">View Details</button>
              <button onclick="AppState.navigate('eligibility', {id:'${s.id}'})" class="btn-outline text-xs px-3 py-1.5">Check Eligibility</button>
              <button onclick="AppState.navigate('doc-checklist', {id:'${s.id}'})" class="btn-outline text-xs px-3 py-1.5">Doc Checklist</button>
              <a href="${s.officialLink}" target="_blank" rel="noopener noreferrer" class="btn-secondary text-xs px-3 py-1.5 ml-auto">
                Official Portal ${icons.external}
              </a>
            </div>
          </div>`;
        }).join('')}
      </div>
    `}
  </div>`;
}

// ============================================================
// COLLEGE SCHOLARSHIP APPLY & CONSENT SCREEN
// ============================================================
function renderCollegeScholarshipApply(user, params) {
  const cs = APP_DATA.collegeScholarships.find(c => c.id === params.id) || APP_DATA.collegeScholarships[0];
  if (!cs) return `<div class="p-6 text-red-600">College scholarship not found.</div>`;

  const existingApp = (cs.applicants || []).find(a =>
    a.studentId === user.id || (a.email && user.email && a.email.toLowerCase() === user.email.toLowerCase())
  );
  const preview = utils.computeCollegeScore(user, cs);

  return `
  <div class="max-w-3xl mx-auto px-3 sm:px-5 py-5">
    <button onclick="AppState.navigate('student-dashboard')" class="text-xs font-semibold text-navy-800 dark:text-amber-400 hover:underline mb-4 flex items-center gap-1">
      ← Back to Dashboard
    </button>

    <div class="sp-card p-5 mb-4">
      <div class="flex items-center gap-2 flex-wrap mb-2">
        ${utils.deadlineBadge(cs.deadline)}
        <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-navy-50 text-navy-800 border border-navy-200 dark:bg-navy-800 dark:text-navy-100 dark:border-navy-600">${cs.college}</span>
        ${existingApp ? utils.statusBadge(existingApp.status) : ''}
      </div>
      <h1 class="text-xl font-extrabold sp-text-primary mb-1">${cs.name}</h1>
      <p class="text-xs sm:text-sm sp-text-secondary mb-4">${cs.description}</p>
      <div class="grid grid-cols-3 gap-2.5 text-xs sm:text-sm">
        <div class="sp-card-muted p-2.5">
          <div class="text-[11px] sp-text-muted">Award</div>
          <div class="font-bold text-forest-600 dark:text-emerald-400">${cs.amount}</div>
        </div>
        <div class="sp-card-muted p-2.5">
          <div class="text-[11px] sp-text-muted">Seats</div>
          <div class="font-bold sp-text-primary">${cs.seats}</div>
        </div>
        <div class="sp-card-muted p-2.5">
          <div class="text-[11px] sp-text-muted">Deadline</div>
          <div class="font-bold sp-text-primary">${utils.formatDate(cs.deadline)}</div>
        </div>
      </div>
    </div>

    <!-- Transparent criteria & estimated score -->
    <div class="sp-card p-5 mb-4">
      <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
        <h2 class="font-bold text-sm sp-text-primary">Published College Criteria & Score Estimate</h2>
        <span class="text-xs font-extrabold px-2.5 py-1 rounded-full bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800">
          Estimated Score: ${preview.total} / 100
        </span>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3">
        ${Object.entries(cs.criteria).map(([k, cr]) => `
          <div class="sp-card-muted p-2.5">
            <div class="text-[11px] sp-text-muted leading-tight">${cr.label.split('(')[0].trim()}</div>
            <div class="font-extrabold text-sm sp-text-primary mt-0.5">${preview.scores[k]} <span class="text-xs font-normal sp-text-muted">/ ${cr.weight}</span></div>
            <div class="text-[10px] sp-text-secondary mt-0.5">Weight: ${cr.weight}%</div>
          </div>
        `).join('')}
      </div>
      <p class="text-[11px] sp-text-muted">
        Estimated scores follow the published college weights and help explain how faculty review applications. Faculty make the final selection with a written reason.
      </p>
    </div>

    <!-- Profile details preview -->
    <div class="sp-card p-5 mb-4">
      <div class="flex items-center justify-between gap-2 mb-3">
        <h2 class="font-bold text-sm sp-text-primary">Your Details to Share</h2>
        <button type="button" onclick="openEditProfileFromApp()" class="btn-outline text-xs px-3 py-1.5">Edit My Profile</button>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
        ${[
          { label: 'Name', value: user.name },
          { label: 'Course & Year', value: `${user.course || 'UG'} · Yr ${user.year || 1}` },
          { label: 'CGPA', value: user.cgpa || 'N/A' },
          { label: 'Attendance', value: `${user.attendance || 0}%` },
          { label: 'Annual Income', value: `₹${(user.annualIncome||0).toLocaleString('en-IN')}` },
          { label: 'Achievements', value: `${(user.achievements||[]).length} listed` }
        ].map(f => `
          <div class="sp-card-muted p-2.5">
            <div class="text-[10px] sp-text-muted">${f.label}</div>
            <div class="font-bold sp-text-primary mt-0.5 truncate">${f.value}</div>
          </div>
        `).join('')}
      </div>
    </div>

    ${existingApp ? `
      <div class="sp-card p-5 border-l-4 border-l-forest-600">
        <div class="flex items-center justify-between gap-2 mb-2">
          <h2 class="font-bold text-sm sp-text-primary">Application Submitted</h2>
          ${utils.statusBadge(existingApp.status)}
        </div>
        <p class="text-xs sp-text-secondary mb-2">
          Applied on ${utils.formatDate(existingApp.applied)} · Recorded score: <strong>${existingApp.total}/100</strong>
        </p>
        ${existingApp.reason ? `
          <div class="bg-forest-50 dark:bg-emerald-950/40 border border-forest-200 dark:border-emerald-800 rounded-xl p-3 text-xs text-forest-700 dark:text-emerald-200 mb-3">
            <strong>Faculty selection reason:</strong> ${existingApp.reason}
          </div>
        ` : ''}
        <button onclick="AppState.navigate('my-applications')" class="btn-primary text-xs px-4 py-2">View in My Applications →</button>
      </div>
    ` : `
      <form onsubmit="submitCollegeApplication(event, '${cs.id}')" class="sp-card p-5">
        <h2 class="font-bold text-sm sp-text-primary mb-3">Consent & Submit Application</h2>
        <div class="mb-3">
          <label class="block text-xs font-semibold sp-text-secondary mb-1" for="collegeApplicantNote">Short statement for scholarship committee (optional)</label>
          <textarea id="collegeApplicantNote" name="note" rows="2" placeholder="Briefly describe your academic goals or financial need..." class="form-input"></textarea>
        </div>
        <label class="flex items-start gap-2.5 p-3 rounded-xl sp-card-muted mb-4 cursor-pointer text-xs sp-text-secondary">
          <input type="checkbox" id="collegeConsentCheck" required class="accent-amber-600 w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>I give explicit consent to share my profile details, academic metrics, financial need info, and document readiness with the authorized <strong>${cs.college}</strong> scholarship coordinator for reviewing this application.</span>
        </label>
        <button type="submit" class="btn-forest w-full py-3 text-sm font-bold">
          Submit College Scholarship Application →
        </button>
      </form>
    `}
  </div>`;
}

// ============================================================
// MY APPLICATIONS
// ============================================================
function renderMyApplications(user) {
  const apps = user.applications || [];
  const stepLabels = { preparing: 1, applied: 1, shortlisted: 2, selected: 3, declined: 0 };
  const steps = ['Applied / Preparing', 'Shortlisted', 'Selected'];

  const myCollegeApps = APP_DATA.collegeScholarships.map(cs => {
    const entry = (cs.applicants || []).find(a =>
      a.studentId === user.id || (a.email && user.email && a.email.toLowerCase() === user.email.toLowerCase())
    );
    return { cs, entry };
  });

  return `
  <div class="max-w-3xl mx-auto px-3 sm:px-5 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold sp-text-primary">My Applications</h1>
      <p class="text-xs sm:text-sm sp-text-muted mt-0.5">College scholarship applications & government scheme preparation — demo data</p>
    </div>

    <!-- COLLEGE SCHOLARSHIPS -->
    <section class="mb-6">
      <div class="flex items-center justify-between mb-3">
        <h2 class="font-bold text-sm sm:text-base sp-text-primary flex items-center gap-2">${icons.award} College Scholarships</h2>
        <span class="text-xs sp-text-muted">${myCollegeApps.filter(x => x.entry).length} applied</span>
      </div>

      ${myCollegeApps.map(({ cs, entry }) => {
        if (!entry) {
          return `
          <div class="sp-card p-4 mb-3 flex items-center justify-between gap-3 flex-wrap">
            <div class="min-w-0">
              <div class="font-bold text-sm sp-text-primary">${cs.name}</div>
              <div class="text-xs sp-text-muted">${cs.college} · ${cs.amount} · Deadline: ${utils.formatDate(cs.deadline)}</div>
            </div>
            <button onclick="AppState.navigate('college-apply', {id:'${cs.id}'})" class="btn-primary text-xs px-3.5 py-2 flex-shrink-0">Apply Now →</button>
          </div>`;
        }
        const step = stepLabels[entry.status] || 1;
        return `
        <div class="sp-card p-5 mb-3">
          <div class="flex items-start justify-between gap-2 mb-3">
            <div>
              <h3 class="font-bold sp-text-primary text-sm sm:text-base">${cs.name}</h3>
              <p class="text-xs sp-text-muted mt-0.5">${cs.college} · Applied: ${utils.formatDate(entry.applied)} · Score: <strong>${entry.total}/100</strong></p>
            </div>
            ${utils.statusBadge(entry.status)}
          </div>
          <div class="flex items-center justify-between mb-3 relative px-2">
            <div class="absolute left-6 right-6 top-3 h-0.5 bg-warm-200 dark:bg-navy-700 z-0"></div>
            <div class="absolute left-6 top-3 h-0.5 bg-forest-600 dark:bg-emerald-400 z-0 transition-all" style="width: ${step >= 3 ? 'calc(100% - 3rem)' : step === 2 ? '50%' : '0%'}"></div>
            ${steps.map((s, i) => `
              <div class="flex flex-col items-center z-10">
                <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold
                  ${i < step ? 'bg-forest-600 border-forest-600 text-white dark:bg-emerald-500 dark:border-emerald-500 dark:text-navy-950' : 'sp-card sp-border sp-text-muted'}">
                  ${i < step ? '✓' : i + 1}
                </div>
                <div class="text-[11px] font-medium sp-text-secondary mt-1 text-center">${s}</div>
              </div>
            `).join('')}
          </div>
          ${entry.reason ? (entry.status === 'declined' ? `
            <div class="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl p-2.5 text-xs text-red-700 dark:text-red-300 mb-3">
              <strong>Rejection reason:</strong> ${utils.escapeHtml(entry.reason)}
            </div>
          ` : `
            <div class="bg-forest-50 dark:bg-emerald-950/40 border border-forest-200 dark:border-emerald-800 rounded-xl p-2.5 text-xs text-forest-700 dark:text-emerald-200 mb-3">
              <strong>Faculty decision reason:</strong> ${utils.escapeHtml(entry.reason)}
            </div>
          `) : ''}
          <button onclick="AppState.navigate('college-apply', {id:'${cs.id}'})" class="btn-outline text-xs px-3 py-1.5">View Application Details</button>
        </div>`;
      }).join('')}
    </section>

    <!-- GOVERNMENT SCHEME PREPARATION -->
    <section>
      <h2 class="font-bold text-sm sm:text-base sp-text-primary flex items-center gap-2 mb-3">${icons.doc} Government Scheme Preparation</h2>
      <div class="sp-card-muted p-3.5 mb-3 text-xs sp-text-secondary">
        ${icons.info} Government scholarships are prepared here and submitted on the <strong class="sp-text-primary">official external portal</strong>.
      </div>

      ${apps.length === 0 ? `
        <div class="sp-card p-8 text-center">
          <p class="text-sm sp-text-muted mb-3">No government schemes tracked for preparation yet.</p>
          <button onclick="AppState.navigate('schemes')" class="btn-primary text-sm px-5 py-2">Discover Schemes →</button>
        </div>
      ` : apps.map(a => {
        const scheme = APP_DATA.getSchemeById(a.schemeId);
        if (!scheme) return '';
        const step = stepLabels[a.status] || 0;
        return `
          <div class="sp-card p-5 mb-3">
            <div class="flex items-start justify-between gap-2 mb-3">
              <div>
                <h3 class="font-bold sp-text-primary text-sm sm:text-base">${scheme.name}</h3>
                <p class="text-xs sp-text-muted mt-0.5">${scheme.source} · ${a.applied ? 'Updated: ' + utils.formatDate(a.applied) : 'Preparing'}</p>
              </div>
              ${utils.statusBadge(a.status)}
            </div>
            <div class="flex gap-2 flex-wrap">
              <button onclick="AppState.navigate('scheme-detail', {id:'${scheme.id}'})" class="btn-outline text-xs px-3 py-1.5">View Scheme</button>
              <button onclick="AppState.navigate('doc-checklist', {id:'${scheme.id}'})" class="btn-outline text-xs px-3 py-1.5">Doc Checklist</button>
              <a href="${scheme.officialLink}" target="_blank" rel="noopener noreferrer" class="btn-forest text-xs px-3 py-1.5 ml-auto">
                Official Portal ${icons.external}
              </a>
            </div>
          </div>`;
      }).join('')}
    </section>
  </div>`;
}

// ============================================================
// NOTIFICATIONS
// ============================================================
function renderNotifications(user) {
  const notifs = user.notifications || [];

  return `
  <div class="max-w-2xl mx-auto px-3 sm:px-5 py-5">
    <div class="mb-5 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-extrabold sp-text-primary">Notifications</h1>
        <p class="text-xs sm:text-sm sp-text-muted mt-0.5">In-app demo notifications & selection outcomes</p>
      </div>
      ${notifs.some(n => !n.read) ? `
        <button onclick="markAllRead()" class="text-xs text-saffron-600 dark:text-amber-400 hover:underline font-bold">Mark all read</button>
      ` : ''}
    </div>

    ${notifs.length === 0 ? `
      <div class="sp-card p-10 text-center">
        <div class="text-4xl mb-3">🔔</div>
        <p class="text-sm sp-text-muted">No notifications yet.</p>
      </div>
    ` : notifs.map(n => `
      <div class="sp-card p-4 mb-3 ${!n.read ? 'border-l-4 border-l-saffron-500' : ''}">
        <div class="flex items-start gap-3">
          <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${n.type === 'selection' ? 'bg-forest-50 text-forest-600 dark:bg-emerald-950/60 dark:text-emerald-400' : n.type === 'deadline' ? 'bg-saffron-50 text-saffron-600 dark:bg-amber-950/60 dark:text-amber-400' : 'bg-navy-50 text-navy-800 dark:bg-navy-800 dark:text-navy-200'}">
            ${n.type === 'selection' ? icons.award : n.type === 'deadline' ? icons.calendar : icons.bell}
          </div>
          <div class="flex-1">
            <div class="font-bold text-sm sp-text-primary flex items-center gap-2">
              ${n.title}
              ${!n.read ? '<span class="inline-block w-2 h-2 bg-saffron-500 rounded-full"></span>' : ''}
            </div>
            <p class="text-xs sm:text-sm sp-text-secondary mt-1">${n.message}</p>
            <div class="text-[11px] sp-text-muted mt-1">${utils.formatDate(n.date)}</div>
          </div>
        </div>
      </div>
    `).join('')}
  </div>`;
}

// ============================================================
// STUDENT PROFILE
// ============================================================
function renderStudentProfile(user) {
  const isEditing = !!AppState.editingProfile;
  const consentFaculty = user.consentFaculty !== false;
  const consentDocs = user.consentDocs !== false;
  const consentReminders = !!user.consentReminders;

  return `
  <div class="max-w-2xl mx-auto px-3 sm:px-5 py-5">
    <div class="mb-5 flex items-center justify-between flex-wrap gap-2">
      <div>
        <h1 class="text-2xl font-extrabold sp-text-primary">My Profile</h1>
        <p class="text-xs sm:text-sm sp-text-muted mt-0.5">Edit your own details for eligibility checks and college scholarship applications</p>
      </div>
      <button type="button" onclick="toggleEditProfile()" class="${isEditing ? 'btn-outline' : 'btn-primary'} text-xs px-3.5 py-2">
        ${isEditing ? 'Cancel Editing' : '✎ Edit My Profile'}
      </button>
    </div>

    <div class="sp-card-muted p-3.5 mb-4 text-xs sp-text-secondary">
      <strong class="sp-text-primary">${icons.shield} Privacy:</strong> Only you can edit or view your full profile. Faculty can view only materials relevant to a scholarship you apply to, subject to your consent.
    </div>

    ${isEditing ? `
      <form onsubmit="saveStudentProfile(event)" class="sp-card p-5 mb-4 space-y-3.5">
        <div class="flex items-center gap-3 pb-3 border-b sp-divider">
          <div class="w-12 h-12 bg-navy-800 dark:bg-amber-500 rounded-full flex items-center justify-center text-white dark:text-navy-950 font-bold text-base">${user.avatar}</div>
          <div>
            <div class="font-bold text-sm sp-text-primary">Editing Student Profile</div>
            <div class="text-xs sp-text-muted">${user.email}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Full Name</label>
            <input type="text" name="name" value="${user.name || ''}" required class="form-input" />
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Course / Program</label>
            <input type="text" name="course" value="${user.course || ''}" required class="form-input" />
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Year of Study</label>
            <input type="number" name="year" value="${user.year || 1}" min="1" max="6" required class="form-input" />
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">College / Institution</label>
            <input type="text" name="college" value="${user.college || ''}" required class="form-input" />
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">State of Domicile</label>
            <select name="state" required class="form-input">
              ${APP_DATA.allStates.map(st => `<option value="${st}" ${user.state===st?'selected':''}>${st}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Social Category</label>
            <select name="category" required class="form-input">
              ${['General', 'OBC', 'SC', 'ST'].map(c => `<option value="${c}" ${user.category===c?'selected':''}>${c}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Gender</label>
            <select name="gender" class="form-input">
              ${['Female', 'Male', 'Other', 'Not specified'].map(g => `<option value="${g}" ${user.gender===g?'selected':''}>${g}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Annual Family Income (₹)</label>
            <input type="number" name="annualIncome" value="${user.annualIncome || 0}" min="0" required class="form-input" />
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">CGPA (out of 10)</label>
            <input type="number" name="cgpa" value="${user.cgpa || 0}" min="0" max="10" step="0.01" required class="form-input" />
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Attendance (%)</label>
            <input type="number" name="attendance" value="${user.attendance || 0}" min="0" max="100" required class="form-input" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold sp-text-secondary mb-1">Achievements (comma separated)</label>
          <input type="text" name="achievements" value="${(user.achievements || []).join(', ')}" placeholder="e.g. Science Olympiad, NSS Volunteer" class="form-input" />
        </div>

        <div class="flex gap-2 pt-2">
          <button type="submit" class="btn-primary flex-1 py-2.5 text-sm font-bold">Save Profile Changes</button>
          <button type="button" onclick="toggleEditProfile()" class="btn-outline px-4 py-2.5 text-sm">Cancel</button>
        </div>
      </form>
    ` : `
      <div class="sp-card p-5 mb-4">
        <div class="flex items-center gap-4 mb-4">
          <div class="w-16 h-16 bg-navy-800 dark:bg-amber-500 rounded-full flex items-center justify-center text-white dark:text-navy-950 font-bold text-xl">${user.avatar}</div>
          <div>
            <h2 class="text-xl font-extrabold sp-text-primary">${user.name}</h2>
            <div class="text-sm sp-text-muted">${user.email}</div>
            <div class="mt-1">${utils.categoryBadge(user.category)}</div>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3 text-sm">
          ${[
            { label: 'Course', value: user.course || 'Not set' },
            { label: 'Year', value: `Year ${user.year || 1}` },
            { label: 'College', value: user.college || 'Not set' },
            { label: 'State', value: user.state || 'Not set' },
            { label: 'CGPA', value: user.cgpa ?? 'N/A' },
            { label: 'Attendance', value: `${user.attendance ?? 0}%` },
            { label: 'Annual Income', value: `₹${(user.annualIncome||0).toLocaleString('en-IN')}` },
            { label: 'Gender', value: user.gender || 'Not specified' }
          ].map(f => `
            <div class="sp-card-muted p-2.5">
              <div class="text-[11px] sp-text-muted font-semibold mb-0.5">${f.label}</div>
              <div class="font-bold sp-text-primary text-xs sm:text-sm">${f.value}</div>
            </div>
          `).join('')}
        </div>
        ${user.achievements && user.achievements.length > 0 ? `
          <div class="mt-3 sp-card-muted p-3">
            <div class="text-[11px] sp-text-muted font-semibold mb-1">Achievements</div>
            ${user.achievements.map(a => `<div class="text-xs sm:text-sm sp-text-primary flex items-start gap-1.5"><span class="text-saffron-500">${icons.star}</span>${a}</div>`).join('')}
          </div>
        ` : ''}
      </div>
    `}

    <!-- Consent preferences -->
    <div class="sp-card p-4 mb-4">
      <h3 class="font-bold sp-text-primary mb-2.5 flex items-center gap-2 text-sm">${icons.shield} Consent & Sharing Preferences</h3>
      <div class="space-y-2.5 text-xs sm:text-sm">
        <label class="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" ${consentFaculty ? 'checked' : ''} onchange="toggleConsentPref('consentFaculty', this.checked)" class="accent-amber-600 w-4 h-4" />
          <span class="sp-text-secondary">Allow college scholarship coordinator to view academic details for scholarships I apply to</span>
        </label>
        <label class="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" ${consentDocs ? 'checked' : ''} onchange="toggleConsentPref('consentDocs', this.checked)" class="accent-amber-600 w-4 h-4" />
          <span class="sp-text-secondary">Allow sharing simulated document status for verification</span>
        </label>
        <label class="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" ${consentReminders ? 'checked' : ''} onchange="toggleConsentPref('consentReminders', this.checked)" class="accent-amber-600 w-4 h-4" />
          <span class="sp-text-secondary">Receive deadline reminder notifications (opt-in)</span>
        </label>
      </div>
    </div>

    <div class="bg-saffron-50 dark:bg-amber-950/40 border border-saffron-200 dark:border-amber-800/60 rounded-xl p-3 text-xs text-saffron-700 dark:text-amber-300">
      <strong>⚠️ Demo data:</strong> Profile updates are stored in your browser for this prototype session.
    </div>
  </div>`;
}
