// ============================================================
// ADMIN PAGES
// ============================================================

function renderAdminDashboard(user) {
  return `
  <div class="max-w-4xl mx-auto px-3 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold text-gray-900">Admin Dashboard</h1>
      <p class="text-sm text-gray-500 mt-0.5">Platform management — demo prototype</p>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
      ${[
        { label: 'Demo Schemes', value: APP_DATA.schemes.length, color: 'blue', icon: icons.doc, page: 'admin-schemes' },
        { label: 'Demo Users', value: APP_DATA.users.length, color: 'purple', icon: icons.user, page: 'admin-users' },
        { label: 'Outdated Reports', value: APP_DATA.outdatedReports.filter(r => r.status==='pending').length, color: 'orange', icon: icons.flag, page: 'admin-reports' },
        { label: 'Audit Entries', value: APP_DATA.collegeScholarships[0].auditTrail.length, color: 'green', icon: icons.shield, page: 'admin-audit' }
      ].map(s => `
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow" onclick="AppState.navigate('${s.page}')">
          <div class="flex items-center justify-between mb-1">
            <span class="text-${s.color}-500">${s.icon}</span>
            <span class="text-2xl font-extrabold text-gray-800">${s.value}</span>
          </div>
          <div class="text-xs text-gray-500 font-medium">${s.label}</div>
        </div>
      `).join('')}
    </div>

    <!-- Quick actions -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <h2 class="font-bold text-gray-800 mb-3 flex items-center gap-2">${icons.doc} Scheme Management</h2>
        <div class="space-y-2">
          <button onclick="AppState.navigate('admin-schemes')" class="w-full btn-primary text-sm py-2">Manage All-State Schemes (${APP_DATA.schemes.length})</button>
          <button onclick="AppState.navigate('admin-reports')" class="w-full btn-outline text-sm py-2">Review Outdated Reports (${APP_DATA.outdatedReports.filter(r=>r.status==='pending').length} pending)</button>
        </div>
      </div>
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <h2 class="font-bold text-gray-800 mb-3 flex items-center gap-2">${icons.user} User Management</h2>
        <div class="space-y-2">
          <button onclick="AppState.navigate('admin-users')" class="w-full btn-primary text-sm py-2">Manage Demo Users</button>
          <button onclick="AppState.navigate('admin-audit')" class="w-full btn-outline text-sm py-2">View Audit Trail</button>
        </div>
      </div>
    </div>

    <!-- SUPABASE CLOUD DATABASE STATUS -->
    <div class="bg-gradient-to-r from-emerald-950 to-slate-900 border border-emerald-800 rounded-2xl p-4 text-white mb-4 shadow-sm">
      <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span class="font-bold text-sm">Supabase Database Integration</span>
        </div>
        <span class="text-xs bg-emerald-900/80 text-emerald-300 border border-emerald-700 px-2 py-0.5 rounded-full">Active</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300 mb-3">
        <div><strong>Project URL:</strong> <code class="text-emerald-300 font-mono">https://irsarlqrivvgjnyszuqw.supabase.co</code></div>
        <div><strong>Publishable Key:</strong> <code class="text-emerald-300 font-mono">sb_publishable_...T1Pp</code></div>
      </div>
      <div class="text-xs text-slate-400 flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-800">
        <span>SQL schema ready in <code class="text-slate-200">supabase-schema.sql</code> for database table provisioning.</span>
        <button onclick="utils.toast('Syncing with Supabase...', 'info'); SupabaseService.syncDatabase();" class="text-xs font-semibold text-emerald-300 hover:text-emerald-200 underline">
          Sync Database Now →
        </button>
      </div>
    </div>

    <!-- Platform notices -->
    <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
      <div class="flex items-center justify-between mb-3">
        <h2 class="font-bold text-gray-800 flex items-center gap-2">${icons.bell} College Notices</h2>
        <button onclick="utils.toast('Add notice feature — demo', 'info')" class="btn-primary text-xs px-3 py-1.5">+ Add Notice</button>
      </div>
      ${APP_DATA.notices.map(n => `
        <div class="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
          <span class="text-xs px-1.5 py-0.5 rounded mt-0.5 ${n.pinned ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'} flex-shrink-0">${n.pinned ? 'Pinned' : n.type}</span>
          <div class="flex-1 min-w-0">
            <div class="font-medium text-sm text-gray-800">${n.title}</div>
            <div class="text-xs text-gray-400">${n.source} · ${utils.formatDate(n.date)}</div>
          </div>
          <button onclick="utils.toast('Edit notice — demo', 'info')" class="text-xs text-indigo-600 hover:underline flex-shrink-0">Edit</button>
        </div>
      `).join('')}
    </div>

    <div class="bg-slate-800 rounded-xl p-4 text-white">
      <h2 class="font-bold mb-2 flex items-center gap-2">${icons.shield} Admin Responsibilities</h2>
      <ul class="text-sm space-y-1 text-slate-300">
        <li>• Manage demo scheme listings, official links, and last-checked dates</li>
        <li>• Review and resolve outdated scheme reports</li>
        <li>• Manage faculty access and demo user roles</li>
        <li>• Monitor audit trail for significant actions</li>
        <li>• Publish college notices with source labels</li>
      </ul>
    </div>
  </div>`;
}

