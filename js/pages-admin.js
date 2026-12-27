// ============================================================
// ADMIN PAGES & USER TESTING FEEDBACK FORM
// ============================================================

function renderAdminDashboard(user) {
  const pendingReports = APP_DATA.outdatedReports.filter(r => r.status === 'pending').length;

  return `
  <div class="max-w-5xl mx-auto px-3 sm:px-5 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold sp-text-primary tracking-tight">Admin Dashboard</h1>
      <p class="text-xs sm:text-sm sp-text-muted mt-0.5">Manage scheme listings, source links, notices, and audit logs — demo prototype</p>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
      ${[
        { label: 'Listed Schemes', value: APP_DATA.schemes.length, accent: 'text-navy-800 dark:text-amber-400', icon: icons.doc, page: 'admin-schemes' },
        { label: 'Demo Users', value: APP_DATA.users.length, accent: 'text-navy-800 dark:text-sky-400', icon: icons.user, page: 'admin-users' },
        { label: 'Outdated Reports', value: pendingReports, accent: 'text-saffron-600 dark:text-amber-400', icon: icons.flag, page: 'admin-reports' },
        { label: 'Audit Entries', value: APP_DATA.collegeScholarships[0].auditTrail.length, accent: 'text-forest-600 dark:text-emerald-400', icon: icons.shield, page: 'admin-audit' }
      ].map(s => `
        <button type="button" onclick="AppState.navigate('${s.page}')" class="sp-card sp-card-hover p-3.5 text-left cursor-pointer">
          <div class="flex items-center justify-between mb-1">
            <span class="${s.accent}">${s.icon}</span>
            <span class="text-2xl font-extrabold sp-text-primary">${s.value}</span>
          </div>
          <div class="text-xs sp-text-muted font-semibold">${s.label}</div>
        </button>
      `).join('')}
    </div>

    <!-- Quick actions -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
      <div class="sp-card p-4">
        <h2 class="font-bold sp-text-primary mb-3 flex items-center gap-2 text-sm">${icons.doc} Scheme Directory & Accuracy</h2>
        <div class="space-y-2">
          <button onclick="AppState.navigate('admin-schemes')" class="w-full btn-primary text-xs sm:text-sm py-2">Manage All-State Schemes (${APP_DATA.schemes.length})</button>
          <button onclick="AppState.navigate('admin-reports')" class="w-full btn-outline text-xs sm:text-sm py-2">Review Outdated Reports (${pendingReports} pending)</button>
        </div>
      </div>
      <div class="sp-card p-4">
        <h2 class="font-bold sp-text-primary mb-3 flex items-center gap-2 text-sm">${icons.user} Roles & Governance</h2>
        <div class="space-y-2">
          <button onclick="AppState.navigate('admin-users')" class="w-full btn-primary text-xs sm:text-sm py-2">Manage Users & Faculty Access</button>
          <button onclick="AppState.navigate('admin-audit')" class="w-full btn-outline text-xs sm:text-sm py-2">View Platform Audit Trail</button>
        </div>
      </div>
    </div>

    <!-- SUPABASE CLOUD DATABASE STATUS -->
    <div class="bg-navy-900 dark:bg-navy-950 border border-navy-800 rounded-2xl p-4 text-white mb-4 shadow-sm">
      <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span class="font-bold text-sm">Supabase Connection</span>
        </div>
        <span class="text-[11px] bg-emerald-950 text-emerald-300 border border-emerald-700 px-2.5 py-0.5 rounded-full font-semibold">Connected</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-navy-100 mb-3">
        <div><strong>Project URL:</strong> <code class="text-amber-300 font-mono">https://irsarlqrivvgjnyszuqw.supabase.co</code></div>
        <div><strong>Key Type:</strong> <code class="text-emerald-300 font-mono">Publishable (browser-safe)</code></div>
      </div>
      <div class="text-xs text-navy-200 flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-navy-800">
        <span>Schema available in <code class="text-white">supabase-schema.sql</code>.</span>
        <button onclick="utils.toast('Syncing with Supabase...', 'info'); SupabaseService.syncDatabase();" class="text-xs font-bold text-amber-300 hover:text-amber-200 underline">
          Sync Database Now →
        </button>
      </div>
    </div>

    <!-- Platform notices -->
    <div class="sp-card p-4 mb-4">
      <div class="flex items-center justify-between mb-3">
        <h2 class="font-bold sp-text-primary flex items-center gap-2 text-sm">${icons.bell} College & Portal Notices</h2>
        <button onclick="utils.toast('Add notice — demo action', 'info')" class="btn-primary text-xs px-3 py-1.5">+ Add Notice</button>
      </div>
      ${APP_DATA.notices.map(n => `
        <div class="flex items-start gap-3 py-2.5 border-b sp-divider last:border-0">
          <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full mt-0.5 flex-shrink-0 ${n.pinned ? 'bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800' : 'sp-card-muted sp-text-muted'}">${n.pinned ? 'Pinned' : n.type}</span>
          <div class="flex-1 min-w-0">
            <div class="font-semibold text-xs sm:text-sm sp-text-primary">${n.title}</div>
            <div class="text-[11px] sp-text-muted">${n.source} · ${utils.formatDate(n.date)}</div>
          </div>
          <button onclick="utils.toast('Edit notice — demo', 'info')" class="text-xs font-semibold text-saffron-600 dark:text-amber-400 hover:underline flex-shrink-0">Edit</button>
        </div>
      `).join('')}
    </div>
  </div>`;
}

