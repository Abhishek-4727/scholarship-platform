// ============================================================
// STUDENT PAGES
// ============================================================

function renderStudentDashboard(user) {
  const saved = user.savedSchemes || [];
  const apps = user.applications || [];
  const unread = utils.unreadCount(user);
  const upcoming = APP_DATA.schemes.filter(s => {
    const days = APP_DATA.daysUntil(s.deadline);
    return days >= 0 && days <= 30;
  });

  // Check document readiness %
  const docs = user.documents || {};
  const docKeys = ['incomeCert', 'casteCert', 'marksheet', 'photo', 'bankPassbook', 'domicile'];
  const readyCount = docKeys.filter(k => docs[k]).length;
  const docPct = Math.round((readyCount / docKeys.length) * 100);

  return `
  <div class="max-w-4xl mx-auto px-3 py-5">
    <!-- Page header -->
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold text-gray-900">Welcome back, ${user.name.split(' ')[0]}! 👋</h1>
      <p class="text-sm text-gray-500 mt-0.5">Your scholarship dashboard — demo data only</p>
    </div>

    <!-- Notifications alert -->
    ${unread > 0 ? `
      <div class="bg-indigo-50 border border-indigo-200 rounded-xl p-3 mb-4 flex items-center gap-3">
        <span class="text-indigo-600">${icons.bell}</span>
        <div class="flex-1">
          <div class="font-medium text-indigo-800 text-sm">You have ${unread} unread notification${unread>1?'s':''}</div>
          <div class="text-xs text-indigo-600">${user.notifications.filter(n=>!n.read).map(n=>n.title).join(', ')}</div>
        </div>
        <button onclick="AppState.navigate('notifications')" class="text-xs font-medium text-indigo-600 hover:underline">View →</button>
      </div>
    ` : ''}

    <!-- Stats row -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
      ${[
        { label: 'Saved Schemes', value: saved.length, color: 'indigo', icon: icons.bookmark, action: 'saved-schemes' },
        { label: 'Applications', value: apps.length, color: 'blue', icon: icons.doc, action: 'my-applications' },
        { label: 'Docs Ready', value: `${docPct}%`, color: 'green', icon: icons.checkCircle, action: null },
        { label: 'Upcoming Deadlines', value: upcoming.length, color: 'orange', icon: icons.calendar, action: 'schemes' }
      ].map(s => `
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow ${s.action ? '' : ''}" ${s.action ? `onclick="AppState.navigate('${s.action}')"` : ''}>
          <div class="flex items-center justify-between mb-1">
            <span class="text-${s.color}-500">${s.icon}</span>
            <span class="text-2xl font-extrabold text-gray-800">${s.value}</span>
          </div>
          <div class="text-xs text-gray-500 font-medium">${s.label}</div>
        </div>
      `).join('')}
    </div>

    <!-- Main grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">

      <!-- Upcoming deadlines -->
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div class="flex items-center justify-between mb-3">
          <h2 class="font-bold text-gray-800 flex items-center gap-2">${icons.calendar} Upcoming Deadlines</h2>
          <button onclick="AppState.navigate('schemes')" class="text-xs text-indigo-600 hover:underline">Browse all</button>
        </div>
        ${upcoming.length === 0 ? `<p class="text-sm text-gray-500">No upcoming deadlines this month.</p>` :
          upcoming.slice(0, 4).map(s => `
            <div class="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
              <div class="flex-1 min-w-0">
                <div class="font-medium text-sm text-gray-800 truncate">${s.name}</div>
                <div class="text-xs text-gray-500">${icons.calendar} ${utils.formatDate(s.deadline)}</div>
              </div>
              <div class="text-right flex-shrink-0">
                ${utils.daysLabel(s.deadline)}
                <button onclick="AppState.navigate('scheme-detail', {id:'${s.id}'})" class="block text-xs text-indigo-600 hover:underline mt-0.5">View →</button>
              </div>
            </div>
          `).join('')
        }
      </div>

      <!-- Application status -->
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div class="flex items-center justify-between mb-3">
          <h2 class="font-bold text-gray-800 flex items-center gap-2">${icons.doc} My Applications</h2>
          <button onclick="AppState.navigate('my-applications')" class="text-xs text-indigo-600 hover:underline">All →</button>
        </div>
        ${apps.length === 0 ? `
          <p class="text-sm text-gray-500 mb-3">No applications yet. Browse schemes to get started.</p>
          <button onclick="AppState.navigate('schemes')" class="btn-primary text-xs px-3 py-2">Browse Schemes →</button>
        ` : apps.map(a => {
          const scheme = APP_DATA.getSchemeById(a.schemeId);
          return scheme ? `
            <div class="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
              <div class="flex-1 min-w-0">
                <div class="font-medium text-sm text-gray-800 truncate">${scheme.name}</div>
                <div class="text-xs text-gray-500 mt-0.5">${a.applied ? 'Submitted: ' + utils.formatDate(a.applied) : 'Preparing...'}</div>
              </div>
              <div>${utils.statusBadge(a.status)}</div>
            </div>
          ` : '';
        }).join('')}
      </div>

      <!-- Document readiness -->
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div class="flex items-center justify-between mb-3">
          <h2 class="font-bold text-gray-800 flex items-center gap-2">${icons.doc} Document Readiness</h2>
          <span class="text-sm font-bold text-indigo-600">${docPct}%</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2 mb-3">
          <div class="bg-indigo-600 h-2 rounded-full" style="width: ${docPct}%"></div>
        </div>
        ${docKeys.map(k => {
          const labels = { incomeCert:'Income Certificate', casteCert:'Caste Certificate', marksheet:'Marksheet', photo:'Passport Photo', bankPassbook:'Bank Passbook', domicile:'Domicile Certificate' };
          return `<div class="flex items-center gap-2 text-sm py-1">
            <span class="${docs[k] ? 'text-green-500' : 'text-gray-300'}">${icons.checkCircle}</span>
            <span class="${docs[k] ? 'text-gray-700' : 'text-gray-400'}">${labels[k]}</span>
            ${docs[k] ? '' : '<span class="ml-auto text-xs text-orange-600 font-medium">Missing</span>'}
          </div>`;
        }).join('')}
        <button onclick="AppState.navigate('doc-checklist', {id: 's1'})" class="mt-3 w-full btn-outline text-xs py-2">View full checklist →</button>
      </div>

      <!-- College notices -->
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div class="flex items-center justify-between mb-3">
          <h2 class="font-bold text-gray-800 flex items-center gap-2">${icons.bell} College Notices</h2>
        </div>
        ${APP_DATA.notices.slice(0, 3).map(n => `
          <div class="py-2 border-b border-gray-50 last:border-0">
            <div class="flex items-start gap-2">
              ${n.pinned ? `<span class="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-medium mt-0.5 flex-shrink-0">Pinned</span>` : ''}
              <div class="flex-1">
                <div class="font-medium text-sm text-gray-800">${n.title}</div>
                <div class="text-xs text-gray-500 mt-0.5 line-clamp-2">${n.body}</div>
                <div class="text-xs text-gray-400 mt-1">Source: ${n.source} · ${utils.formatDate(n.date)}</div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

    </div>

    <!-- Quick actions -->
    <div class="mt-4 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl p-4 text-white">
      <h2 class="font-bold mb-3">Quick Actions</h2>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${[
          { label: 'Browse Schemes', page: 'schemes', icon: icons.search },
          { label: 'Check Eligibility', page: 'eligibility', params: {id:'s1'}, icon: icons.checkCircle },
          { label: 'Saved Schemes', page: 'saved-schemes', icon: icons.bookmark },
          { label: 'My Profile', page: 'student-profile', icon: icons.user }
        ].map(a => `
          <button onclick="AppState.navigate('${a.page}'${a.params ? `, ${JSON.stringify(a.params)}` : ''})"
            class="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-2.5 text-sm font-medium flex items-center gap-2 transition-all">
            <span class="opacity-80">${a.icon}</span> ${a.label}
          </button>
        `).join('')}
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

  let schemes = APP_DATA.schemes;
  if (q) {
    const ql = q.toLowerCase();
    schemes = schemes.filter(s => s.name.toLowerCase().includes(ql) || s.shortSummary.toLowerCase().includes(ql) || s.tags.some(t => t.toLowerCase().includes(ql)));
  }
  if (filterCat) schemes = schemes.filter(s => s.category.includes(filterCat) || s.category.includes('All'));
  if (filterEdu) schemes = schemes.filter(s => s.educationLevel.includes(filterEdu));
  if (filterState) schemes = schemes.filter(s => s.state === filterState || s.state === 'All India');

  return `
  <div class="max-w-4xl mx-auto px-3 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold text-gray-900">Scholarship Schemes</h1>
      <p class="text-sm text-gray-500 mt-0.5">Browse and discover government scholarships — <span class="font-medium text-amber-700">sample demo data only</span></p>
    </div>

    <!-- Search & filters -->
    <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
      <form onsubmit="searchSchemes(event)">
        <div class="flex gap-2 mb-3">
          <input type="text" id="schemeSearch" value="${q}" placeholder="Search schemes, keywords..."
            class="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          <button type="submit" class="btn-primary px-4 py-2 flex items-center gap-1">${icons.search} Search</button>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <select id="filterCat" onchange="applyFilters()" class="px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="${filterCat}" disabled selected>${filterCat || 'Category'}</option>
            <option value="">All Categories</option>
            <option value="SC">SC</option>
            <option value="OBC">OBC</option>
            <option value="ST">ST</option>
            <option value="General">General</option>
            <option value="All">Open to All</option>
          </select>
          <select id="filterEdu" onchange="applyFilters()" class="px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="${filterEdu}" disabled selected>${filterEdu || 'Education Level'}</option>
            <option value="">All Levels</option>
            <option value="Undergraduate">Undergraduate</option>
            <option value="Postgraduate">Postgraduate</option>
            <option value="Diploma">Diploma</option>
          </select>
          <select id="filterState" onchange="applyFilters()" class="px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="${filterState}" disabled selected>${filterState || 'State / All India'}</option>
            <option value="">All States</option>
            <option value="All India">All India</option>
            <option value="Maharashtra">Maharashtra</option>
          </select>
        </div>
      </form>
      ${(q || filterCat || filterEdu || filterState) ? `
        <div class="mt-2 flex items-center gap-2 text-xs text-gray-500">
          <span>Filters active:</span>
          ${q ? `<span class="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">"${q}"</span>` : ''}
          ${filterCat ? `<span class="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">${filterCat}</span>` : ''}
          ${filterEdu ? `<span class="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">${filterEdu}</span>` : ''}
          ${filterState ? `<span class="bg-green-100 text-green-700 px-2 py-0.5 rounded-full">${filterState}</span>` : ''}
          <button onclick="AppState.navigate('schemes')" class="text-red-500 hover:underline">Clear all</button>
        </div>
      ` : ''}
    </div>

    <!-- Results count -->
    <div class="text-sm text-gray-500 mb-3">${schemes.length} scheme${schemes.length !== 1 ? 's' : ''} found</div>

    <!-- Scheme cards -->
    <div class="space-y-3">
      ${schemes.length === 0 ? `
        <div class="bg-white rounded-xl p-8 text-center text-gray-500">
          <div class="text-4xl mb-3">🔍</div>
          <div class="font-medium">No schemes match your filters.</div>
          <div class="text-sm mt-1">Try different keywords or clear the filters.</div>
        </div>
      ` : schemes.map(s => renderSchemeCard(s, user)).join('')}
    </div>
  </div>`;
}