// ============================================================
// ADMIN SCHEME MANAGEMENT
// ============================================================
function renderAdminSchemes(user) {
  return `
  <div class="max-w-4xl mx-auto px-3 py-5">
    <div class="mb-5 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-extrabold text-gray-900">Scheme Management</h1>
        <p class="text-sm text-gray-500 mt-0.5">Demo scheme listings — all sample data</p>
      </div>
      <button onclick="utils.toast('Add scheme — demo feature', 'info')" class="btn-primary text-sm px-4 py-2">+ Add Scheme</button>
    </div>

    <div class="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 text-xs text-amber-800">
      ⚠️ All schemes below are <strong>sample demo data</strong> created for prototype testing. Admin can update official links, source labels, and last-checked dates.
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      ${APP_DATA.schemes.map((s, i) => `
        <div class="p-4 ${i < APP_DATA.schemes.length - 1 ? 'border-b border-gray-100' : ''}">
          <div class="flex items-start gap-3">
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap mb-1">
                ${utils.categoryBadge(s.category)}
                <span class="text-xs text-gray-400">${s.type}</span>
              </div>
              <div class="font-semibold text-sm text-gray-800">${s.name}</div>
              <div class="text-xs text-gray-500 mt-0.5">Source: ${s.source} · Last checked: ${utils.formatDate(s.lastChecked)}</div>
              <div class="text-xs text-gray-400 mt-0.5">Deadline: ${utils.formatDate(s.deadline)} · ${utils.daysLabel(s.deadline)}</div>
            </div>
            <div class="flex flex-col gap-1 flex-shrink-0">
              <button onclick="utils.toast('Edit scheme — demo', 'info')" class="text-xs text-indigo-600 hover:underline">Edit</button>
              <button onclick="utils.toast('Update last-checked date — demo', 'info')" class="text-xs text-green-600 hover:underline">Update</button>
              <button onclick="utils.toast('Remove scheme — demo', 'error')" class="text-xs text-red-500 hover:underline">Remove</button>
            </div>
          </div>
          <div class="mt-2">
            <a href="${s.officialLink}" target="_blank" rel="noopener noreferrer" class="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1">
              ${s.officialLink} ${icons.external}
            </a>
          </div>
        </div>
      `).join('')}
    </div>
  </div>`;
}

