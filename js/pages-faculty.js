// ============================================================
// FACULTY PAGES
// ============================================================

function renderFacultyDashboard(user) {
  const cs = APP_DATA.collegeScholarships.filter(c => c.college === user.college || c.createdBy === user.id);
  const totalApplicants = cs.reduce((sum, c) => sum + c.applicants.length, 0);
  const totalSelected = cs.reduce((sum, c) => sum + c.applicants.filter(a => a.status === 'selected').length, 0);
  const totalShortlisted = cs.reduce((sum, c) => sum + c.applicants.filter(a => a.status === 'shortlisted').length, 0);
  const unread = utils.unreadCount(user);

  return `
  <div class="max-w-4xl mx-auto px-3 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold text-gray-900">Faculty Dashboard</h1>
      <p class="text-sm text-gray-500 mt-0.5">${user.designation} · ${user.college} · <span class="text-amber-700 font-medium">Demo prototype</span></p>
    </div>

    ${unread > 0 ? `
      <div class="bg-purple-50 border border-purple-200 rounded-xl p-3 mb-4 flex items-center gap-3">
        <span class="text-purple-600">${icons.bell}</span>
        <div class="flex-1 text-sm text-purple-800">${unread} new notification${unread>1?'s':''}</div>
        <button onclick="AppState.navigate('notifications')" class="text-xs font-medium text-purple-600 hover:underline">View →</button>
      </div>
    ` : ''}

    <!-- Stats -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
      ${[
        { label: 'College Scholarships', value: cs.length, color: 'purple', icon: icons.award },
        { label: 'Total Applicants', value: totalApplicants, color: 'blue', icon: icons.user },
        { label: 'Shortlisted', value: totalShortlisted, color: 'yellow', icon: icons.checkCircle },
        { label: 'Selected', value: totalSelected, color: 'green', icon: icons.check }
      ].map(s => `
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-1">
            <span class="text-${s.color}-500">${s.icon}</span>
            <span class="text-2xl font-extrabold text-gray-800">${s.value}</span>
          </div>
          <div class="text-xs text-gray-500 font-medium">${s.label}</div>
        </div>
      `).join('')}
    </div>

    <!-- Active scholarships -->
    <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
      <div class="flex items-center justify-between mb-3">
        <h2 class="font-bold text-gray-800 flex items-center gap-2">${icons.award} College Scholarships</h2>
        <button onclick="AppState.navigate('faculty-scholarship-setup')" class="btn-primary text-xs px-3 py-1.5">+ New Scholarship</button>
      </div>
      ${cs.length === 0 ? `
        <p class="text-sm text-gray-500">No scholarships created yet.</p>
      ` : cs.map(c => `
        <div class="border border-gray-100 rounded-xl p-3 mb-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex-1 min-w-0">
              <div class="font-semibold text-sm text-gray-800">${c.name}</div>
              <div class="text-xs text-gray-500 mt-0.5">${c.applicants.length} applicants · Deadline: ${utils.formatDate(c.deadline)}</div>
            </div>
            ${utils.statusBadge(c.status)}
          </div>
          <div class="mt-2 flex gap-2">
            <button onclick="AppState.navigate('faculty-applicants', {id:'${c.id}'})" class="btn-primary text-xs px-3 py-1.5">View Ranked List</button>
            <button onclick="AppState.navigate('faculty-audit', {id:'${c.id}'})" class="btn-outline text-xs px-3 py-1.5">Audit Trail</button>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Recent activity -->
    <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <h2 class="font-bold text-gray-800 mb-3 flex items-center gap-2">${icons.shield} Recent Audit Activity</h2>
      ${APP_DATA.collegeScholarships[0].auditTrail.slice(-3).reverse().map(a => `
        <div class="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
          <div class="w-2 h-2 bg-purple-400 rounded-full mt-1.5 flex-shrink-0"></div>
          <div class="flex-1 min-w-0">
            <div class="font-medium text-sm text-gray-800">${a.action}</div>
            <div class="text-xs text-gray-500">${a.detail}</div>
          </div>
          <div class="text-xs text-gray-400 flex-shrink-0">${utils.formatDate(a.date)}</div>
        </div>
      `).join('')}
    </div>

    <!-- Important notice -->
    <div class="mt-4 bg-purple-50 border border-purple-200 rounded-xl p-4 text-xs text-purple-800">
      <strong>${icons.shield} Fairness & Transparency:</strong> All selection criteria and weights are set and published <em>before</em> reviewing applicants. Rankings are calculated scores, not automatic determinations. Faculty must provide a written reason for final selection. All decisions are logged in the audit trail.
    </div>
  </div>`;
}

// ============================================================
// FACULTY SCHOLARSHIP SETUP
// ============================================================
function renderFacultyScholarshipSetup(user) {
  const cs = APP_DATA.collegeScholarships[0]; // Demo: show first scholarship setup

  return `
  <div class="max-w-3xl mx-auto px-3 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold text-gray-900">Scholarship Setup</h1>
      <p class="text-sm text-gray-500 mt-0.5">Create and configure college scholarship criteria — demo data</p>
    </div>

    <div class="bg-purple-50 border border-purple-200 rounded-xl p-3 mb-4 text-xs text-purple-800">
      ${icons.shield} <strong>Fairness principle:</strong> Criteria and weights must be <strong>published before</strong> reviewing any applicants. This ensures transparency and fairness. Any change after review begins must be logged with a reason.
    </div>

    <!-- Existing scholarship (demo) -->
    <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-bold text-gray-800">📋 ${cs.name}</h2>
        ${utils.statusBadge(cs.status)}
      </div>

      <div class="grid grid-cols-2 gap-3 text-sm mb-4">
        <div class="bg-gray-50 rounded-lg p-2.5">
          <div class="text-xs text-gray-400 mb-0.5">Amount</div>
          <div class="font-semibold text-gray-800">${cs.amount}</div>
        </div>
        <div class="bg-gray-50 rounded-lg p-2.5">
          <div class="text-xs text-gray-400 mb-0.5">Available Seats</div>
          <div class="font-semibold text-gray-800">${cs.seats}</div>
        </div>
        <div class="bg-gray-50 rounded-lg p-2.5">
          <div class="text-xs text-gray-400 mb-0.5">Deadline</div>
          <div class="font-semibold text-gray-800">${utils.formatDate(cs.deadline)}</div>
        </div>
        <div class="bg-gray-50 rounded-lg p-2.5">
          <div class="text-xs text-gray-400 mb-0.5">Applicants</div>
          <div class="font-semibold text-gray-800">${cs.applicants.length}</div>
        </div>
      </div>

      <p class="text-sm text-gray-600 mb-4">${cs.description}</p>

      <!-- Criteria weights -->
      <h3 class="font-bold text-gray-800 mb-3 text-sm">Selection Criteria & Weights (set by faculty)</h3>
      <div class="space-y-3">
        ${Object.entries(cs.criteria).map(([key, c]) => `
          <div class="flex items-center gap-3">
            <div class="flex-1">
              <div class="text-sm font-medium text-gray-700">${c.label}</div>
              <div class="w-full bg-gray-200 rounded-full h-2 mt-1">
                <div class="bg-purple-600 h-2 rounded-full" style="width: ${c.weight}%"></div>
              </div>
            </div>
            <div class="text-right flex-shrink-0">
              <span class="text-lg font-extrabold text-purple-600">${c.weight}%</span>
            </div>
          </div>
        `).join('')}
        <div class="text-xs text-gray-400 text-right">Total: ${Object.values(cs.criteria).reduce((s,c) => s+c.weight, 0)}%</div>
      </div>

      <div class="mt-4 flex gap-2">
        <button onclick="AppState.navigate('faculty-applicants', {id:'${cs.id}'})" class="btn-primary text-sm px-4 py-2">
          View Ranked Applicants →
        </button>
        <button onclick="utils.toast('Criteria updated! (Demo — not saved permanently)', 'info')" class="btn-outline text-sm px-4 py-2">
          Edit Criteria (Demo)
        </button>
      </div>
    </div>

    <!-- Create new scholarship (demo form) -->
    <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
      <h2 class="font-bold text-gray-800 mb-4 flex items-center gap-2">${icons.award} Create New College Scholarship</h2>
      <form onsubmit="createScholarship(event)">
        <div class="space-y-3">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Scholarship Name</label>
            <input type="text" name="name" placeholder="e.g. Demo Merit Scholarship 2026" class="form-input" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description / Purpose</label>
            <textarea name="desc" rows="2" placeholder="Brief description of this scholarship..." class="form-input"></textarea>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Amount</label>
              <input type="text" name="amount" placeholder="e.g. ₹25,000/year" class="form-input" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Number of Seats</label>
              <input type="number" name="seats" min="1" placeholder="e.g. 3" class="form-input" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Application Deadline</label>
            <input type="date" name="deadline" class="form-input" />
          </div>
          <!-- Weights -->
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Criteria Weights (must total 100%)</label>
            <div class="space-y-2 bg-gray-50 rounded-lg p-3">
              ${[
                { key: 'cgpa', label: 'CGPA / Academic Performance', default: 40 },
                { key: 'income', label: 'Financial Need (lower income = higher score)', default: 30 },
                { key: 'attendance', label: 'Attendance %', default: 20 },
                { key: 'achievements', label: 'Achievements / Extracurricular', default: 10 }
              ].map(c => `
                <div class="flex items-center gap-3">
                  <label class="text-sm text-gray-600 flex-1">${c.label}</label>
                  <input type="number" name="w_${c.key}" value="${c.default}" min="0" max="100"
                    class="w-16 px-2 py-1 border border-gray-300 rounded text-sm text-center focus:outline-none focus:ring-2 focus:ring-purple-500" />
                  <span class="text-sm text-gray-400">%</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
        <button type="submit" class="mt-4 btn-primary w-full py-2.5 font-semibold">
          Create Scholarship & Publish Criteria (Demo)
        </button>
        <p class="text-xs text-gray-400 text-center mt-2">Criteria are published before any applications are reviewed.</p>
      </form>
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
  <div class="max-w-4xl mx-auto px-3 py-5">
    <button onclick="AppState.navigate('faculty-dashboard')" class="text-sm text-purple-600 hover:underline mb-4 flex items-center gap-1">
      ← Back to Dashboard
    </button>

    <div class="mb-5">
      <h1 class="text-xl font-extrabold text-gray-900">${cs.name}</h1>
      <p class="text-sm text-gray-500 mt-0.5">Ranked applicant list · ${cs.applicants.length} applicants · ${cs.seats} seats</p>
    </div>

    <!-- Fairness notice -->
    <div class="bg-purple-50 border border-purple-200 rounded-xl p-3 mb-4 text-xs text-purple-800">
      ${icons.shield} <strong>Transparency notice:</strong> Rankings are calculated scores based on published criteria. The ranking is a tool to support review — it is <strong>not</strong> an automatic selection. Faculty must review each applicant and provide a written reason for final selection decisions.
    </div>

    <!-- Criteria reminder -->
    <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
      <div class="font-semibold text-sm text-gray-700 mb-2">Published criteria weights:</div>
      <div class="flex flex-wrap gap-3">
        ${Object.entries(cs.criteria).map(([k, c]) => `
          <div class="bg-purple-50 rounded-lg px-3 py-1.5 text-xs">
            <span class="font-semibold text-purple-700">${c.weight}%</span>
            <span class="text-purple-600 ml-1">${c.label}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Ranked list -->
    <div class="space-y-3">
      ${sorted.map((a, idx) => {
        const rank = idx + 1;
        const rankColor = rank === 1 ? 'gold' : rank === 2 ? '#C0C0C0' : rank === 3 ? '#CD7F32' : '#ccc';
        const isSelected = a.status === 'selected';
        const isShortlisted = a.status === 'shortlisted';

        return `
        <div class="bg-white rounded-xl p-4 shadow-sm border ${isSelected ? 'border-green-300' : isShortlisted ? 'border-yellow-300' : 'border-gray-100'}">
          <div class="flex items-start gap-3">
            <!-- Rank badge -->
            <div class="w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-sm flex-shrink-0 ${rank <= 3 ? 'text-white' : 'bg-gray-100 text-gray-500'}"
              style="${rank <= 3 ? `background-color: ${rankColor}` : ''}">
              #${rank}
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <div class="font-bold text-gray-900 text-sm flex items-center gap-2">
                    ${a.name}
                    ${utils.statusBadge(a.status)}
                  </div>
                  <div class="text-xs text-gray-500">Applied: ${utils.formatDate(a.applied)}</div>
                </div>
                <div class="text-right flex-shrink-0">
                  <div class="text-2xl font-extrabold text-purple-600">${a.total}</div>
                  <div class="text-xs text-gray-400">/ 100</div>
                </div>
              </div>

              <!-- Score breakdown -->
              <div class="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                ${Object.entries(cs.criteria).map(([k, c]) => `
                  <div class="bg-gray-50 rounded-lg p-2 text-center">
                    <div class="text-xs text-gray-400 leading-tight">${c.label.split('(')[0].trim()}</div>
                    <div class="font-bold text-sm text-gray-800 mt-0.5">${a.scores[k]}/${c.weight}</div>
                    <div class="text-xs text-gray-500">
                      ${k === 'cgpa' ? `CGPA: ${a.cgpa}` : k === 'income' ? `₹${(a.income/1000).toFixed(0)}K` : k === 'attendance' ? `${a.attendance}%` : `${a.achievements} items`}
                    </div>
                  </div>
                `).join('')}
              </div>

              ${a.reason ? `
                <div class="mt-2 bg-green-50 rounded-lg px-3 py-2 text-xs text-green-800">
                  <strong>Selection reason:</strong> ${a.reason}
                </div>
              ` : ''}

              ${!a.consentGiven ? `
                <div class="mt-2 bg-orange-50 rounded-lg px-3 py-2 text-xs text-orange-800">
                  ${icons.info} Student consent not given — limited details available.
                </div>
              ` : ''}

              <!-- Actions -->
              <div class="mt-3 flex gap-2 flex-wrap">
                <button onclick="AppState.navigate('faculty-applicant-review', {csId:'${cs.id}', studentId:'${a.studentId}'})"
                  class="btn-primary text-xs px-3 py-1.5">Review Applicant →</button>
                ${a.status === 'preparing' || a.status === '' ? `
                  <button onclick="shortlistApplicant('${cs.id}', '${a.studentId}')" class="btn-outline text-xs px-3 py-1.5">Shortlist</button>
                ` : ''}
                ${a.status === 'shortlisted' ? `
                  <button onclick="showSelectionModal('${cs.id}', '${a.studentId}', '${a.name}')" class="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1.5 rounded-lg font-medium transition-colors">Select Student</button>
                  <button onclick="declineApplicant('${cs.id}', '${a.studentId}')" class="bg-red-100 text-red-700 hover:bg-red-200 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors">Decline</button>
                ` : ''}
              </div>
            </div>
          </div>
        </div>`;
      }).join('')}
    </div>

    <!-- Selection modal (hidden by default) -->
    <div id="selectionModal" class="hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center px-3">
      <div class="bg-white rounded-2xl w-full max-w-md p-5 shadow-xl">
        <h3 class="font-bold text-lg text-gray-900 mb-1">Confirm Selection</h3>
        <p class="text-sm text-gray-500 mb-3" id="selectionStudentName"></p>
        <div class="bg-purple-50 border border-purple-200 rounded-lg p-2.5 mb-3 text-xs text-purple-800">
          A written reason is required for all final selections. This will be logged in the audit trail and shown to the student.
        </div>
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-700 mb-1">Written reason for selection ✱ Required</label>
          <textarea id="selectionReason" rows="3" placeholder="e.g. Highest academic merit combined with demonstrated financial need. CGPA meets threshold and income certificate verified." 
            class="form-input"></textarea>
        </div>
        <div class="flex gap-2">
          <button onclick="confirmSelection()" class="btn-primary flex-1 py-2.5 font-semibold">Confirm Selection</button>
          <button onclick="closeSelectionModal()" class="btn-outline flex-1 py-2.5">Cancel</button>
        </div>
      </div>
    </div>

    <div class="mt-4">
      <button onclick="AppState.navigate('faculty-audit', {id:'${cs.id}'})" class="btn-outline w-full text-sm py-2.5 flex items-center justify-center gap-2">
        ${icons.shield} View Full Audit Trail
      </button>
    </div>
  </div>`;
}

// ============================================================
// APPLICANT REVIEW
// ============================================================
function renderApplicantReview(user, params) {
  const cs = APP_DATA.collegeScholarships.find(c => c.id === params.csId);
  const applicant = cs?.applicants.find(a => a.studentId === params.studentId);
  const student = APP_DATA.getUserById(params.studentId);
  if (!cs || !applicant || !student) return `<div class="p-6 text-red-600">Applicant not found.</div>`;

  return `
  <div class="max-w-2xl mx-auto px-3 py-5">
    <button onclick="AppState.navigate('faculty-applicants', {id:'${cs.id}'})" class="text-sm text-purple-600 hover:underline mb-4 flex items-center gap-1">
      ← Back to Ranked List
    </button>

    <!-- Consent banner -->
    <div class="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 text-xs text-blue-800">
      ${icons.shield} <strong>Access:</strong> You are viewing details shared by ${student.name} for this scholarship application, subject to their consent. Faculty <strong>cannot edit</strong> student profiles. Any selection decision requires a written reason and is logged.
    </div>

    <!-- Student card -->
    <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
      <div class="flex items-center gap-4 mb-4">
        <div class="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 font-bold text-lg">${student.avatar}</div>
        <div>
          <h2 class="text-lg font-extrabold text-gray-900">${student.name}</h2>
          <div class="text-sm text-gray-500">${student.course}, Year ${student.year}</div>
          <div class="mt-1 flex gap-1 flex-wrap">
            ${utils.categoryBadge(student.category)}
            ${utils.statusBadge(applicant.status)}
          </div>
        </div>
      </div>

      <!-- Academic details -->
      <div class="grid grid-cols-2 gap-3 text-sm mb-4">
        ${[
          { label: 'CGPA', value: student.cgpa },
          { label: 'Attendance', value: `${student.attendance}%` },
          { label: 'Annual Income', value: `₹${(student.annualIncome||0).toLocaleString('en-IN')}` },
          { label: 'State', value: student.state },
          { label: 'College', value: student.college },
          { label: 'Applied', value: utils.formatDate(applicant.applied) }
        ].map(f => `
          <div class="bg-gray-50 rounded-lg p-2.5">
            <div class="text-xs text-gray-400 mb-0.5">${f.label}</div>
            <div class="font-semibold text-gray-800 text-sm">${f.value}</div>
          </div>
        `).join('')}
      </div>

      <!-- Achievements -->
      ${student.achievements && student.achievements.length > 0 ? `
        <div class="bg-yellow-50 rounded-lg p-3 mb-3">
          <div class="text-xs font-semibold text-yellow-700 mb-1">Achievements</div>
          ${student.achievements.map(a => `<div class="text-sm text-gray-700 flex items-start gap-1"><span class="text-yellow-500">★</span>${a}</div>`).join('')}
        </div>
      ` : ''}

      <!-- Score breakdown -->
      <div class="bg-purple-50 rounded-xl p-3">
        <div class="text-xs font-semibold text-purple-700 mb-2">Score Breakdown (Total: ${applicant.total}/100)</div>
        ${Object.entries(cs.criteria).map(([k, c]) => `
          <div class="flex items-center gap-2 mb-2">
            <div class="text-xs text-gray-600 flex-1">${c.label}</div>
            <div class="w-24 bg-purple-200 rounded-full h-1.5">
              <div class="bg-purple-600 h-1.5 rounded-full" style="width: ${(applicant.scores[k]/c.weight)*100}%"></div>
            </div>
            <div class="text-xs font-bold text-purple-700 w-14 text-right">${applicant.scores[k]}/${c.weight}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Documents -->
    <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
      <h3 class="font-bold text-gray-800 mb-3 flex items-center gap-2">${icons.doc} Submitted Documents</h3>
      <div class="space-y-2">
        ${['incomeCert', 'casteCert', 'marksheet', 'photo', 'bankPassbook', 'domicile'].map(k => {
          const labels = { incomeCert:'Income Certificate', casteCert:'Caste Certificate', marksheet:'Marksheet', photo:'Passport Photo', bankPassbook:'Bank Passbook', domicile:'Domicile Certificate' };
          const ready = !!(student.documents || {})[k];
          return `
          <div class="flex items-center gap-3 text-sm">
            <span class="${ready ? 'text-green-500' : 'text-gray-300'}">${icons.checkCircle}</span>
            <span class="${ready ? 'text-gray-700' : 'text-gray-400'}">${labels[k]}</span>
            <span class="ml-auto text-xs ${ready ? 'text-green-600 bg-green-50 px-2 py-0.5 rounded' : 'text-gray-400'}">${ready ? '✓ Provided (demo)' : 'Not submitted'}</span>
          </div>`;
        }).join('')}
      </div>
      <div class="mt-2 text-xs text-gray-400">Documents are demo state. No real files were uploaded.</div>
    </div>

    <!-- Actions -->
    <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <h3 class="font-bold text-gray-800 mb-3">Actions</h3>
      <div class="space-y-2">
        ${applicant.status === 'preparing' ? `
          <button onclick="shortlistApplicant('${cs.id}', '${student.id}'); AppState.navigate('faculty-applicants', {id:'${cs.id}'})" class="w-full btn-primary py-2.5 text-sm">Shortlist This Applicant</button>
        ` : ''}
        ${applicant.status === 'shortlisted' ? `
          <button onclick="showSelectionModal('${cs.id}', '${student.id}', '${student.name}')" class="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-lg text-sm font-semibold transition-colors">Select Student (requires written reason)</button>
          <button onclick="declineApplicant('${cs.id}', '${student.id}'); AppState.navigate('faculty-applicants', {id:'${cs.id}'})" class="w-full bg-red-50 text-red-700 hover:bg-red-100 py-2.5 rounded-lg text-sm font-medium transition-colors">Decline Applicant</button>
        ` : ''}
        ${applicant.status === 'selected' ? `
          <div class="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800">
            ✅ This student has been selected.<br>
            <span class="text-xs mt-1 block"><strong>Reason:</strong> ${applicant.reason || 'No reason recorded.'}</span>
          </div>
        ` : ''}
        <button onclick="AppState.navigate('faculty-applicants', {id:'${cs.id}'})" class="w-full btn-outline py-2.5 text-sm">← Back to Ranked List</button>
      </div>
    </div>

    <!-- Audit notice -->
    <div class="mt-3 text-xs text-gray-400 text-center">
      All actions on this page are recorded in the audit trail.
    </div>

    <!-- Selection modal (included here too) -->
    <div id="selectionModal" class="hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center px-3">
      <div class="bg-white rounded-2xl w-full max-w-md p-5 shadow-xl">
        <h3 class="font-bold text-lg text-gray-900 mb-1">Confirm Selection</h3>
        <p class="text-sm text-gray-500 mb-3" id="selectionStudentName">${student.name}</p>
        <div class="bg-purple-50 border border-purple-200 rounded-lg p-2.5 mb-3 text-xs text-purple-800">
          A written reason is required. This will be logged in the audit trail.
        </div>
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-700 mb-1">Written reason ✱</label>
          <textarea id="selectionReason" rows="3" placeholder="Explain the selection decision..." class="form-input"></textarea>
        </div>
        <div class="flex gap-2">
          <button onclick="confirmSelection()" class="btn-primary flex-1 py-2.5 font-semibold">Confirm</button>
          <button onclick="closeSelectionModal()" class="btn-outline flex-1 py-2.5">Cancel</button>
        </div>
      </div>
    </div>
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
  <div class="max-w-3xl mx-auto px-3 py-5">
    <button onclick="AppState.navigate('faculty-applicants', {id:'${cs.id}'})" class="text-sm text-purple-600 hover:underline mb-4">← Back</button>
    <div class="mb-4">
      <h1 class="text-xl font-extrabold text-gray-900">Audit Trail</h1>
      <p class="text-sm text-gray-500">${cs.name}</p>
    </div>

    <div class="bg-purple-50 border border-purple-200 rounded-xl p-3 mb-4 text-xs text-purple-800">
      ${icons.shield} All significant actions — criteria publishing, shortlisting, selection, and overrides — are recorded here with the acting faculty member's name, date, and details.
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      ${cs.auditTrail.map((a, i) => `
        <div class="flex items-start gap-3 p-4 ${i < cs.auditTrail.length - 1 ? 'border-b border-gray-100' : ''}">
          <div class="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
          <div class="flex-1">
            <div class="font-semibold text-sm text-gray-800">${a.action}</div>
            <div class="text-sm text-gray-600 mt-0.5">${a.detail}</div>
            <div class="text-xs text-gray-400 mt-1">By: ${a.by} · ${utils.formatDate(a.date)}</div>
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
  return `
  <div class="max-w-2xl mx-auto px-3 py-5">
    <div class="mb-5">
      <h1 class="text-2xl font-extrabold text-gray-900">Faculty Profile</h1>
      <p class="text-sm text-gray-500 mt-0.5">Your account details — demo data</p>
    </div>
    <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
      <div class="flex items-center gap-4 mb-4">
        <div class="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 font-bold text-xl">${user.avatar}</div>
        <div>
          <h2 class="text-xl font-extrabold text-gray-900">${user.name}</h2>
          <div class="text-sm text-gray-500">${user.email}</div>
          <div class="text-xs text-purple-600 font-medium mt-1 capitalize">${user.role} Account</div>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3 text-sm">
        ${[
          { label: 'College', value: user.college },
          { label: 'Department', value: user.department },
          { label: 'Designation', value: user.designation },
          { label: 'Role', value: 'Faculty / Scholarship Coordinator' }
        ].map(f => `
          <div class="bg-gray-50 rounded-lg p-2.5">
            <div class="text-xs text-gray-400 mb-0.5">${f.label}</div>
            <div class="font-semibold text-gray-800">${f.value}</div>
          </div>
        `).join('')}
      </div>
    </div>
    <div class="bg-purple-50 border border-purple-200 rounded-xl p-4 text-xs text-purple-800">
      <strong>Access permissions:</strong> You can view student scholarship applications with their consent. You cannot edit student profiles. All selection decisions require written reasons and are logged in the audit trail.
    </div>
  </div>`;
}