function renderSchemeCard(s, user) {
  const isSaved = (user.savedSchemes || []).includes(s.id);
  const days = APP_DATA.daysUntil(s.deadline);
  return `
  <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div class="flex items-start justify-between gap-2 mb-2">
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-1.5 flex-wrap mb-1">
          ${utils.categoryBadge(s.category)}
          <span class="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">${s.type}</span>
        </div>
        <h3 class="font-bold text-gray-900 text-sm leading-tight">${s.name}</h3>
      </div>
      <button onclick="toggleSave('${s.id}', event)" class="${isSaved ? 'text-indigo-600' : 'text-gray-300 hover:text-indigo-400'} flex-shrink-0 p-1">
        ${isSaved ? icons.bookmarkFilled : icons.bookmark}
      </button>
    </div>

    <p class="text-sm text-gray-600 mb-2 leading-relaxed">${s.shortSummary}</p>

    <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 mb-3">
      <span class="flex items-center gap-1">${icons.calendar} Deadline: <strong>${utils.formatDate(s.deadline)}</strong></span>
      <span>${utils.daysLabel(s.deadline)}</span>
      <span class="flex items-center gap-1">${icons.award} ${s.amount}</span>
    </div>

    <div class="bg-gray-50 rounded-lg p-2.5 mb-3">
      <div class="text-xs font-semibold text-gray-600 mb-1">Key eligibility points:</div>
      <ul class="space-y-0.5">
        ${s.eligibility.slice(0, 3).map(e => `<li class="text-xs text-gray-600 flex items-start gap-1.5"><span class="text-green-500 mt-0.5 flex-shrink-0">•</span>${e}</li>`).join('')}
        ${s.eligibility.length > 3 ? `<li class="text-xs text-indigo-600 cursor-pointer hover:underline" onclick="AppState.navigate('scheme-detail', {id:'${s.id}'})">+${s.eligibility.length-3} more criteria…</li>` : ''}
      </ul>
    </div>

    <div class="text-xs text-gray-400 mb-3 flex items-center gap-1">
      ${icons.shield} Source: ${s.source} · Last checked: ${utils.formatDate(s.lastChecked)}
      <button onclick="reportOutdated('${s.id}')" class="ml-2 text-orange-500 hover:underline flex items-center gap-0.5">${icons.flag} Report outdated</button>
    </div>

    <div class="flex gap-2 flex-wrap">
      <button onclick="AppState.navigate('scheme-detail', {id:'${s.id}'})" class="btn-primary text-xs px-3 py-1.5">View Details</button>
      <button onclick="AppState.navigate('eligibility', {id:'${s.id}'})" class="btn-outline text-xs px-3 py-1.5">Check Eligibility</button>
      <a href="${s.officialLink}" target="_blank" rel="noopener noreferrer" class="btn-secondary text-xs px-3 py-1.5 inline-flex items-center gap-1">
        Official Portal ${icons.external}
      </a>
    </div>
  </div>`;
}