// ============================================================
// ADMIN USER MANAGEMENT
// ============================================================
function renderAdminUsers(user) {
  return `
  <div class="max-w-4xl mx-auto px-3 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold text-gray-900">User Management</h1>
      <p class="text-sm text-gray-500 mt-0.5">Demo user accounts — no real personal data</p>
    </div>

    <div class="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 text-xs text-blue-800">
      ${icons.shield} All demo accounts below use fictional names and test email addresses. No real student data is stored.
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      ${APP_DATA.users.map((u, i) => `
        <div class="p-4 ${i < APP_DATA.users.length - 1 ? 'border-b border-gray-100' : ''} flex items-center gap-3">
          <div class="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-sm flex-shrink-0">${u.avatar}</div>
          <div class="flex-1 min-w-0">
            <div class="font-semibold text-sm text-gray-800">${u.name}</div>
            <div class="text-xs text-gray-500">${u.email}</div>
            <div class="mt-0.5">${utils.statusBadge(u.role === 'student' ? 'pending' : u.role)} <span class="text-xs text-gray-400 capitalize ml-1">${u.role}</span></div>
          </div>
          <div class="flex gap-2 flex-shrink-0">
            <button onclick="utils.toast('Edit user role — demo', 'info')" class="text-xs text-indigo-600 hover:underline">Edit Role</button>
            <button onclick="utils.toast('Disable user — demo', 'error')" class="text-xs text-red-500 hover:underline">Disable</button>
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
  <div class="max-w-3xl mx-auto px-3 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold text-gray-900">Outdated Info Reports</h1>
      <p class="text-sm text-gray-500 mt-0.5">Reports from students about potentially outdated scheme information</p>
    </div>

    ${APP_DATA.outdatedReports.length === 0 ? `
      <div class="bg-white rounded-xl p-10 text-center shadow-sm border border-gray-100">
        <div class="text-4xl mb-3">✅</div>
        <p class="text-sm text-gray-500">No reports pending.</p>
      </div>
    ` : APP_DATA.outdatedReports.map(r => {
      const scheme = APP_DATA.getSchemeById(r.schemeId);
      const reporter = APP_DATA.getUserById(r.reportedBy);
      return `
        <div class="bg-white rounded-xl p-4 shadow-sm border ${r.status === 'pending' ? 'border-orange-200' : 'border-gray-100'} mb-3">
          <div class="flex items-start justify-between gap-2 mb-2">
            <div>
              <div class="font-semibold text-sm text-gray-800">${scheme?.name || 'Unknown scheme'}</div>
              <div class="text-xs text-gray-500">Reported by: ${reporter?.name || 'Unknown'} · ${utils.formatDate(r.date)}</div>
            </div>
            ${utils.statusBadge(r.status)}
          </div>
          <div class="bg-orange-50 rounded-lg p-2.5 text-sm text-orange-800 mb-3">${r.message}</div>
          <div class="flex gap-2">
            <button onclick="utils.toast('Scheme verified and updated — demo', 'success')" class="btn-primary text-xs px-3 py-1.5">Mark Verified</button>
            <button onclick="utils.toast('Scheme marked for update — demo', 'info')" class="btn-outline text-xs px-3 py-1.5">Update Scheme</button>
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
  <div class="max-w-3xl mx-auto px-3 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold text-gray-900">Platform Audit Trail</h1>
      <p class="text-sm text-gray-500 mt-0.5">Significant actions recorded across all scholarships</p>
    </div>

    <div class="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4 text-xs text-slate-700">
      ${icons.shield} This audit trail records scholarship creation, criteria publishing, shortlisting, selection decisions, and any overrides. Used for transparency and accountability.
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      ${allAudit.map((a, i) => `
        <div class="p-4 ${i < allAudit.length - 1 ? 'border-b border-gray-100' : ''}">
          <div class="flex items-start gap-3">
            <div class="w-2 h-2 bg-slate-400 rounded-full mt-2 flex-shrink-0"></div>
            <div class="flex-1">
              <div class="flex items-center gap-2 flex-wrap mb-0.5">
                <span class="font-semibold text-sm text-gray-800">${a.action}</span>
                <span class="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">${a.scholarship}</span>
              </div>
              <div class="text-sm text-gray-600">${a.detail}</div>
              <div class="text-xs text-gray-400 mt-1">By: ${a.by} · ${utils.formatDate(a.date)}</div>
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
  <div class="max-w-2xl mx-auto px-3 py-5">
    <h1 class="text-2xl font-extrabold text-gray-900 mb-5">Admin Profile</h1>
    <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
      <div class="flex items-center gap-4 mb-4">
        <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-700 font-bold text-xl">${user.avatar}</div>
        <div>
          <h2 class="text-xl font-extrabold text-gray-900">${user.name}</h2>
          <div class="text-sm text-gray-500">${user.email}</div>
          <div class="text-xs text-slate-600 font-medium mt-1 capitalize">${user.role} Account</div>
        </div>
      </div>
      <div class="bg-slate-50 rounded-lg p-3 text-sm text-gray-700">
        Admin access: Full platform management including scheme listings, user roles, audit trail, and college notices. All actions are logged.
      </div>
    </div>
    <div class="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
      <strong>⚠️ Demo account:</strong> This admin account is for prototype testing only. No real platform settings are changed.
    </div>
  </div>`;
}

// ============================================================
// FEEDBACK FORM
// ============================================================
function renderFeedbackForm(user) {
  return `
  <div class="max-w-2xl mx-auto px-3 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold text-gray-900">User Testing Feedback</h1>
      <p class="text-sm text-gray-500 mt-0.5">Share your experience with this prototype — testing notes</p>
    </div>

    <div class="bg-indigo-50 border border-indigo-200 rounded-xl p-3 mb-4 text-xs text-indigo-800">
      ${icons.info} This feedback helps improve the prototype. It is <strong>not</strong> submitted to any government body or used for real applications. Treat findings as prototype feedback, not validation of a live service.
    </div>

    <form onsubmit="submitFeedback(event)" class="space-y-4">
      <!-- Task completed -->
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <label class="block font-semibold text-gray-800 mb-2 text-sm">Which task were you testing?</label>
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

      <!-- Completion -->
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <label class="block font-semibold text-gray-800 mb-2 text-sm">Could you complete the task?</label>
        <div class="flex gap-4">
          ${['Yes, easily', 'Yes, with difficulty', 'Partially', 'No'].map(v => `
            <label class="flex items-center gap-2 text-sm cursor-pointer">
              <input type="radio" name="completion" value="${v}" class="accent-indigo-600"> ${v}
            </label>
          `).join('')}
        </div>
      </div>

      <!-- Understanding -->
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <label class="block font-semibold text-gray-800 mb-2 text-sm">Was it clear that eligibility results are guidance only (not official)?</label>
        <div class="flex gap-4">
          ${['Yes', 'No', 'Not sure'].map(v => `
            <label class="flex items-center gap-2 text-sm cursor-pointer">
              <input type="radio" name="clarity" value="${v}" class="accent-indigo-600"> ${v}
            </label>
          `).join('')}
        </div>
      </div>

      <!-- Fairness (faculty) -->
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <label class="block font-semibold text-gray-800 mb-2 text-sm">If you tested the faculty flow: Did the ranking and selection process feel fair and transparent?</label>
        <div class="flex gap-3 flex-wrap">
          ${['Strongly agree', 'Agree', 'Neutral', 'Disagree', 'N/A'].map(v => `
            <label class="flex items-center gap-2 text-sm cursor-pointer">
              <input type="radio" name="fairness" value="${v}" class="accent-purple-600"> ${v}
            </label>
          `).join('')}
        </div>
      </div>

      <!-- Confidence -->
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <label class="block font-semibold text-gray-800 mb-2 text-sm">How confident did you feel about the scheme information? (1 = not confident, 5 = very confident)</label>
        <div class="flex gap-4">
          ${[1,2,3,4,5].map(v => `
            <label class="flex flex-col items-center gap-1 text-sm cursor-pointer">
              <input type="radio" name="confidence" value="${v}" class="accent-indigo-600">
              <span>${v}</span>
            </label>
          `).join('')}
        </div>
      </div>

      <!-- Navigation -->
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <label class="block font-semibold text-gray-800 mb-2 text-sm">Did you encounter any navigation confusion or errors?</label>
        <textarea name="navIssues" rows="2" placeholder="Describe any places where you got lost or confused..." class="form-input"></textarea>
      </div>

      <!-- Open feedback -->
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <label class="block font-semibold text-gray-800 mb-2 text-sm">Any other feedback or suggestions?</label>
        <textarea name="other" rows="3" placeholder="What worked well? What should be changed?" class="form-input"></textarea>
      </div>

      <button type="submit" class="w-full btn-primary py-3 font-semibold text-sm">Submit Feedback (Demo)</button>
      <p class="text-xs text-gray-400 text-center">Feedback is stored in-session only for this prototype demo.</p>
    </form>
  </div>`;
}
