// ============================================================
// FACULTY PAGES — Readable Criteria & Explainable Applicant Review
// ============================================================

function renderFacultyDashboard(user) {
  const cs = APP_DATA.collegeScholarships;
  const totalApplicants = cs.reduce((sum, c) => sum + c.applicants.length, 0);
  const totalSelected = cs.reduce((sum, c) => sum + c.applicants.filter(a => a.status === 'selected').length, 0);
  const totalShortlisted = cs.reduce((sum, c) => sum + c.applicants.filter(a => a.status === 'shortlisted').length, 0);
  const unread = utils.unreadCount(user);

  return `
  <div class="max-w-5xl mx-auto px-3 sm:px-5 py-5">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
      <div>
        <h1 class="text-2xl font-extrabold sp-text-primary tracking-tight">Faculty Selection Dashboard</h1>
        <p class="text-xs sm:text-sm sp-text-muted mt-0.5">${user.designation} · ${user.college} · <span class="text-saffron-600 dark:text-amber-400 font-semibold">Demo prototype</span></p>
      </div>
      <div class="flex gap-2">
        <button onclick="AppState.navigate('faculty-scholarship-setup')" class="btn-outline text-xs px-3 py-2">+ Criteria Setup</button>
        <button onclick="AppState.navigate('faculty-applicants', {id:'${cs[0]?.id || 'cs1'}'})" class="btn-primary text-xs px-3 py-2">Review Applicants →</button>
      </div>
    </div>

    ${unread > 0 ? `
      <div class="sp-card p-3.5 mb-5 border-l-4 border-l-saffron-500 flex items-center gap-3">
        <span class="text-saffron-600 dark:text-amber-400">${icons.bell}</span>
        <div class="flex-1 text-xs sm:text-sm sp-text-primary font-medium">${unread} new notification${unread>1?'s':''}</div>
        <button onclick="AppState.navigate('notifications')" class="btn-outline text-xs px-3 py-1.5">View →</button>
      </div>
    ` : ''}

    <!-- Stats -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
      ${[
        { label: 'College Scholarships', value: cs.length, accent: 'text-navy-800 dark:text-amber-400', icon: icons.award },
        { label: 'Total Applicants', value: totalApplicants, accent: 'text-navy-800 dark:text-sky-400', icon: icons.user },
        { label: 'Shortlisted', value: totalShortlisted, accent: 'text-saffron-600 dark:text-amber-400', icon: icons.checkCircle },
        { label: 'Selected', value: totalSelected, accent: 'text-forest-600 dark:text-emerald-400', icon: icons.check }
      ].map(s => `
        <div class="sp-card p-3.5">
          <div class="flex items-center justify-between mb-1">
            <span class="${s.accent}">${s.icon}</span>
            <span class="text-2xl font-extrabold sp-text-primary">${s.value}</span>
          </div>
          <div class="text-xs sp-text-muted font-semibold">${s.label}</div>
        </div>
      `).join('')}
    </div>

    <!-- Active scholarships & criteria overview -->
    <div class="sp-card p-4 sm:p-5 mb-4">
      <div class="flex items-center justify-between mb-3">
        <h2 class="font-bold text-sm sm:text-base sp-text-primary flex items-center gap-2">${icons.award} College Scholarships</h2>
        <button onclick="AppState.navigate('faculty-scholarship-setup')" class="btn-primary text-xs px-3 py-1.5">+ New Scholarship</button>
      </div>
      ${cs.length === 0 ? `
        <p class="text-sm sp-text-muted">No scholarships created yet.</p>
      ` : cs.map(c => `
        <div class="sp-card-muted p-4 mb-3 last:mb-0">
          <div class="flex items-start justify-between gap-2 mb-3">
            <div class="min-w-0">
              <div class="font-bold text-sm sm:text-base sp-text-primary">${c.name}</div>
              <div class="text-xs sp-text-muted mt-0.5">${c.applicants.length} applicants · ${c.seats} seats · ${c.amount} · Deadline: ${utils.formatDate(c.deadline)}</div>
            </div>
            ${utils.statusBadge(c.status)}
          </div>

          <!-- Readable published criteria pills -->
          <div class="flex flex-wrap gap-1.5 mb-3">
            ${Object.entries(c.criteria).map(([k, cr]) => `
              <span class="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white dark:bg-navy-900 border sp-border sp-text-secondary">
                <strong class="text-saffron-600 dark:text-amber-400">${cr.weight}%</strong> ${cr.label.split('(')[0].trim()}
              </span>
            `).join('')}
          </div>

          <div class="flex gap-2 flex-wrap">
            <button onclick="AppState.navigate('faculty-applicants', {id:'${c.id}'})" class="btn-primary text-xs px-3.5 py-2">Open Ranked Review</button>
            <button onclick="AppState.navigate('faculty-scholarship-setup')" class="btn-outline text-xs px-3.5 py-2">Criteria & Weights</button>
            <button onclick="AppState.navigate('faculty-audit', {id:'${c.id}'})" class="btn-outline text-xs px-3.5 py-2">Audit Trail</button>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Recent audit activity -->
    <div class="sp-card p-4 sm:p-5 mb-4">
      <div class="flex items-center justify-between mb-3">
        <h2 class="font-bold text-sm sm:text-base sp-text-primary flex items-center gap-2">${icons.shield} Recent Audit Activity</h2>
        <button onclick="AppState.navigate('faculty-audit', {id:'cs1'})" class="text-xs font-semibold text-saffron-600 dark:text-amber-400 hover:underline">View all →</button>
      </div>
      ${APP_DATA.collegeScholarships[0].auditTrail.slice(-3).reverse().map(a => `
        <div class="flex items-start gap-3 py-2.5 border-b sp-divider last:border-0">
          <div class="w-2 h-2 bg-saffron-500 rounded-full mt-1.5 flex-shrink-0"></div>
          <div class="flex-1 min-w-0">
            <div class="font-semibold text-xs sm:text-sm sp-text-primary">${a.action}</div>
            <div class="text-xs sp-text-secondary">${a.detail}</div>
          </div>
          <div class="text-[11px] sp-text-muted flex-shrink-0">${utils.formatDate(a.date)}</div>
        </div>
      `).join('')}
    </div>

    <!-- Fairness notice -->
    <div class="bg-saffron-50 dark:bg-amber-950/40 border border-saffron-200 dark:border-amber-800/60 rounded-xl p-4 text-xs text-saffron-700 dark:text-amber-300">
      <strong>${icons.shield} Fairness & Transparency:</strong> Selection criteria and weights are published by the college <em>before</em> applicant review. Calculated rankings aid human review—they are not automatic determinations. Final selections and any overrides require a written reason logged in the audit trail.
    </div>
  </div>`;
}

// ============================================================
// FACULTY SCHOLARSHIP SETUP
// ============================================================
function renderFacultyScholarshipSetup(user) {
  return `
  <div class="max-w-3xl mx-auto px-3 sm:px-5 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold sp-text-primary">Criteria & Scholarship Setup</h1>
      <p class="text-xs sm:text-sm sp-text-muted mt-0.5">Configure and publish college selection weights before reviewing applicants</p>
    </div>

    <div class="sp-card-muted p-3.5 mb-4 text-xs sp-text-secondary">
      ${icons.shield} <strong class="sp-text-primary">Fairness principle:</strong> Weights are set by the college and published transparently prior to applicant scoring. Any change after review starts must be recorded in the audit trail.
    </div>

    <!-- Published scholarships -->
    ${APP_DATA.collegeScholarships.map(cs => {
      const totalWeight = Object.values(cs.criteria).reduce((s, c) => s + c.weight, 0);
      return `
      <div class="sp-card p-5 mb-4">
        <div class="flex items-center justify-between mb-4">
          <h2 class="font-bold sp-text-primary text-base">${cs.name}</h2>
          ${utils.statusBadge(cs.status)}
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm mb-4">
          <div class="sp-card-muted p-2.5">
            <div class="text-[11px] sp-text-muted mb-0.5">Amount</div>
            <div class="font-bold sp-text-primary text-xs sm:text-sm">${cs.amount}</div>
          </div>
          <div class="sp-card-muted p-2.5">
            <div class="text-[11px] sp-text-muted mb-0.5">Seats</div>
            <div class="font-bold sp-text-primary text-xs sm:text-sm">${cs.seats}</div>
          </div>
          <div class="sp-card-muted p-2.5">
            <div class="text-[11px] sp-text-muted mb-0.5">Deadline</div>
            <div class="font-bold sp-text-primary text-xs sm:text-sm">${utils.formatDate(cs.deadline)}</div>
          </div>
          <div class="sp-card-muted p-2.5">
            <div class="text-[11px] sp-text-muted mb-0.5">Applicants</div>
            <div class="font-bold sp-text-primary text-xs sm:text-sm">${cs.applicants.length}</div>
          </div>
        </div>

        <p class="text-xs sm:text-sm sp-text-secondary mb-4">${cs.description}</p>

        <div class="flex items-center justify-between mb-3">
          <h3 class="font-bold sp-text-primary text-sm">Published Criteria & Weights (Set by College)</h3>
          <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-forest-50 text-forest-700 dark:bg-emerald-950/60 dark:text-emerald-300">Total: ${totalWeight}%</span>
        </div>
        <div class="space-y-3 mb-4">
          ${Object.entries(cs.criteria).map(([key, c]) => `
            <div class="flex items-center gap-3">
              <div class="flex-1">
                <div class="text-xs sm:text-sm font-semibold sp-text-primary">${c.label}</div>
                <div class="w-full bg-warm-200 dark:bg-navy-800 rounded-full h-2 mt-1.5 overflow-hidden">
                  <div class="bg-navy-800 dark:bg-amber-400 h-2 rounded-full" style="width: ${c.weight}%"></div>
                </div>
              </div>
              <div class="text-right flex-shrink-0 w-12">
                <span class="text-base font-extrabold text-saffron-600 dark:text-amber-400">${c.weight}%</span>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="flex gap-2 flex-wrap">
          <button onclick="AppState.navigate('faculty-applicants', {id:'${cs.id}'})" class="btn-primary text-xs sm:text-sm px-4 py-2">
            View Ranked Applicants →
          </button>
          <button onclick="utils.toast('Criteria locked after publication (create a new scholarship below)', 'info')" class="btn-outline text-xs sm:text-sm px-4 py-2">
            Edit Criteria (Demo)
          </button>
        </div>
      </div>`;
    }).join('')}

    <!-- Create new scholarship -->
    <div class="sp-card p-5">
      <h2 class="font-bold sp-text-primary mb-4 flex items-center gap-2 text-base">${icons.award} Create New College Scholarship</h2>
      <form onsubmit="createScholarship(event)">
        <div class="space-y-3.5">
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Scholarship Name</label>
            <input type="text" name="name" placeholder="e.g. Demo Merit Scholarship 2026" class="form-input" />
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Description / Purpose</label>
            <textarea name="desc" rows="2" placeholder="Brief description of this scholarship..." class="form-input"></textarea>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold sp-text-secondary mb-1">Amount</label>
              <input type="text" name="amount" placeholder="e.g. ₹25,000/year" class="form-input" />
            </div>
            <div>
              <label class="block text-xs font-semibold sp-text-secondary mb-1">Number of Seats</label>
              <input type="number" name="seats" min="1" placeholder="e.g. 3" class="form-input" />
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Application Deadline</label>
            <input type="date" name="deadline" class="form-input" />
          </div>
          <div>
            <label class="block text-xs font-bold sp-text-primary mb-2">Criteria Weights (must total 100%)</label>
            <div class="space-y-2.5 sp-card-muted p-3.5">
              ${[
                { key: 'cgpa', label: 'CGPA / Academic Performance', default: 40 },
                { key: 'income', label: 'Financial Need (lower income = higher score)', default: 30 },
                { key: 'attendance', label: 'Attendance %', default: 20 },
                { key: 'achievements', label: 'Achievements / Extracurricular', default: 10 }
              ].map(c => `
                <div class="flex items-center gap-3">
                  <label class="text-xs sm:text-sm sp-text-secondary flex-1">${c.label}</label>
                  <input type="number" name="w_${c.key}" value="${c.default}" min="0" max="100"
                    class="form-input w-20 text-center" />
                  <span class="text-xs sp-text-muted">%</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
        <button type="submit" class="mt-4 btn-primary w-full py-2.5 font-bold">
          Create Scholarship & Publish Criteria (Demo)
        </button>
        <p class="text-[11px] sp-text-muted text-center mt-2">Criteria are published before any applications are reviewed.</p>
      </form>
    </div>
  </div>`;
}

function renderDecisionModal(defaultName = '') {
  return `
    <!-- Selection / Rejection Decision modal -->
    <div id="selectionModal" class="hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center px-3 pb-3">
      <div class="sp-card w-full max-w-md p-5 shadow-2xl">
        <h3 id="decisionModalTitle" class="font-extrabold text-lg sp-text-primary mb-1">Confirm Student Selection</h3>
        <p class="text-xs sm:text-sm sp-text-muted mb-3" id="selectionStudentName">${utils.escapeHtml(defaultName)}</p>
        <div id="decisionModalNotice" class="bg-saffron-50 dark:bg-amber-950/40 border border-saffron-200 dark:border-amber-800 rounded-xl p-3 mb-3 text-xs text-saffron-700 dark:text-amber-300">
          A written reason is required for all final selections and overrides. It will be recorded in the audit trail and sent as an in-app demo notification.
        </div>
        <div class="mb-4">
          <label id="decisionModalLabel" class="block text-xs font-semibold sp-text-secondary mb-1" for="selectionReason">Written reason for selection ✱ Required</label>
          <textarea id="selectionReason" rows="3" placeholder="e.g. Strong academic performance combined with verified financial need and complete documentation."
            class="form-input"></textarea>
        </div>
        <div class="flex gap-2">
          <button id="decisionConfirmBtn" onclick="confirmSelection()" class="btn-forest flex-1 py-2.5 font-bold">Confirm Selection</button>
          <button onclick="closeSelectionModal()" class="btn-outline flex-1 py-2.5">Cancel</button>
        </div>
      </div>
    </div>`;
}

// ============================================================
// FACULTY RANKED APPLICANTS
// ============================================================
function renderFacultyApplicants(user, params) {
  const csId = params.id || 'cs1';
  const cs = APP_DATA.collegeScholarships.find(c => c.id === csId);
  if (!cs) return `<div class="p-6 text-red-600">Scholarship not found.</div>`;

  const sorted = [...cs.applicants].sort((a, b) => b.total - a.total);

  return `
  <div class="max-w-5xl mx-auto px-3 sm:px-5 py-5">
    <button onclick="AppState.navigate('faculty-dashboard')" class="text-xs font-semibold text-navy-800 dark:text-amber-400 hover:underline mb-4 flex items-center gap-1">
      ← Back to Faculty Dashboard
    </button>

    <div class="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <div>
        <h1 class="text-xl sm:text-2xl font-extrabold sp-text-primary">${cs.name}</h1>
        <p class="text-xs sm:text-sm sp-text-muted mt-0.5">Explainable applicant review · ${cs.applicants.length} applicants · ${cs.seats} seats</p>
      </div>
      <button onclick="AppState.navigate('faculty-audit', {id:'${cs.id}'})" class="btn-outline text-xs px-3 py-2 self-start">
        ${icons.shield} Audit Trail (${cs.auditTrail.length})
      </button>
    </div>

    <!-- Fairness notice -->
    <div class="bg-saffron-50 dark:bg-amber-950/40 border border-saffron-200 dark:border-amber-800/60 rounded-xl p-3.5 mb-4 text-xs text-saffron-700 dark:text-amber-300">
      ${icons.shield} <strong>Explainable Ranking Notice:</strong> Scores reflect the college-published weights below. This ranking is a review aid—not an automatic or definitive judgment. Final selection and overrides require a written reason.
    </div>

    <!-- Criteria reminder -->
    <div class="sp-card p-4 mb-4">
      <div class="text-xs font-bold sp-text-secondary mb-2">Published college criteria weights:</div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${Object.entries(cs.criteria).map(([k, c]) => `
          <div class="sp-card-muted px-3 py-2">
            <div class="text-base font-extrabold text-saffron-600 dark:text-amber-400">${c.weight}%</div>
            <div class="text-[11px] sp-text-secondary leading-tight">${c.label.split('(')[0].trim()}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Ranked list -->
    <div class="space-y-3.5">
      ${sorted.map((a, idx) => {
        const rank = idx + 1;
        const rankBadgeClass = rank === 1
          ? 'bg-saffron-500 text-white dark:bg-amber-400 dark:text-navy-950'
          : rank === 2
          ? 'bg-navy-800 text-white dark:bg-slate-200 dark:text-navy-950'
          : 'sp-card-muted sp-text-secondary';
        const isSelected = a.status === 'selected';
        const isShortlisted = a.status === 'shortlisted';

        return `
        <div class="sp-card p-4 sm:p-5 ${isSelected ? 'border-forest-200 dark:border-emerald-700' : isShortlisted ? 'border-saffron-200 dark:border-amber-700' : ''}">
          <div class="flex items-start gap-3.5">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm flex-shrink-0 ${rankBadgeClass}">
              #${rank}
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <div class="font-bold sp-text-primary text-sm sm:text-base flex items-center gap-2 flex-wrap">
                    <span>${a.name}</span>
                    ${utils.statusBadge(a.status)}
                    <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full ${a.consentGiven ? 'bg-forest-50 text-forest-700 dark:bg-emerald-950/50 dark:text-emerald-300' : 'bg-red-50 text-red-700'}">
                      ${a.consentGiven ? '✓ Consent given' : '⚠ No consent'}
                    </span>
                  </div>
                  <div class="text-xs sp-text-muted mt-0.5">Applied: ${utils.formatDate(a.applied)}</div>
                </div>
                <div class="text-right flex-shrink-0">
                  <div class="text-2xl font-extrabold sp-text-primary leading-none">${a.total}<span class="text-xs font-semibold sp-text-muted">/100</span></div>
                  <div class="text-[11px] sp-text-muted mt-0.5">Weighted score</div>
                </div>
              </div>

              <!-- Score breakdown -->
              <div class="mt-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
                ${Object.entries(cs.criteria).map(([k, c]) => {
                  const pct = Math.round((a.scores[k] / c.weight) * 100);
                  return `
                  <div class="sp-card-muted p-2.5">
                    <div class="text-[11px] sp-text-muted leading-tight">${c.label.split('(')[0].trim()}</div>
                    <div class="font-extrabold text-sm sp-text-primary mt-0.5">${a.scores[k]} <span class="text-xs font-normal sp-text-muted">/ ${c.weight}</span></div>
                    <div class="w-full bg-warm-200 dark:bg-navy-800 rounded-full h-1.5 my-1">
                      <div class="bg-navy-800 dark:bg-amber-400 h-1.5 rounded-full" style="width: ${pct}%"></div>
                    </div>
                    <div class="text-[11px] sp-text-secondary">
                      ${k === 'cgpa' ? `CGPA ${a.cgpa}` : k === 'income' ? `₹${(a.income/1000).toFixed(0)}K/yr` : k === 'attendance' ? `${a.attendance}%` : `${a.achievements} item${a.achievements===1?'':'s'}`}
                    </div>
                  </div>`;
                }).join('')}
              </div>

              ${a.reason ? (a.status === 'declined' ? `
                <div class="mt-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 rounded-xl px-3 py-2 text-xs text-red-700 dark:text-red-300">
                  <strong>Rejection reason:</strong> ${utils.escapeHtml(a.reason)}
                </div>
              ` : `
                <div class="mt-3 bg-forest-50 dark:bg-emerald-950/40 border border-forest-200 dark:border-emerald-800/60 rounded-xl px-3 py-2 text-xs text-forest-700 dark:text-emerald-200">
                  <strong>Recorded reason:</strong> ${utils.escapeHtml(a.reason)}
                </div>
              `) : ''}

              ${!a.consentGiven ? `
                <div class="mt-3 bg-saffron-50 dark:bg-amber-950/40 rounded-xl px-3 py-2 text-xs text-saffron-700 dark:text-amber-300">
                  ${icons.info} Student consent not given — personal details restricted.
                </div>
              ` : ''}

              <!-- Actions -->
              <div class="mt-3.5 flex gap-2 flex-wrap">
                <button onclick="AppState.navigate('faculty-applicant-review', {csId:'${cs.id}', studentId:'${a.studentId}'})"
                  class="btn-primary text-xs px-3.5 py-2">Review Materials →</button>
                ${a.status === 'preparing' || a.status === 'applied' || a.status === '' ? `
                  <button onclick="shortlistApplicant('${cs.id}', '${a.studentId}')" class="btn-outline text-xs px-3.5 py-2">Shortlist</button>
                  <button onclick="showDeclineModal('${cs.id}', '${a.studentId}')" class="btn-outline text-xs px-3.5 py-2 text-red-600 dark:text-red-400">Decline</button>
                ` : ''}
                ${a.status === 'shortlisted' ? `
                  <button onclick="showSelectionModal('${cs.id}', '${a.studentId}')" class="btn-forest text-xs px-3.5 py-2">Select Student</button>
                  <button onclick="showDeclineModal('${cs.id}', '${a.studentId}')" class="btn-outline text-xs px-3.5 py-2 text-red-600 dark:text-red-400">Decline</button>
                ` : ''}
              </div>
            </div>
          </div>
        </div>`;
      }).join('')}
    </div>

    ${renderDecisionModal()}
  </div>`;
}

// ============================================================
// APPLICANT REVIEW
// ============================================================
function renderApplicantReview(user, params) {
  const cs = APP_DATA.collegeScholarships.find(c => c.id === params.csId);
  const applicant = cs?.applicants.find(a => a.studentId === params.studentId);
  const student = APP_DATA.getUserById(params.studentId) || applicant?.profileSnapshot || (applicant ? {
    id: applicant.studentId,
    name: applicant.name,
    avatar: applicant.name.split(' ').map(p=>p[0]).join('').substring(0,2).toUpperCase(),
    course: 'Undergraduate Program',
    year: 1,
    category: 'General',
    cgpa: applicant.cgpa,
    attendance: applicant.attendance,
    annualIncome: applicant.income,
    state: 'India',
    college: cs.college,
    achievements: [],
    documents: {}
  } : null);
  if (!cs || !applicant || !student) return `<div class="p-6 text-red-600">Applicant not found.</div>`;

  return `
  <div class="max-w-2xl mx-auto px-3 sm:px-5 py-5">
    <button onclick="AppState.navigate('faculty-applicants', {id:'${cs.id}'})" class="text-xs font-semibold text-navy-800 dark:text-amber-400 hover:underline mb-4 flex items-center gap-1">
      ← Back to Ranked Applicant List
    </button>

    <div class="sp-card-muted p-3.5 mb-4 text-xs sp-text-secondary">
      ${icons.shield} <strong class="sp-text-primary">Consent & Role Access:</strong> Viewing application details shared by ${student.name} with consent. Faculty cannot edit student profiles. Selection actions are logged.
    </div>

    <!-- Student card -->
    <div class="sp-card p-5 mb-4">
      <div class="flex items-center gap-4 mb-4">
        <div class="w-14 h-14 bg-navy-800 dark:bg-amber-500 rounded-full flex items-center justify-center text-white dark:text-navy-950 font-bold text-lg">${student.avatar}</div>
        <div>
          <h2 class="text-lg font-extrabold sp-text-primary">${student.name}</h2>
          <div class="text-xs sm:text-sm sp-text-muted">${student.course}, Year ${student.year}</div>
          <div class="mt-1.5 flex gap-1.5 flex-wrap">
            ${utils.categoryBadge(student.category)}
            ${utils.statusBadge(applicant.status)}
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-sm mb-4">
        ${[
          { label: 'CGPA', value: student.cgpa },
          { label: 'Attendance', value: `${student.attendance}%` },
          { label: 'Annual Income', value: `₹${(student.annualIncome||0).toLocaleString('en-IN')}` },
          { label: 'State', value: student.state },
          { label: 'College', value: student.college },
          { label: 'Applied', value: utils.formatDate(applicant.applied) }
        ].map(f => `
          <div class="sp-card-muted p-2.5">
            <div class="text-[11px] sp-text-muted mb-0.5">${f.label}</div>
            <div class="font-bold sp-text-primary text-xs sm:text-sm">${f.value}</div>
          </div>
        `).join('')}
      </div>

      ${student.achievements && student.achievements.length > 0 ? `
        <div class="bg-saffron-50 dark:bg-amber-950/30 border border-saffron-200 dark:border-amber-800/50 rounded-xl p-3 mb-4">
          <div class="text-xs font-bold text-saffron-700 dark:text-amber-300 mb-1">Achievements</div>
          ${student.achievements.map(a => `<div class="text-xs sm:text-sm sp-text-primary flex items-start gap-1.5"><span class="text-saffron-500">★</span>${a}</div>`).join('')}
        </div>
      ` : ''}

      <div class="sp-card-muted p-3.5">
        <div class="text-xs font-bold sp-text-primary mb-2.5">Score Breakdown (Total: ${applicant.total}/100)</div>
        ${Object.entries(cs.criteria).map(([k, c]) => `
          <div class="flex items-center gap-3 mb-2 last:mb-0">
            <div class="text-xs sp-text-secondary flex-1">${c.label}</div>
            <div class="w-24 bg-warm-200 dark:bg-navy-800 rounded-full h-1.5">
              <div class="bg-navy-800 dark:bg-amber-400 h-1.5 rounded-full" style="width: ${(applicant.scores[k]/c.weight)*100}%"></div>
            </div>
            <div class="text-xs font-bold sp-text-primary w-14 text-right">${applicant.scores[k]}/${c.weight}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Documents -->
    <div class="sp-card p-4 mb-4">
      <h3 class="font-bold sp-text-primary mb-3 flex items-center gap-2 text-sm">${icons.doc} Submitted Documents</h3>
      <div class="space-y-2">
        ${['incomeCert', 'casteCert', 'marksheet', 'photo', 'bankPassbook', 'domicile'].map(k => {
          const labels = { incomeCert:'Income Certificate', casteCert:'Caste Certificate', marksheet:'Marksheet', photo:'Passport Photo', bankPassbook:'Bank Passbook', domicile:'Domicile Certificate' };
          const ready = !!(student.documents || {})[k];
          return `
          <div class="flex items-center gap-3 text-xs sm:text-sm">
            <span class="${ready ? 'text-forest-600 dark:text-emerald-400' : 'sp-text-muted opacity-40'}">${icons.checkCircle}</span>
            <span class="${ready ? 'sp-text-primary font-medium' : 'sp-text-muted'}">${labels[k]}</span>
            <span class="ml-auto text-[11px] font-semibold px-2 py-0.5 rounded-full ${ready ? 'bg-forest-50 text-forest-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'sp-card-muted sp-text-muted'}">${ready ? '✓ Provided (demo)' : 'Not submitted'}</span>
          </div>`;
        }).join('')}
      </div>
    </div>

    <!-- Actions -->
    <div class="sp-card p-4">
      <h3 class="font-bold sp-text-primary mb-3 text-sm">Selection Actions</h3>
      <div class="space-y-2">
        ${applicant.status === 'preparing' || applicant.status === 'applied' || !applicant.status ? `
          <button onclick="shortlistApplicant('${cs.id}', '${student.id}'); AppState.navigate('faculty-applicants', {id:'${cs.id}'})" class="w-full btn-primary py-2.5 text-sm">Shortlist Applicant</button>
          <button onclick="showDeclineModal('${cs.id}', '${student.id}')" class="w-full btn-outline py-2.5 text-sm text-red-600 dark:text-red-400">Decline Applicant (requires written reason)</button>
        ` : ''}
        ${applicant.status === 'shortlisted' ? `
          <button onclick="showSelectionModal('${cs.id}', '${student.id}')" class="w-full btn-forest py-2.5 text-sm font-bold">Select Student (requires written reason)</button>
          <button onclick="showDeclineModal('${cs.id}', '${student.id}')" class="w-full btn-outline py-2.5 text-sm text-red-600 dark:text-red-400">Decline Applicant (requires written reason)</button>
        ` : ''}
        ${applicant.status === 'selected' ? `
          <div class="bg-forest-50 dark:bg-emerald-950/40 border border-forest-200 dark:border-emerald-800 rounded-xl p-3 text-xs sm:text-sm text-forest-700 dark:text-emerald-200">
            ✅ Selected. <strong>Reason:</strong> ${utils.escapeHtml(applicant.reason || 'No reason recorded.')}
          </div>
        ` : ''}
        ${applicant.status === 'declined' ? `
          <div class="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl p-3 text-xs sm:text-sm text-red-700 dark:text-red-300">
            ✕ Application declined. <strong>Rejection reason:</strong> ${utils.escapeHtml(applicant.reason || 'No reason recorded.')}
          </div>
        ` : ''}
        <button onclick="AppState.navigate('faculty-applicants', {id:'${cs.id}'})" class="w-full btn-outline py-2.5 text-sm">← Back to Ranked List</button>
      </div>
    </div>

    ${renderDecisionModal(student.name)}
  </div>`;
}

// ============================================================
// AUDIT TRAIL
// ============================================================
function renderAuditTrail(user, params) {
  const csId = params.id || 'cs1';
  const cs = APP_DATA.collegeScholarships.find(c => c.id === csId);
  if (!cs) return `<div class="p-6 text-red-600">Scholarship not found.</div>`;

  return `
  <div class="max-w-3xl mx-auto px-3 sm:px-5 py-5">
    <button onclick="AppState.navigate('faculty-applicants', {id:'${cs.id}'})" class="text-xs font-semibold text-navy-800 dark:text-amber-400 hover:underline mb-4 flex items-center gap-1">← Back to Applicants</button>
    <div class="mb-4">
      <h1 class="text-xl font-extrabold sp-text-primary">Selection Audit Trail</h1>
      <p class="text-xs sm:text-sm sp-text-muted">${cs.name}</p>
    </div>

    <div class="sp-card-muted p-3.5 mb-4 text-xs sp-text-secondary">
      ${icons.shield} All significant actions—criteria publishing, shortlisting, selection decisions, and overrides—are permanently logged here.
    </div>

    <div class="sp-card overflow-hidden">
      ${cs.auditTrail.map((a, i) => `
        <div class="flex items-start gap-3 p-4 ${i < cs.auditTrail.length - 1 ? 'border-b sp-divider' : ''}">
          <div class="w-2.5 h-2.5 bg-saffron-500 rounded-full mt-1.5 flex-shrink-0"></div>
          <div class="flex-1">
            <div class="font-bold text-sm sp-text-primary">${a.action}</div>
            <div class="text-xs sm:text-sm sp-text-secondary mt-0.5">${a.detail}</div>
            <div class="text-[11px] sp-text-muted mt-1">By: ${a.by} · ${utils.formatDate(a.date)}</div>
          </div>
        </div>
      `).join('')}
    </div>
  </div>`;
}

// ============================================================
// FACULTY PROFILE
// ============================================================
function renderFacultyProfile(user) {
  const isEditing = !!AppState.editingProfile;

  return `
  <div class="max-w-2xl mx-auto px-3 sm:px-5 py-5">
    <div class="mb-5 flex items-center justify-between flex-wrap gap-2">
      <div>
        <h1 class="text-2xl font-extrabold sp-text-primary">Faculty Profile</h1>
        <p class="text-xs sm:text-sm sp-text-muted mt-0.5">Edit your coordinator details & permissions — demo data</p>
      </div>
      <button type="button" onclick="toggleEditProfile()" class="${isEditing ? 'btn-outline' : 'btn-primary'} text-xs px-3.5 py-2">
        ${isEditing ? 'Cancel Editing' : '✎ Edit My Profile'}
      </button>
    </div>

    ${isEditing ? `
      <form onsubmit="saveFacultyProfile(event)" class="sp-card p-5 mb-4 space-y-3.5">
        <div class="flex items-center gap-3 pb-3 border-b sp-divider">
          <div class="w-12 h-12 bg-navy-800 dark:bg-amber-500 rounded-full flex items-center justify-center text-white dark:text-navy-950 font-bold text-base">${user.avatar}</div>
          <div>
            <div class="font-bold text-sm sp-text-primary">Editing Faculty Profile</div>
            <div class="text-xs sp-text-muted">${user.email}</div>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Full Name</label>
            <input type="text" name="name" value="${user.name || ''}" required class="form-input" />
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">College / Institution</label>
            <input type="text" name="college" value="${user.college || ''}" required class="form-input" />
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Department</label>
            <input type="text" name="department" value="${user.department || ''}" required class="form-input" />
          </div>
          <div>
            <label class="block text-xs font-semibold sp-text-secondary mb-1">Designation</label>
            <input type="text" name="designation" value="${user.designation || ''}" required class="form-input" />
          </div>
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
            <span class="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 mt-1 capitalize">${user.role} Account</span>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3 text-sm">
          ${[
            { label: 'College', value: user.college || 'Not set' },
            { label: 'Department', value: user.department || 'Not set' },
            { label: 'Designation', value: user.designation || 'Not set' },
            { label: 'Access Scope', value: 'Coordinator (Read-only student profiles)' }
          ].map(f => `
            <div class="sp-card-muted p-2.5">
              <div class="text-[11px] sp-text-muted mb-0.5">${f.label}</div>
              <div class="font-bold sp-text-primary text-xs sm:text-sm">${f.value}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `}
    <div class="bg-saffron-50 dark:bg-amber-950/40 border border-saffron-200 dark:border-amber-800/60 rounded-xl p-4 text-xs text-saffron-700 dark:text-amber-300">
      <strong>Access boundaries:</strong> You can edit your own faculty profile above. You can view student materials only for relevant college scholarships with student consent, and you cannot edit student profiles.
    </div>
  </div>`;
}