// ============================================================
// SCHEME DETAIL PAGE
// ============================================================
function renderSchemeDetail(user, params) {
  const scheme = APP_DATA.getSchemeById(params.id);
  if (!scheme) return `<div class="p-6 text-red-600">Scheme not found.</div>`;
  const isSaved = (user.savedSchemes || []).includes(scheme.id);

  return `
  <div class="max-w-3xl mx-auto px-3 py-5">
    <button onclick="AppState.navigate('schemes')" class="text-sm text-indigo-600 hover:underline mb-4 flex items-center gap-1">
      ← Back to Schemes
    </button>

    <!-- Demo notice -->
    <div class="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 text-xs text-amber-800">
      <strong>⚠️ Demo data:</strong> Scheme details below are sample content for prototype testing. Always verify on the official portal before applying.
    </div>

    <!-- Header -->
    <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
      <div class="flex items-start justify-between gap-3 mb-3">
        <div>
          <div class="flex items-center gap-1.5 flex-wrap mb-2">
            ${utils.categoryBadge(scheme.category)}
            <span class="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">${scheme.type}</span>
            <span class="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">${scheme.state}</span>
          </div>
          <h1 class="text-xl font-extrabold text-gray-900 leading-tight">${scheme.name}</h1>
        </div>
        <button onclick="toggleSave('${scheme.id}', event)" class="${isSaved ? 'text-indigo-600' : 'text-gray-300 hover:text-indigo-400'} p-1 flex-shrink-0">
          ${isSaved ? icons.bookmarkFilled : icons.bookmark}
        </button>
      </div>
      <p class="text-sm text-gray-600 leading-relaxed mb-3">${scheme.shortSummary}</p>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
        <div class="bg-indigo-50 rounded-lg p-2.5">
          <div class="text-xs text-indigo-500 font-medium mb-0.5">Amount</div>
          <div class="font-semibold text-indigo-900">${scheme.amount}</div>
        </div>
        <div class="bg-orange-50 rounded-lg p-2.5">
          <div class="text-xs text-orange-500 font-medium mb-0.5">Deadline</div>
          <div class="font-semibold text-orange-900">${utils.formatDate(scheme.deadline)}</div>
          <div class="text-xs mt-0.5">${utils.daysLabel(scheme.deadline)}</div>
        </div>
        <div class="bg-green-50 rounded-lg p-2.5">
          <div class="text-xs text-green-500 font-medium mb-0.5">Education Level</div>
          <div class="font-semibold text-green-900">${scheme.educationLevel.join(', ')}</div>
        </div>
      </div>
    </div>

    <!-- Eligibility -->
    <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
      <h2 class="font-bold text-gray-800 mb-3 flex items-center gap-2">${icons.checkCircle} Eligibility Criteria</h2>
      <ul class="space-y-2">
        ${scheme.eligibility.map(e => `
          <li class="flex items-start gap-2 text-sm">
            <span class="text-green-500 mt-0.5 flex-shrink-0">${icons.check}</span>
            <span class="text-gray-700">${e}</span>
          </li>
        `).join('')}
      </ul>
      <div class="mt-3 bg-blue-50 border border-blue-100 rounded-lg p-2.5 text-xs text-blue-700">
        ${icons.info} Eligibility decisions are made by the scholarship authority, not this platform. The check below is guidance only.
      </div>
      <button onclick="AppState.navigate('eligibility', {id:'${scheme.id}'})" class="mt-3 btn-primary text-sm px-4 py-2">
        Check My Likely Eligibility →
      </button>
    </div>

    <!-- Documents -->
    <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
      <h2 class="font-bold text-gray-800 mb-3 flex items-center gap-2">${icons.doc} Required Documents</h2>
      <div class="space-y-2">
        ${scheme.documents.map(d => `
          <div class="flex items-start gap-3 p-2 rounded-lg ${d.required ? 'bg-red-50' : 'bg-gray-50'}">
            <span class="text-xs font-medium mt-0.5 flex-shrink-0 ${d.required ? 'text-red-600' : 'text-gray-500'}">${d.required ? '✱ Required' : 'Optional'}</span>
            <div>
              <div class="font-medium text-sm text-gray-800">${d.name}</div>
              <div class="text-xs text-gray-500 mt-0.5">${d.purpose}</div>
            </div>
          </div>
        `).join('')}
      </div>
      <button onclick="AppState.navigate('doc-checklist', {id:'${scheme.id}'})" class="mt-3 w-full btn-outline text-sm py-2">
        Go to Document Checklist & Tracker →
      </button>
    </div>

    <!-- Source & official link -->
    <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
      <h2 class="font-bold text-gray-800 mb-3 flex items-center gap-2">${icons.shield} Source & Official Application</h2>
      <div class="text-sm text-gray-600 mb-2">
        <strong>Source:</strong> ${scheme.source}<br>
        <strong>Last checked:</strong> ${utils.formatDate(scheme.lastChecked)}
      </div>
      <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-2.5 text-xs text-yellow-800 mb-3">
        ${icons.info} Always apply through the <strong>official portal</strong> linked below. This prototype does not submit applications.
      </div>
      <a href="${scheme.officialLink}" target="_blank" rel="noopener noreferrer"
        class="btn-primary w-full py-3 text-sm font-semibold flex items-center justify-center gap-2">
        Open Official Application Portal ${icons.external}
      </a>
      <button onclick="reportOutdated('${scheme.id}')" class="mt-2 w-full text-xs text-orange-600 hover:underline flex items-center justify-center gap-1">
        ${icons.flag} Report this information as outdated
      </button>
    </div>

    <!-- Save & reminder -->
    <div class="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
      <div class="flex items-center justify-between flex-wrap gap-2">
        <div>
          <div class="font-semibold text-indigo-800 text-sm">${isSaved ? '📌 Saved to your list' : 'Save this scheme'}</div>
          <div class="text-xs text-indigo-600">Track it and get deadline reminders (demo feature)</div>
        </div>
        <div class="flex gap-2">
          <button onclick="toggleSave('${scheme.id}', event)" class="${isSaved ? 'btn-secondary' : 'btn-primary'} text-xs px-3 py-1.5">
            ${isSaved ? 'Remove Save' : 'Save Scheme'}
          </button>
          <button onclick="toggleReminder('${scheme.id}')" class="btn-outline text-xs px-3 py-1.5">
            ${(user.reminderSchemes||[]).includes(scheme.id) ? '🔔 Reminder On' : '🔕 Set Reminder'}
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
  <div class="max-w-2xl mx-auto px-3 py-5">
    <button onclick="AppState.navigate('scheme-detail', {id:'${scheme.id}'})" class="text-sm text-indigo-600 hover:underline mb-4 flex items-center gap-1">
      ← Back to Scheme
    </button>

    <div class="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 text-xs text-blue-800">
      <strong>Guidance only:</strong> This questionnaire checks your profile against the scheme's listed criteria. The scholarship authority makes the actual eligibility decision. Results are <em>not</em> official.
    </div>

    <h1 class="text-xl font-extrabold text-gray-900 mb-1">Check Likely Eligibility</h1>
    <p class="text-sm text-gray-500 mb-5">${scheme.name}</p>

    <form onsubmit="checkEligibility(event, '${scheme.id}')">
      <div class="space-y-4">
        <!-- Category -->
        <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label class="block font-semibold text-gray-800 mb-2 text-sm">What is your social category?</label>
          <select name="category" required class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">— Select —</option>
            <option value="SC" ${user.category==='SC'?'selected':''}>SC (Scheduled Caste)</option>
            <option value="ST" ${user.category==='ST'?'selected':''}>ST (Scheduled Tribe)</option>
            <option value="OBC" ${user.category==='OBC'?'selected':''}>OBC (Other Backward Class)</option>
            <option value="General" ${user.category==='General'?'selected':''}>General / Open</option>
          </select>
        </div>

        <!-- Gender -->
        <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label class="block font-semibold text-gray-800 mb-2 text-sm">Gender</label>
          <div class="flex gap-4">
            ${['Female', 'Male', 'Other'].map(g => `
              <label class="flex items-center gap-2 text-sm cursor-pointer">
                <input type="radio" name="gender" value="${g}" ${user.gender===g?'checked':''} class="accent-indigo-600"> ${g}
              </label>
            `).join('')}
          </div>
        </div>

        <!-- Annual income -->
        <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label class="block font-semibold text-gray-800 mb-2 text-sm">Annual family income (₹)</label>
          <input type="number" name="income" value="${user.annualIncome || ''}" min="0" required
            class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="e.g. 180000" />
          <p class="text-xs text-gray-400 mt-1">Combined income from all sources for the financial year</p>
        </div>

        <!-- Education level -->
        <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label class="block font-semibold text-gray-800 mb-2 text-sm">Current education level</label>
          <select name="eduLevel" required class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">— Select —</option>
            <option value="Undergraduate" selected>Undergraduate (B.Tech / B.Sc / B.Com / etc.)</option>
            <option value="Postgraduate">Postgraduate (M.Tech / M.Sc / etc.)</option>
            <option value="Diploma">Diploma</option>
          </select>
        </div>

        <!-- State -->
        <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label class="block font-semibold text-gray-800 mb-2 text-sm">State of domicile</label>
          <select name="state" required class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">— Select —</option>
            <option value="Maharashtra" ${user.state==='Maharashtra'?'selected':''}>Maharashtra</option>
            <option value="Delhi">Delhi</option>
            <option value="Karnataka">Karnataka</option>
            <option value="Tamil Nadu">Tamil Nadu</option>
            <option value="Other">Other state</option>
          </select>
        </div>

        <!-- CGPA -->
        <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label class="block font-semibold text-gray-800 mb-2 text-sm">CGPA / Percentage in last exam</label>
          <input type="number" name="cgpa" value="${user.cgpa || ''}" min="0" max="10" step="0.01" required
            class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="e.g. 8.4 (or percentage like 78)" />
          <p class="text-xs text-gray-400 mt-1">Enter CGPA on 10-point scale or percentage</p>
        </div>

        <!-- AICTE-approved technical course -->
        ${scheme.id === 's3' ? `
          <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <label class="block font-semibold text-gray-800 mb-2 text-sm">Is your course AICTE-approved? (For AICTE schemes)</label>
            <div class="flex gap-4">
              ${['Yes', 'No', 'Not sure'].map(v => `
                <label class="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="radio" name="aicte" value="${v}" class="accent-indigo-600"> ${v}
                </label>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>

      <button type="submit" class="mt-5 w-full btn-primary py-3 font-semibold text-sm">
        Check Likely Eligibility →
      </button>
    </form>
  </div>`;
}

function renderEligibilityResult(user, params) {
  const scheme = APP_DATA.getSchemeById(params.id || 's1');
  const answers = params.answers || {};
  if (!scheme) return `<div class="p-6 text-red-600">Scheme not found.</div>`;

  // Calculate eligibility checks
  const checks = [];

  // Category check
  const catReq = scheme.id === 's1' ? ['SC'] : scheme.id === 's2' ? ['OBC'] : ['All'];
  if (catReq.includes('All')) {
    checks.push({ criterion: 'Social category', result: 'match', note: `This scheme is open to all categories. Your category (${answers.category}) is eligible.` });
  } else if (catReq.includes(answers.category)) {
    checks.push({ criterion: 'Social category', result: 'match', note: `Your category (${answers.category}) matches the requirement.` });
  } else {
    checks.push({ criterion: 'Social category', result: 'nomatch', note: `This scheme requires ${catReq.join(' or ')} category. You selected ${answers.category}. ${catReq.includes('All') ? '' : 'You may not qualify under this criterion.'}` });
  }

  // Gender check
  if (scheme.id === 's3') {
    if (answers.gender === 'Female') {
      checks.push({ criterion: 'Gender (girls-only scheme)', result: 'match', note: 'AICTE Pragati is for girl students. Your gender matches.' });
    } else {
      checks.push({ criterion: 'Gender (girls-only scheme)', result: 'nomatch', note: 'AICTE Pragati scholarship is for female students only.' });
    }
  }

  // Income check
  const incomeLimit = scheme.id === 's1' ? 250000 : 800000;
  const income = Number(answers.income);
  if (!income) {
    checks.push({ criterion: 'Annual family income', result: 'check', note: 'Income not provided. This scheme requires income verification. Confirm you have an income certificate.' });
  } else if (income <= incomeLimit) {
    checks.push({ criterion: 'Annual family income', result: 'match', note: `Your income (₹${income.toLocaleString('en-IN')}) is within the ₹${incomeLimit.toLocaleString('en-IN')} limit.` });
  } else {
    checks.push({ criterion: 'Annual family income', result: 'nomatch', note: `Your income (₹${income.toLocaleString('en-IN')}) appears to exceed the ₹${incomeLimit.toLocaleString('en-IN')} limit for this scheme.` });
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
    checks.push({ criterion: 'State / domicile', result: 'match', note: `This is an All India scheme — your state (${answers.state}) is eligible.` });
  } else if (answers.state === scheme.state) {
    checks.push({ criterion: 'State / domicile', result: 'match', note: `Your state (${answers.state}) matches the scheme's state requirement.` });
  } else if (answers.state === 'Other') {
    checks.push({ criterion: 'State / domicile', result: 'check', note: `This scheme is for ${scheme.state} domicile. If you are from a different state, check whether your state has a similar scheme.` });
  } else {
    checks.push({ criterion: 'State / domicile', result: 'nomatch', note: `This scheme is for ${scheme.state} residents. You selected ${answers.state}.` });
  }

  // Marks check
  const cgpa = Number(answers.cgpa);
  if (cgpa >= 6.0 || (cgpa >= 50 && cgpa <= 100)) {
    checks.push({ criterion: 'Academic marks / CGPA', result: 'match', note: `Your CGPA/marks (${cgpa}) appear to meet the minimum requirement.` });
  } else if (!cgpa) {
    checks.push({ criterion: 'Academic marks / CGPA', result: 'check', note: 'Marks not provided. Verify the minimum marks requirement for this scheme.' });
  } else {
    checks.push({ criterion: 'Academic marks / CGPA', result: 'check', note: `Your marks (${cgpa}) may be below the typical minimum. Check the scheme's exact requirement.` });
  }

  const matches = checks.filter(c => c.result === 'match').length;
  const checkItems = checks.filter(c => c.result === 'check').length;
  const noMatches = checks.filter(c => c.result === 'nomatch').length;

  let overallState, overallLabel, overallColor;
  if (noMatches > 0) {
    overallState = 'nomatch'; overallLabel = 'May not match'; overallColor = 'red';
  } else if (checkItems > 0) {
    overallState = 'check'; overallLabel = 'Check these criteria'; overallColor = 'yellow';
  } else {
    overallState = 'match'; overallLabel = 'Likely match'; overallColor = 'green';
  }

  return `
  <div class="max-w-2xl mx-auto px-3 py-5">
    <button onclick="AppState.navigate('eligibility', {id:'${scheme.id}'})" class="text-sm text-indigo-600 hover:underline mb-4 flex items-center gap-1">
      ← Redo questionnaire
    </button>

    <!-- Result banner -->
    <div class="bg-${overallColor}-50 border-2 border-${overallColor}-200 rounded-xl p-5 mb-5 text-center">
      <div class="text-4xl mb-2">${overallState === 'match' ? '✅' : overallState === 'check' ? '⚠️' : '❌'}</div>
      <h2 class="text-2xl font-extrabold text-${overallColor}-800 mb-1">${overallLabel}</h2>
      <p class="text-sm text-${overallColor}-700">${scheme.name}</p>
      <div class="mt-3 flex justify-center gap-4 text-sm">
        <span class="text-green-700 font-semibold">${matches} criteria match</span>
        ${checkItems > 0 ? `<span class="text-yellow-700 font-semibold">${checkItems} to check</span>` : ''}
        ${noMatches > 0 ? `<span class="text-red-700 font-semibold">${noMatches} likely don't match</span>` : ''}
      </div>
    </div>

    <!-- Official disclaimer -->
    <div class="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 text-xs text-blue-800">
      <strong>Important:</strong> This result is guidance based on the information you entered and the scheme's listed criteria. It is <strong>not</strong> an official eligibility determination. The scholarship authority makes the final decision. Always verify on the official portal.
    </div>

    <!-- Detailed breakdown -->
    <div class="space-y-3 mb-5">
      ${checks.map(c => `
        <div class="bg-white rounded-xl p-4 shadow-sm border border-${c.result==='match'?'green':c.result==='check'?'yellow':'red'}-100">
          <div class="flex items-start gap-3">
            <span class="mt-0.5 ${c.result==='match'?'text-green-500':c.result==='check'?'text-yellow-500':'text-red-500'} flex-shrink-0">
              ${c.result==='match' ? icons.checkCircle : c.result==='check' ? icons.info : icons.xCircle}
            </span>
            <div>
              <div class="font-semibold text-sm text-gray-800">${c.criterion}</div>
              <div class="text-sm text-gray-600 mt-0.5">${c.note}</div>
            </div>
            <span class="ml-auto flex-shrink-0">${utils.eligibilityBadge(c.result)}</span>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Actions -->
    <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <h3 class="font-bold text-gray-800 mb-3 text-sm">What to do next</h3>
      <div class="space-y-2">
        <button onclick="AppState.navigate('doc-checklist', {id:'${scheme.id}'})" class="w-full btn-primary text-sm py-2.5">
          View Document Checklist →
        </button>
        <a href="${scheme.officialLink}" target="_blank" rel="noopener noreferrer" class="w-full btn-secondary text-sm py-2.5 flex items-center justify-center gap-1">
          Open Official Portal ${icons.external}
        </a>
        <button onclick="toggleSave('${scheme.id}', event)" class="w-full btn-outline text-sm py-2.5">
          ${(user.savedSchemes||[]).includes(scheme.id) ? 'Remove from Saved' : 'Save This Scheme'}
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
  <div class="max-w-2xl mx-auto px-3 py-5">
    <button onclick="AppState.navigate('scheme-detail', {id:'${scheme.id}'})" class="text-sm text-indigo-600 hover:underline mb-4 flex items-center gap-1">
      ← Back to Scheme
    </button>

    <!-- Privacy notice -->
    <div class="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 text-xs text-blue-800">
      <strong>${icons.shield} Privacy & consent:</strong> Document status and any uploaded files are stored locally in this demo session only. No data is transmitted. In a live system, you would be asked for explicit consent before sharing documents with college faculty or the scheme authority.
    </div>

    <h1 class="text-xl font-extrabold text-gray-900 mb-1">Document Checklist</h1>
    <p class="text-sm text-gray-500 mb-4">${scheme.name}</p>

    <!-- Progress -->
    <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-semibold text-gray-700">Overall readiness</span>
        <span class="text-indigo-600 font-bold">${pct}%</span>
      </div>
      <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
        <div class="bg-indigo-600 h-2 rounded-full transition-all" style="width: ${pct}%"></div>
      </div>
      <div class="flex gap-4 text-xs text-gray-500">
        <span class="text-green-600">${readyCount}/${scheme.documents.length} documents ready</span>
        <span class="text-red-600">${readyReq}/${reqCount} required documents ready</span>
      </div>
    </div>

    <!-- Document list -->
    <div class="space-y-3 mb-4">
      ${scheme.documents.map(doc => {
        const isReady = !!docs[doc.key];
        return `
        <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div class="flex items-start gap-3">
            <button onclick="toggleDocReady('${doc.key}')" 
              class="w-6 h-6 mt-0.5 flex-shrink-0 rounded border-2 ${isReady ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 hover:border-indigo-400'} flex items-center justify-center transition-colors">
              ${isReady ? `<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>` : ''}
            </button>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-semibold text-sm text-gray-800">${doc.name}</span>
                <span class="text-xs px-1.5 py-0.5 rounded ${doc.required ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}">${doc.required ? '★ Required' : 'Optional'}</span>
                ${isReady ? `<span class="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">✓ Marked ready</span>` : ''}
              </div>
              <p class="text-xs text-gray-500 mt-1">${doc.purpose}</p>
              <!-- Demo upload -->
              <div class="mt-2">
                ${isReady ? `
                  <div class="flex items-center gap-2 text-xs text-green-700 bg-green-50 rounded-lg px-2 py-1.5">
                    ${icons.checkCircle}
                    <span>Demo: file marked as ready. <button onclick="toggleDocReady('${doc.key}')" class="text-red-500 hover:underline ml-1">Mark not ready</button></span>
                  </div>
                ` : `
                  <div class="border-2 border-dashed border-gray-200 rounded-lg p-2 text-center hover:border-indigo-300 transition-colors">
                    <label class="cursor-pointer text-xs text-gray-400 hover:text-indigo-600 flex items-center justify-center gap-1">
                      ${icons.upload}
                      <span>Upload demo file (simulated — no real upload)</span>
                      <input type="file" class="hidden" onchange="simulateUpload('${doc.key}', this)" />
                    </label>
                  </div>
                `}
              </div>
            </div>
          </div>
        </div>`;
      }).join('')}
    </div>

    <!-- Next steps -->
    ${readyReq >= reqCount ? `
      <div class="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
        <div class="text-green-800 font-bold mb-1">✅ All required documents ready!</div>
        <p class="text-sm text-green-700">You appear to have all required documents ready. Proceed to the official portal to submit your application.</p>
      </div>
    ` : `
      <div class="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4">
        <div class="text-yellow-800 font-bold mb-1">⚠️ ${reqCount - readyReq} required document${reqCount-readyReq>1?'s':''} still needed</div>
        <p class="text-sm text-yellow-700">Mark documents as ready when you have them, then proceed to the official portal.</p>
      </div>
    `}

    <a href="${scheme.officialLink}" target="_blank" rel="noopener noreferrer" class="btn-primary w-full py-3 text-sm font-semibold flex items-center justify-center gap-2">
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
  <div class="max-w-4xl mx-auto px-3 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold text-gray-900">Saved Schemes</h1>
      <p class="text-sm text-gray-500 mt-0.5">Your saved scholarship schemes and reminder preferences</p>
    </div>

    ${saved.length === 0 ? `
      <div class="bg-white rounded-xl p-10 text-center shadow-sm border border-gray-100">
        <div class="text-5xl mb-3">📌</div>
        <h3 class="font-bold text-gray-700 mb-2">No saved schemes yet</h3>
        <p class="text-sm text-gray-500 mb-4">Browse schemes and click the bookmark icon to save them here.</p>
        <button onclick="AppState.navigate('schemes')" class="btn-primary px-5 py-2 text-sm">Browse Schemes →</button>
      </div>
    ` : `
      <div class="space-y-3">
        ${saved.map(s => {
          const hasReminder = (user.reminderSchemes || []).includes(s.id);
          return `
          <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div class="flex items-start justify-between gap-2 mb-2">
              <div class="flex-1 min-w-0">
                ${utils.categoryBadge(s.category)}
                <h3 class="font-bold text-gray-900 text-sm mt-1">${s.name}</h3>
              </div>
              <button onclick="toggleSave('${s.id}', event)" class="text-indigo-600 p-1">${icons.bookmarkFilled}</button>
            </div>
            <p class="text-sm text-gray-500 mb-2 leading-relaxed">${s.shortSummary}</p>
            <div class="flex items-center gap-4 text-xs text-gray-500 mb-3">
              <span>${icons.calendar} ${utils.formatDate(s.deadline)}</span>
              ${utils.daysLabel(s.deadline)}
            </div>
            <!-- Reminder toggle -->
            <div class="flex items-center justify-between bg-indigo-50 rounded-lg px-3 py-2 mb-3">
              <div class="text-xs text-indigo-700">
                ${hasReminder ? '🔔 Deadline reminder: <strong>ON</strong>' : '🔕 Deadline reminder: <strong>OFF</strong>'}
                <span class="text-indigo-500 ml-1">(demo feature — opt-in)</span>
              </div>
              <button onclick="toggleReminder('${s.id}')" class="text-xs font-medium text-indigo-600 hover:underline">
                ${hasReminder ? 'Turn off' : 'Turn on'}
              </button>
            </div>
            <div class="flex gap-2 flex-wrap">
              <button onclick="AppState.navigate('scheme-detail', {id:'${s.id}'})" class="btn-primary text-xs px-3 py-1.5">View Details</button>
              <button onclick="AppState.navigate('eligibility', {id:'${s.id}'})" class="btn-outline text-xs px-3 py-1.5">Check Eligibility</button>
              <button onclick="AppState.navigate('doc-checklist', {id:'${s.id}'})" class="btn-outline text-xs px-3 py-1.5">Doc Checklist</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    `}
  </div>`;
}

// ============================================================
// MY APPLICATIONS
// ============================================================
function renderMyApplications(user) {
  const apps = user.applications || [];

  const stepLabels = { preparing: 1, shortlisted: 2, selected: 3, declined: 0 };
  const steps = ['Saving / Preparing', 'Shortlisted', 'Selected'];

  return `
  <div class="max-w-3xl mx-auto px-3 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold text-gray-900">My Applications</h1>
      <p class="text-sm text-gray-500 mt-0.5">Preparation progress and application status — demo data</p>
    </div>

    <div class="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 text-xs text-blue-800">
      ${icons.info} Applications are prepared here and submitted on the <strong>official government portal</strong>. This prototype does not submit applications.
    </div>

    ${apps.length === 0 ? `
      <div class="bg-white rounded-xl p-10 text-center shadow-sm border border-gray-100">
        <div class="text-4xl mb-3">📄</div>
        <p class="text-sm text-gray-500 mb-3">No applications in progress yet.</p>
        <button onclick="AppState.navigate('schemes')" class="btn-primary text-sm px-5 py-2">Browse Schemes →</button>
      </div>
    ` : apps.map(a => {
      const scheme = APP_DATA.getSchemeById(a.schemeId);
      if (!scheme) return '';
      const step = stepLabels[a.status] || 0;
      return `
        <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
          <div class="flex items-start justify-between gap-2 mb-3">
            <div>
              <h3 class="font-bold text-gray-900 text-sm">${scheme.name}</h3>
              <p class="text-xs text-gray-400 mt-0.5">Source: ${scheme.source} · ${a.applied ? 'Applied: ' + utils.formatDate(a.applied) : 'Preparing...'}</p>
            </div>
            ${utils.statusBadge(a.status)}
          </div>

          <!-- Progress tracker -->
          <div class="flex items-center justify-between mb-4 relative">
            <div class="absolute left-0 right-0 top-3 h-0.5 bg-gray-200 z-0"></div>
            <div class="absolute left-0 top-3 h-0.5 bg-indigo-500 z-0 transition-all" style="width: ${step >= 3 ? '100' : step === 2 ? '50' : step === 1 ? '0' : '0'}%"></div>
            ${steps.map((s, i) => `
              <div class="flex flex-col items-center z-10">
                <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold
                  ${i < step ? 'bg-indigo-600 border-indigo-600 text-white' : i === step - 1 ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-gray-300 text-gray-400'}">
                  ${i < step ? '✓' : i + 1}
                </div>
                <div class="text-xs text-gray-500 mt-1 text-center max-w-16">${s}</div>
              </div>
            `).join('')}
          </div>

          <div class="flex gap-2 flex-wrap">
            <button onclick="AppState.navigate('scheme-detail', {id:'${scheme.id}'})" class="btn-outline text-xs px-3 py-1.5">View Scheme</button>
            <button onclick="AppState.navigate('doc-checklist', {id:'${scheme.id}'})" class="btn-outline text-xs px-3 py-1.5">Doc Checklist</button>
            <a href="${scheme.officialLink}" target="_blank" rel="noopener noreferrer" class="btn-primary text-xs px-3 py-1.5 inline-flex items-center gap-1">
              Official Portal ${icons.external}
            </a>
          </div>
        </div>`;
    }).join('')}

    <div class="bg-indigo-50 border border-indigo-200 rounded-xl p-3 text-xs text-indigo-700">
      To add more schemes to your application list, browse schemes and save them. Begin document preparation using the checklist.
    </div>
  </div>`;
}

// ============================================================
// NOTIFICATIONS
// ============================================================
function renderNotifications(user) {
  const notifs = user.notifications || [];

  return `
  <div class="max-w-2xl mx-auto px-3 py-5">
    <div class="mb-5 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-extrabold text-gray-900">Notifications</h1>
        <p class="text-sm text-gray-500 mt-0.5">In-app demo notifications only</p>
      </div>
      ${notifs.some(n => !n.read) ? `
        <button onclick="markAllRead()" class="text-xs text-indigo-600 hover:underline font-medium">Mark all read</button>
      ` : ''}
    </div>

    ${notifs.length === 0 ? `
      <div class="bg-white rounded-xl p-10 text-center shadow-sm border border-gray-100">
        <div class="text-4xl mb-3">🔔</div>
        <p class="text-sm text-gray-500">No notifications yet.</p>
      </div>
    ` : notifs.map(n => `
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-3 ${!n.read ? 'border-l-4 border-l-indigo-500' : ''}">
        <div class="flex items-start gap-3">
          <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${n.type === 'selection' ? 'bg-green-100 text-green-600' : n.type === 'deadline' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}">
            ${n.type === 'selection' ? icons.award : n.type === 'deadline' ? icons.calendar : icons.bell}
          </div>
          <div class="flex-1">
            <div class="font-semibold text-sm text-gray-800 flex items-center gap-2">
              ${n.title}
              ${!n.read ? '<span class="inline-block w-2 h-2 bg-indigo-500 rounded-full"></span>' : ''}
            </div>
            <p class="text-sm text-gray-600 mt-1">${n.message}</p>
            <div class="text-xs text-gray-400 mt-1">${utils.formatDate(n.date)}</div>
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
  return `
  <div class="max-w-2xl mx-auto px-3 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold text-gray-900">My Profile</h1>
      <p class="text-sm text-gray-500 mt-0.5">Your details used for eligibility checks — demo data</p>
    </div>

    <!-- Privacy note -->
    <div class="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 text-xs text-blue-800">
      ${icons.shield} <strong>Privacy:</strong> Only you can see your full profile. Faculty can only view details relevant to a specific scholarship you've applied for, and only with your consent. This is demo data — no real personal information is stored.
    </div>

    <!-- Profile card -->
    <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
      <div class="flex items-center gap-4 mb-4">
        <div class="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-xl">${user.avatar}</div>
        <div>
          <h2 class="text-xl font-extrabold text-gray-900">${user.name}</h2>
          <div class="text-sm text-gray-500">${user.email}</div>
          <div class="mt-1">${utils.categoryBadge(user.category)}</div>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3 text-sm">
        ${[
          { label: 'Course', value: user.course },
          { label: 'Year', value: `Year ${user.year}` },
          { label: 'College', value: user.college },
          { label: 'State', value: user.state },
          { label: 'CGPA', value: user.cgpa },
          { label: 'Attendance', value: `${user.attendance}%` },
          { label: 'Annual Income', value: `₹${(user.annualIncome||0).toLocaleString('en-IN')}` },
          { label: 'Gender', value: user.gender }
        ].map(f => `
          <div class="bg-gray-50 rounded-lg p-2.5">
            <div class="text-xs text-gray-400 font-medium mb-0.5">${f.label}</div>
            <div class="font-semibold text-gray-800 text-sm">${f.value}</div>
          </div>
        `).join('')}
      </div>
      ${user.achievements && user.achievements.length > 0 ? `
        <div class="mt-3 bg-gray-50 rounded-lg p-2.5">
          <div class="text-xs text-gray-400 font-medium mb-1">Achievements</div>
          ${user.achievements.map(a => `<div class="text-sm text-gray-700 flex items-start gap-1"><span class="text-yellow-500">${icons.star}</span>${a}</div>`).join('')}
        </div>
      ` : ''}
    </div>

    <!-- Consent preferences -->
    <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
      <h3 class="font-bold text-gray-800 mb-2 flex items-center gap-2">${icons.shield} Consent & Sharing Preferences</h3>
      <div class="space-y-2 text-sm">
        <label class="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked class="accent-indigo-600 w-4 h-4" /> 
          <span class="text-gray-700">Allow my college scholarship coordinator to view my academic details for scholarships I apply to</span>
        </label>
        <label class="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked class="accent-indigo-600 w-4 h-4" /> 
          <span class="text-gray-700">Allow sharing of uploaded documents for scholarship verification (demo — no real upload)</span>
        </label>
        <label class="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" class="accent-indigo-600 w-4 h-4" /> 
          <span class="text-gray-700">Receive deadline reminder notifications (opt-in)</span>
        </label>
      </div>
      <div class="mt-2 text-xs text-gray-400">These preferences are demo settings and not saved between sessions.</div>
    </div>

    <div class="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
      <strong>⚠️ Demo data:</strong> All profile information shown is sample demo content. Use Priya Sharma, Arjun Mehta, or Fatima Khan demo accounts to test different student scenarios.
    </div>
  </div>`;
}