// ============================================================
// ADMIN SCHEME MANAGEMENT
// ============================================================
function renderAdminSchemes(user) {
  return `
  <div class="max-w-5xl mx-auto px-3 sm:px-5 py-5">
    <div class="mb-5 flex items-center justify-between flex-wrap gap-2">
      <div>
        <h1 class="text-2xl font-extrabold sp-text-primary">Scheme Management</h1>
        <p class="text-xs sm:text-sm sp-text-muted mt-0.5">Verify official links, source labels, deadlines, and sync changes with Supabase</p>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="syncAdminSchemesFromSupabase()" class="btn-outline text-xs sm:text-sm px-3 py-2">↻ Sync Supabase</button>
        <button onclick="showAdminSchemeModal()" class="btn-primary text-xs sm:text-sm px-4 py-2">+ Add Scheme</button>
      </div>
    </div>

    <div class="bg-saffron-50 dark:bg-amber-950/40 border border-saffron-200 dark:border-amber-800/60 rounded-xl p-3 mb-4 text-xs text-saffron-700 dark:text-amber-300">
      ⚠️ Prototype schemes below can be edited for demonstration and synced to Supabase (<code class="font-mono">public.schemes</code>) when your admin RLS policy & table are active.
    </div>

    <div class="sp-card overflow-hidden">
      ${APP_DATA.schemes.map((s, i) => `
        <div class="p-4 ${i < APP_DATA.schemes.length - 1 ? 'border-b sp-divider' : ''}">
          <div class="flex items-start gap-3">
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap mb-1">
                ${utils.deadlineBadge(s.deadline)}
                ${utils.categoryBadge(s.category)}
                <span class="text-[11px] sp-text-muted bg-warm-100 dark:bg-navy-800 px-2 py-0.5 rounded-full">${utils.escapeHtml(s.state)}</span>
                ${s.isVerified === false ? `<span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800">Needs Verification</span>` : ''}
              </div>
              <div class="font-bold text-sm sp-text-primary">${utils.escapeHtml(s.name)}</div>
              <div class="text-xs sp-text-muted mt-0.5">Source: ${utils.escapeHtml(s.source)} · Last checked: ${utils.formatDate(s.lastChecked)} · Amount: ${utils.escapeHtml(s.amount || '')}</div>
              <div class="text-xs sp-text-muted mt-0.5">Deadline: ${utils.formatDate(s.deadline)} · ${utils.daysLabel(s.deadline)}</div>
            </div>
            <div class="flex flex-col gap-1 flex-shrink-0 text-right">
              <button onclick="showAdminSchemeModal('${s.id}')" class="text-xs font-semibold text-navy-800 dark:text-amber-400 hover:underline cursor-pointer">Edit</button>
              <button onclick="markAdminSchemeVerified('${s.id}')" class="text-xs font-semibold text-forest-600 dark:text-emerald-400 hover:underline cursor-pointer">Mark Verified</button>
              <button onclick="deleteAdminScheme('${s.id}')" class="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer">Remove</button>
            </div>
          </div>
          <div class="mt-2">
            <a href="${utils.escapeHtml(s.officialLink)}" target="_blank" rel="noopener noreferrer" class="text-xs text-saffron-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1">
              ${utils.escapeHtml(s.officialLink)} ${icons.external}
            </a>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Admin Scheme Editor Modal -->
    <div id="adminSchemeModal" class="hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center px-3 pb-3">
      <div class="sp-card w-full max-w-lg p-5 shadow-2xl max-h-[88vh] overflow-y-auto">
        <h3 id="adminSchemeModalTitle" class="font-extrabold text-lg sp-text-primary mb-1">Edit Scheme</h3>
        <p class="text-xs sp-text-muted mb-3">Updates local directory and syncs to Supabase <code class="font-mono">schemes</code> table when permitted.</p>
        <form id="adminSchemeForm" onsubmit="saveAdminScheme(event)" class="space-y-3">
          <input type="hidden" id="adminSchemeId" name="id" />
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Scheme Name ✱</label>
            <input id="adminSchemeName" name="name" required class="form-input" placeholder="e.g. Karnataka SSP Post-Matric Scholarship" />
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Plain-language Summary ✱</label>
            <textarea id="adminSchemeSummary" name="shortSummary" rows="2" required class="form-input"></textarea>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold sp-text-secondary mb-1">State / Coverage</label>
              <select id="adminSchemeState" name="state" class="form-input">
                <option value="All India">All India</option>
                ${APP_DATA.allStates.map(st => `<option value="${st}">${st}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold sp-text-secondary mb-1">Deadline</label>
              <input id="adminSchemeDeadline" name="deadline" type="date" class="form-input" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold sp-text-secondary mb-1">Benefit / Amount</label>
              <input id="adminSchemeAmount" name="amount" class="form-input" placeholder="e.g. ₹25,000 per year" />
            </div>
            <div>
              <label class="block text-xs font-semibold sp-text-secondary mb-1">Annual Income Limit (₹)</label>
              <input id="adminSchemeIncomeLimit" name="incomeLimit" type="number" min="0" class="form-input" placeholder="e.g. 250000" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold sp-text-secondary mb-1">Official Source Label</label>
              <input id="adminSchemeSource" name="source" class="form-input" placeholder="e.g. SSP Karnataka Portal" />
            </div>
            <div>
              <label class="block text-xs font-semibold sp-text-secondary mb-1">Official Application URL ✱</label>
              <input id="adminSchemeLink" name="officialLink" type="url" required class="form-input" placeholder="https://ssp.postmatric.karnataka.gov.in" />
            </div>
          </div>
          <div class="flex gap-2 pt-2">
            <button type="submit" class="btn-forest flex-1 py-2.5 font-bold text-sm">Save & Sync</button>
            <button type="button" onclick="closeAdminSchemeModal()" class="btn-outline flex-1 py-2.5 text-sm">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  </div>`;
}

// ============================================================
// ADMIN USER MANAGEMENT
// ============================================================
function renderAdminUsers(user) {
  return `
  <div class="max-w-4xl mx-auto px-3 sm:px-5 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold sp-text-primary">User & Role Management</h1>
      <p class="text-xs sm:text-sm sp-text-muted mt-0.5">Demo accounts & faculty access — no real personal identifiers</p>
    </div>

    <div class="sp-card-muted p-3.5 mb-4 text-xs sp-text-secondary">
      ${icons.shield} All demo accounts use fictional names and test emails.
    </div>

    <div class="sp-card overflow-hidden">
      ${APP_DATA.users.map((u, i) => `
        <div class="p-4 ${i < APP_DATA.users.length - 1 ? 'border-b sp-divider' : ''} flex items-center gap-3">
          <div class="w-9 h-9 bg-navy-800 dark:bg-amber-500 rounded-full flex items-center justify-center text-white dark:text-navy-950 font-bold text-sm flex-shrink-0">${u.avatar}</div>
          <div class="flex-1 min-w-0">
            <div class="font-bold text-sm sp-text-primary">${u.name}</div>
            <div class="text-xs sp-text-muted">${u.email}</div>
            <div class="mt-1">${utils.statusBadge(u.role === 'student' ? 'preparing' : u.role)} <span class="text-[11px] sp-text-muted capitalize ml-1">${u.role}</span></div>
          </div>
          <div class="flex gap-3 flex-shrink-0">
            <button onclick="utils.toast('Edit role — demo', 'info')" class="text-xs font-semibold text-navy-800 dark:text-amber-400 hover:underline">Edit Role</button>
            <button onclick="utils.toast('Toggle access — demo', 'error')" class="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline">Disable</button>
          </div>
        </div>
      `).join('')}
    </div>
  </div>`;
}

// ============================================================
// ADMIN OUTDATED REPORTS
// ============================================================
function renderAdminReports(user) {
  return `
  <div class="max-w-3xl mx-auto px-3 sm:px-5 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold sp-text-primary">Outdated Info Reports</h1>
      <p class="text-xs sm:text-sm sp-text-muted mt-0.5">Review student flags for outdated deadlines, amounts, or links</p>
    </div>

    ${APP_DATA.outdatedReports.length === 0 ? `
      <div class="sp-card p-10 text-center">
        <div class="text-4xl mb-3">✅</div>
        <p class="text-sm sp-text-muted">No reports pending.</p>
      </div>
    ` : APP_DATA.outdatedReports.map(r => {
      const scheme = APP_DATA.getSchemeById(r.schemeId);
      const reporter = APP_DATA.getUserById(r.reportedBy);
      return `
        <div class="sp-card p-4 ${r.status === 'pending' ? 'border-l-4 border-l-saffron-500' : ''} mb-3">
          <div class="flex items-start justify-between gap-2 mb-2">
            <div>
              <div class="font-bold text-sm sp-text-primary">${scheme?.name || 'Unknown scheme'}</div>
              <div class="text-xs sp-text-muted">Reported by: ${reporter?.name || 'Unknown'} · ${utils.formatDate(r.date)}</div>
            </div>
            ${utils.statusBadge(r.status)}
          </div>
          <div class="bg-saffron-50 dark:bg-amber-950/40 rounded-lg p-2.5 text-xs sm:text-sm text-saffron-700 dark:text-amber-300 mb-3">${r.message}</div>
          <div class="flex gap-2 flex-wrap">
            <button onclick="utils.toast('Scheme verified and updated — demo', 'success')" class="btn-forest text-xs px-3 py-1.5">Mark Verified</button>
            <button onclick="utils.toast('Scheme queued for update — demo', 'info')" class="btn-outline text-xs px-3 py-1.5">Update Scheme</button>
            <button onclick="utils.toast('Report dismissed — demo', 'error')" class="btn-outline text-xs px-3 py-1.5">Dismiss</button>
          </div>
        </div>`;
    }).join('')}
  </div>`;
}

// ============================================================
// ADMIN AUDIT
// ============================================================
function renderAdminAudit(user) {
  const allAudit = APP_DATA.collegeScholarships.flatMap(c =>
    c.auditTrail.map(a => ({ ...a, scholarship: c.name }))
  ).sort((a, b) => new Date(b.date) - new Date(a.date));

  return `
  <div class="max-w-3xl mx-auto px-3 sm:px-5 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold sp-text-primary">Platform Audit Trail</h1>
      <p class="text-xs sm:text-sm sp-text-muted mt-0.5">Significant actions across college scholarships and platform settings</p>
    </div>

    <div class="sp-card-muted p-3.5 mb-4 text-xs sp-text-secondary">
      ${icons.shield} Records scholarship creation, criteria publishing, shortlisting, selection reasons, and overrides.
    </div>

    <div class="sp-card overflow-hidden">
      ${allAudit.map((a, i) => `
        <div class="p-4 ${i < allAudit.length - 1 ? 'border-b sp-divider' : ''}">
          <div class="flex items-start gap-3">
            <div class="w-2.5 h-2.5 bg-saffron-500 rounded-full mt-1.5 flex-shrink-0"></div>
            <div class="flex-1">
              <div class="flex items-center gap-2 flex-wrap mb-0.5">
                <span class="font-bold text-sm sp-text-primary">${a.action}</span>
                <span class="text-[11px] sp-text-muted bg-warm-100 dark:bg-navy-800 px-2 py-0.5 rounded-full">${a.scholarship}</span>
              </div>
              <div class="text-xs sm:text-sm sp-text-secondary">${a.detail}</div>
              <div class="text-[11px] sp-text-muted mt-1">By: ${a.by} · ${utils.formatDate(a.date)}</div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  </div>`;
}

// ============================================================
// ADMIN PROFILE
// ============================================================
function renderAdminProfile(user) {
  return `
  <div class="max-w-2xl mx-auto px-3 sm:px-5 py-5">
    <h1 class="text-2xl font-extrabold sp-text-primary mb-5">Admin Profile</h1>
    <div class="sp-card p-5 mb-4">
      <div class="flex items-center gap-4 mb-4">
        <div class="w-16 h-16 bg-navy-800 dark:bg-amber-500 rounded-full flex items-center justify-center text-white dark:text-navy-950 font-bold text-xl">${user.avatar}</div>
        <div>
          <h2 class="text-xl font-extrabold sp-text-primary">${user.name}</h2>
          <div class="text-sm sp-text-muted">${user.email}</div>
          <span class="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-navy-50 text-navy-800 border border-navy-200 dark:bg-navy-800 dark:text-navy-100 dark:border-navy-600 mt-1 capitalize">${user.role} Account</span>
        </div>
      </div>
      <div class="sp-card-muted p-3 text-xs sm:text-sm sp-text-secondary">
        Admin access: Manage scheme directory listings, official portal links, last-checked dates, college notices, faculty access, and audit logs.
      </div>
    </div>
    <div class="bg-saffron-50 dark:bg-amber-950/40 border border-saffron-200 dark:border-amber-800/60 rounded-xl p-3 text-xs text-saffron-700 dark:text-amber-300">
      <strong>⚠️ Demo account:</strong> Prototype testing only.
    </div>
  </div>`;
}

// ============================================================
// USER TESTING FEEDBACK FORM
// ============================================================
function renderFeedbackForm(user) {
  return `
  <div class="max-w-2xl mx-auto px-3 sm:px-5 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold sp-text-primary">User Testing Feedback</h1>
      <p class="text-xs sm:text-sm sp-text-muted mt-0.5">Capture prototype testing observations — not proof of service validation</p>
    </div>

    <div class="sp-card-muted p-3.5 mb-4 text-xs sp-text-secondary">
      ${icons.info} Treat findings as prototype feedback to improve clarity, navigation, and perceived fairness.
    </div>

    <form onsubmit="submitFeedback(event)" class="space-y-3.5">
      <div class="sp-card p-4">
        <label class="block font-bold sp-text-primary mb-2 text-sm">Which task were you testing?</label>
        <select name="task" class="form-input">
          <option value="">— Select task —</option>
          <optgroup label="Student Tasks">
            <option>Find a relevant scholarship scheme</option>
            <option>Check likely eligibility for a scheme</option>
            <option>Identify documents needed for a scheme</option>
            <option>Find the official application link</option>
            <option>Save a scheme or set a deadline reminder</option>
          </optgroup>
          <optgroup label="Faculty Tasks">
            <option>Set scholarship criteria and weights</option>
            <option>Review a ranked applicant list</option>
            <option>Shortlist applicants</option>
            <option>Select a student and record a reason</option>
          </optgroup>
        </select>
      </div>

      <div class="sp-card p-4">
        <label class="block font-bold sp-text-primary mb-2 text-sm">Could you complete the task?</label>
        <div class="flex gap-4 flex-wrap">
          ${['Yes, easily', 'Yes, with difficulty', 'Partially', 'No'].map(v => `
            <label class="flex items-center gap-2 text-xs sm:text-sm sp-text-secondary cursor-pointer">
              <input type="radio" name="completion" value="${v}" class="accent-amber-600"> ${v}
            </label>
          `).join('')}
        </div>
      </div>

      <div class="sp-card p-4">
        <label class="block font-bold sp-text-primary mb-2 text-sm">Was it clear that eligibility results are guidance only (not official)?</label>
        <div class="flex gap-4">
          ${['Yes', 'No', 'Not sure'].map(v => `
            <label class="flex items-center gap-2 text-xs sm:text-sm sp-text-secondary cursor-pointer">
              <input type="radio" name="clarity" value="${v}" class="accent-amber-600"> ${v}
            </label>
          `).join('')}
        </div>
      </div>

      <div class="sp-card p-4">
        <label class="block font-bold sp-text-primary mb-2 text-sm">Faculty flow: Did ranking and selection feel fair and explainable?</label>
        <div class="flex gap-3 flex-wrap">
          ${['Strongly agree', 'Agree', 'Neutral', 'Disagree', 'N/A'].map(v => `
            <label class="flex items-center gap-2 text-xs sm:text-sm sp-text-secondary cursor-pointer">
              <input type="radio" name="fairness" value="${v}" class="accent-amber-600"> ${v}
            </label>
          `).join('')}
        </div>
      </div>

      <div class="sp-card p-4">
        <label class="block font-bold sp-text-primary mb-2 text-sm">Confidence in the scheme information (1 = low, 5 = high)</label>
        <div class="flex gap-5">
          ${[1,2,3,4,5].map(v => `
            <label class="flex flex-col items-center gap-1 text-xs sm:text-sm sp-text-secondary cursor-pointer">
              <input type="radio" name="confidence" value="${v}" class="accent-amber-600">
              <span>${v}</span>
            </label>
          `).join('')}
        </div>
      </div>

      <div class="sp-card p-4">
        <label class="block font-bold sp-text-primary mb-2 text-sm">Any navigation issues or confusion?</label>
        <textarea name="navIssues" rows="2" placeholder="Describe any places where you got lost or confused..." class="form-input"></textarea>
      </div>

      <div class="sp-card p-4">
        <label class="block font-bold sp-text-primary mb-2 text-sm">Additional notes or suggestions</label>
        <textarea name="other" rows="3" placeholder="What worked well? What should be improved?" class="form-input"></textarea>
      </div>

      <button type="submit" class="w-full btn-primary py-3 font-bold text-sm">Submit Feedback (Demo + Supabase Sync)</button>
    </form>
  </div>`;
}
