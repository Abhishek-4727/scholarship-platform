// ============================================================
// EVENT HANDLERS — Attached after each render
// ============================================================

function attachHandlers() {
  // Handlers are mostly inline onclick — this is the catch-all for keyboard focus fixes
  // and any post-render setup.

  // Fix: ensure all external links open safely
  document.querySelectorAll('a[target="_blank"]').forEach(a => {
    if (!a.rel) a.rel = 'noopener noreferrer';
  });
}

// ============================================================
// MUTABLE USER HELPER (works for demo & Google-authenticated users)
// ============================================================
function getMutableCurrentUser() {
  const user = AppState.currentUser;
  if (!user) return null;
  let dataUser = APP_DATA.getUserById(user.id);
  if (!dataUser) {
    APP_DATA.users.push(user);
    dataUser = user;
  }
  return dataUser;
}

// ============================================================
// STUDENT DASHBOARD DISCOVERY SEARCH & FILTER CHIPS
// ============================================================
function handleDashboardSearch(e) {
  e.preventDefault();
  const val = document.getElementById('dashSearch')?.value?.trim() || '';
  AppState.dashboardQuery = val;
  AppState.render();
}

function updateDashboardQuery(val) {
  AppState.dashboardQuery = val;
  AppState.render();
  const input = document.getElementById('dashSearch');
  if (input) {
    input.focus();
    const len = input.value.length;
    input.setSelectionRange(len, len);
  }
}

function setDashboardChip(chipId) {
  AppState.dashboardChip = chipId;
  AppState.render();
}

function resetDashboardDiscovery() {
  AppState.dashboardQuery = '';
  AppState.dashboardChip = 'all';
  AppState.render();
}

// ============================================================
// SCHEME ACTIONS
// ============================================================
function searchSchemes(e) {
  e.preventDefault();
  const q = document.getElementById('schemeSearch')?.value?.trim() || '';
  const cat = document.getElementById('filterCat')?.value || '';
  const edu = document.getElementById('filterEdu')?.value || '';
  const state = document.getElementById('filterState')?.value || '';
  const chip = AppState.pageParams?.chip || 'all';
  AppState.navigate('schemes', { q, cat, edu, state, chip });
}

function applyFilters() {
  const q = document.getElementById('schemeSearch')?.value?.trim() || '';
  const cat = document.getElementById('filterCat')?.value || '';
  const edu = document.getElementById('filterEdu')?.value || '';
  const state = document.getElementById('filterState')?.value || '';
  const chip = AppState.pageParams?.chip || 'all';
  AppState.navigate('schemes', { q, cat, edu, state, chip });
}

function applyDirectoryChip(chipId) {
  const q = document.getElementById('schemeSearch')?.value?.trim() || AppState.pageParams?.q || '';
  const cat = document.getElementById('filterCat')?.value || AppState.pageParams?.cat || '';
  const edu = document.getElementById('filterEdu')?.value || AppState.pageParams?.edu || '';
  const state = document.getElementById('filterState')?.value || AppState.pageParams?.state || '';
  AppState.navigate('schemes', { q, cat, edu, state, chip: chipId });
}

function toggleSave(schemeId, e) {
  if (e) e.stopPropagation();
  const dataUser = getMutableCurrentUser();
  if (!dataUser || dataUser.role !== 'student') return;

  if (!dataUser.savedSchemes) dataUser.savedSchemes = [];
  const idx = dataUser.savedSchemes.indexOf(schemeId);
  if (idx >= 0) {
    dataUser.savedSchemes.splice(idx, 1);
    utils.toast('Removed from saved schemes');
  } else {
    dataUser.savedSchemes.push(schemeId);
    utils.toast('Scheme saved! ✓');
  }
  AppState.refreshUser();
  AppState.render();
}

function toggleReminder(schemeId, e) {
  if (e) e.stopPropagation();
  const dataUser = getMutableCurrentUser();
  if (!dataUser) return;

  if (!dataUser.reminderSchemes) dataUser.reminderSchemes = [];
  const idx = dataUser.reminderSchemes.indexOf(schemeId);
  if (idx >= 0) {
    dataUser.reminderSchemes.splice(idx, 1);
    utils.toast('Deadline reminder turned off (demo)');
  } else {
    dataUser.reminderSchemes.push(schemeId);
    utils.toast('Deadline reminder set! 🔔 (demo — opt-in)');
  }
  AppState.refreshUser();
  AppState.render();
}

function trackSchemeApplication(schemeId) {
  const dataUser = getMutableCurrentUser();
  if (!dataUser || dataUser.role !== 'student') return;
  if (!dataUser.applications) dataUser.applications = [];
  if (!dataUser.applications.some(a => a.schemeId === schemeId)) {
    dataUser.applications.push({
      schemeId,
      status: 'preparing',
      college: dataUser.college || 'Demo College',
      applied: new Date().toISOString().split('T')[0]
    });
    utils.toast('Added to My Applications (Preparing)', 'success');
  }
  AppState.refreshUser();
  AppState.render();
}

function reportOutdated(schemeId) {
  const user = AppState.currentUser;
  if (!user) return;
  
  const existing = APP_DATA.outdatedReports.find(r => r.schemeId === schemeId && r.reportedBy === user.id && r.status === 'pending');
  if (existing) {
    utils.toast('You have already reported this scheme. Admin will review it.', 'info');
    return;
  }

  const msg = prompt('Describe what appears to be outdated or incorrect (demo — no real submission):');
  if (!msg) return;
  
  const reportObj = {
    id: 'or' + Date.now(),
    schemeId,
    reportedBy: user.id,
    date: new Date().toISOString().split('T')[0],
    message: msg,
    status: 'pending'
  };
  APP_DATA.outdatedReports.push(reportObj);
  if (window.SupabaseService) {
    window.SupabaseService.submitOutdatedReport(reportObj);
  }
  utils.toast('Report submitted to admin. Thank you! (Demo + Supabase sync)', 'success');
}

// ============================================================
// ELIGIBILITY CHECK
// ============================================================
function checkEligibility(e, schemeId) {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);
  const answers = {
    category: data.get('category'),
    gender: data.get('gender'),
    income: data.get('income'),
    eduLevel: data.get('eduLevel'),
    state: data.get('state'),
    cgpa: data.get('cgpa'),
    aicte: data.get('aicte')
  };
  AppState.navigate('eligibility-result', { id: schemeId, answers });
}

// ============================================================
// DOCUMENT CHECKLIST
// ============================================================
function toggleDocReady(key) {
  const dataUser = getMutableCurrentUser();
  if (!dataUser) return;
  if (!dataUser.documents) dataUser.documents = {};
  dataUser.documents[key] = !dataUser.documents[key];
  AppState.refreshUser();
  AppState.render();
  utils.toast(dataUser.documents[key] ? '✓ Document marked as ready' : 'Document marked as not ready');
}

function simulateUpload(key, input) {
  if (!input.files || input.files.length === 0) return;
  const file = input.files[0];
  utils.toast(`Demo upload: "${file.name}" — simulated, no real upload`, 'info');
  
  // Mark as ready
  const dataUser = getMutableCurrentUser();
  if (dataUser) {
    if (!dataUser.documents) dataUser.documents = {};
    dataUser.documents[key] = true;
    AppState.refreshUser();
    setTimeout(() => AppState.render(), 400);
  }
}

// ============================================================
// NOTIFICATIONS
// ============================================================
function markAllRead() {
  const dataUser = getMutableCurrentUser();
  if (dataUser && dataUser.notifications) {
    dataUser.notifications.forEach(n => n.read = true);
    AppState.refreshUser();
    AppState.render();
    utils.toast('All notifications marked as read');
  }
}

// ============================================================
// FACULTY ACTIONS
// ============================================================
let _selectionCsId = null;
let _selectionStudentId = null;
let _decisionMode = 'select'; // 'select' | 'decline'

function shortlistApplicant(csId, studentId) {
  const cs = APP_DATA.collegeScholarships.find(c => c.id === csId);
  const applicant = cs?.applicants.find(a => a.studentId === studentId);
  if (!applicant || !cs) return;
  
  applicant.status = 'shortlisted';
  cs.auditTrail.push({
    action: 'Applicant Shortlisted',
    by: AppState.currentUser.name,
    date: new Date().toISOString().split('T')[0],
    detail: `${applicant.name} shortlisted. Score: ${applicant.total}/100`
  });

  // Notify student
  const student = APP_DATA.getUserById(studentId);
  if (student) {
    if (!student.notifications) student.notifications = [];
    student.notifications.push({
      id: 'n' + Date.now(),
      type: 'selection',
      title: 'You have been shortlisted!',
      message: `You have been shortlisted for "${cs.name}". You will be notified of the final selection decision.`,
      date: new Date().toISOString().split('T')[0],
      read: false
    });
  }
  APP_DATA.saveCollegeScholarships();
  utils.toast(`${applicant.name} shortlisted! ✓`, 'success');
  AppState.render();
}

function showDecisionModal(csId, studentId, studentName, mode = 'select') {
  _selectionCsId = csId;
  _selectionStudentId = studentId;
  _decisionMode = mode === 'decline' ? 'decline' : 'select';

  const cs = APP_DATA.collegeScholarships.find(c => c.id === csId);
  const applicant = cs?.applicants.find(a => a.studentId === studentId);
  const resolvedName = studentName || applicant?.name || 'Applicant';

  const modal = document.getElementById('selectionModal');
  const titleEl = document.getElementById('decisionModalTitle');
  const nameEl = document.getElementById('selectionStudentName');
  const noticeEl = document.getElementById('decisionModalNotice');
  const labelEl = document.getElementById('decisionModalLabel');
  const reasonEl = document.getElementById('selectionReason');
  const confirmBtn = document.getElementById('decisionConfirmBtn');

  if (modal) {
    const isDecline = _decisionMode === 'decline';
    if (titleEl) titleEl.textContent = isDecline ? 'Decline Application' : 'Confirm Student Selection';
    if (nameEl) nameEl.textContent = `${isDecline ? 'Declining' : 'Selecting'}: ${resolvedName}`;
    if (noticeEl) {
      noticeEl.className = isDecline
        ? 'bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl p-3 mb-3 text-xs text-red-700 dark:text-red-300'
        : 'bg-saffron-50 dark:bg-amber-950/40 border border-saffron-200 dark:border-amber-800 rounded-xl p-3 mb-3 text-xs text-saffron-700 dark:text-amber-300';
      noticeEl.textContent = isDecline
        ? 'A written reason is required when rejecting an application so decisions stay fair and transparent. It will be recorded in the audit trail and sent to the student.'
        : 'A written reason is required for all final selections and overrides. It will be recorded in the audit trail and sent as an in-app demo notification.';
    }
    if (labelEl) {
      labelEl.textContent = isDecline
        ? 'Written reason for rejection ✱ Required'
        : 'Written reason for selection ✱ Required';
    }
    if (reasonEl) {
      reasonEl.value = '';
      reasonEl.placeholder = isDecline
        ? 'e.g. Family income exceeds the ₹3,00,000 eligibility cap or required income proof was missing.'
        : 'e.g. Strong academic performance combined with verified financial need and complete documentation.';
    }
    if (confirmBtn) {
      confirmBtn.textContent = isDecline ? 'Confirm Rejection' : 'Confirm Selection';
      confirmBtn.className = isDecline
        ? 'flex-1 py-2.5 px-4 rounded-xl font-bold text-sm bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer'
        : 'btn-forest flex-1 py-2.5 font-bold';
    }

    modal.classList.remove('hidden');
    if (reasonEl) setTimeout(() => reasonEl.focus(), 40);
  }
}

function showSelectionModal(csId, studentId, studentName) {
  showDecisionModal(csId, studentId, studentName, 'select');
}

function showDeclineModal(csId, studentId, studentName) {
  showDecisionModal(csId, studentId, studentName, 'decline');
}

function closeSelectionModal() {
  const modal = document.getElementById('selectionModal');
  if (modal) modal.classList.add('hidden');
  const reasonEl = document.getElementById('selectionReason');
  if (reasonEl) reasonEl.value = '';
  _selectionCsId = null;
  _selectionStudentId = null;
  _decisionMode = 'select';
}

function confirmSelection() {
  const reason = document.getElementById('selectionReason')?.value?.trim();
  const isDecline = _decisionMode === 'decline';
  if (!reason) {
    utils.toast(`A written reason is required for ${isDecline ? 'rejection' : 'selection'}.`, 'error');
    return;
  }
  if (reason.length < 20) {
    utils.toast('Please provide a more detailed reason (at least 20 characters).', 'error');
    return;
  }

  const cs = APP_DATA.collegeScholarships.find(c => c.id === _selectionCsId);
  const applicant = cs?.applicants.find(a => a.studentId === _selectionStudentId);
  if (!cs || !applicant) return;

  const today = new Date().toISOString().split('T')[0];
  applicant.status = isDecline ? 'declined' : 'selected';
  applicant.reason = reason;

  cs.auditTrail.push({
    action: isDecline ? 'Applicant Declined' : 'Applicant Selected',
    by: AppState.currentUser.name,
    date: today,
    detail: `${applicant.name} ${isDecline ? 'declined' : 'selected'}. Reason: ${reason}`
  });

  // Notify student & sync application status
  const student = APP_DATA.getUserById(_selectionStudentId);
  if (student) {
    if (!student.notifications) student.notifications = [];
    student.notifications.push(isDecline ? {
      id: 'n' + Date.now(),
      type: 'system',
      title: 'Application outcome — Not selected',
      message: `Your application for "${cs.name}" was not selected. Rejection reason: ${reason}`,
      date: today,
      read: false
    } : {
      id: 'n' + Date.now(),
      type: 'selection',
      title: 'Congratulations! You have been selected! 🎉',
      message: `You have been selected for "${cs.name}". Selection reason: ${reason}`,
      date: today,
      read: false
    });
    if (student.applications) {
      const app = student.applications.find(a =>
        a.collegeScholarshipId === cs.id || a.schemeId === cs.id || a.schemeId === cs.id.replace('cs', 's')
      );
      if (app) app.status = isDecline ? 'declined' : 'selected';
    }
  }

  APP_DATA.saveCollegeScholarships();
  closeSelectionModal();
  utils.toast(
    isDecline
      ? `${applicant.name} declined. ✓ Rejection reason recorded.`
      : `${applicant.name} selected! ✓ Reason recorded.`,
    isDecline ? 'info' : 'success'
  );
  AppState.render();
}

function declineApplicant(csId, studentId, studentName) {
  showDeclineModal(csId, studentId, studentName);
}

// ============================================================
// PROFILE EDITING (Student & Faculty edit ONLY their own profile)
// ============================================================
function toggleEditProfile() {
  AppState.editingProfile = !AppState.editingProfile;
  AppState.render();
}

function openEditProfileFromApp() {
  AppState.currentPage = 'student-profile';
  AppState.pageParams = {};
  AppState.editingProfile = true;
  AppState.render();
  window.scrollTo(0, 0);
}

function saveStudentProfile(e) {
  e.preventDefault();
  const dataUser = getMutableCurrentUser();
  if (!dataUser || dataUser.role !== 'student') return;

  const form = e.target;
  const fd = new FormData(form);
  const name = (fd.get('name') || '').trim() || dataUser.name;
  const achRaw = (fd.get('achievements') || '').trim();
  const achievements = achRaw ? achRaw.split(',').map(s => s.trim()).filter(Boolean) : [];

  dataUser.name = name;
  dataUser.avatar = name.split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase() || dataUser.avatar;
  dataUser.course = (fd.get('course') || '').trim() || dataUser.course;
  dataUser.year = Number(fd.get('year')) || 1;
  dataUser.college = (fd.get('college') || '').trim() || dataUser.college;
  dataUser.state = fd.get('state') || dataUser.state;
  dataUser.category = fd.get('category') || dataUser.category;
  dataUser.gender = fd.get('gender') || dataUser.gender;
  dataUser.annualIncome = Number(fd.get('annualIncome')) || 0;
  dataUser.cgpa = Number(fd.get('cgpa')) || 0;
  dataUser.attendance = Number(fd.get('attendance')) || 0;
  dataUser.achievements = achievements;

  AppState.editingProfile = false;
  AppState.refreshUser();
  if (window.SupabaseService && typeof window.SupabaseService.saveProfile === 'function') {
    window.SupabaseService.saveProfile(dataUser);
  }
  utils.toast('Student profile updated! ✓', 'success');
  AppState.render();
}

function saveFacultyProfile(e) {
  e.preventDefault();
  const dataUser = getMutableCurrentUser();
  if (!dataUser || dataUser.role !== 'faculty') return;

  const fd = new FormData(e.target);
  const name = (fd.get('name') || '').trim() || dataUser.name;

  dataUser.name = name;
  dataUser.avatar = name.split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase() || dataUser.avatar;
  dataUser.college = (fd.get('college') || '').trim() || dataUser.college;
  dataUser.department = (fd.get('department') || '').trim() || dataUser.department;
  dataUser.designation = (fd.get('designation') || '').trim() || dataUser.designation;

  AppState.editingProfile = false;
  AppState.refreshUser();
  if (window.SupabaseService && typeof window.SupabaseService.saveProfile === 'function') {
    window.SupabaseService.saveProfile(dataUser);
  }
  utils.toast('Faculty profile updated! ✓', 'success');
  AppState.render();
}

function toggleConsentPref(key, checked) {
  const dataUser = getMutableCurrentUser();
  if (!dataUser) return;
  dataUser[key] = !!checked;
  AppState.refreshUser();
  utils.toast('Consent preference updated', 'info');
}

// ============================================================
// STUDENT COLLEGE SCHOLARSHIP APPLICATION
// ============================================================
function submitCollegeApplication(e, csId) {
  e.preventDefault();
  const dataUser = getMutableCurrentUser();
  if (!dataUser || dataUser.role !== 'student') return;

  const consentChecked = document.getElementById('collegeConsentCheck')?.checked;
  if (!consentChecked) {
    utils.toast('Please provide explicit consent before submitting.', 'error');
    return;
  }

  const cs = APP_DATA.collegeScholarships.find(c => c.id === csId);
  if (!cs) return;

  const already = (cs.applicants || []).find(a =>
    a.studentId === dataUser.id || (a.email && dataUser.email && a.email.toLowerCase() === dataUser.email.toLowerCase())
  );
  if (already) {
    utils.toast('You have already applied for this college scholarship.', 'info');
    return;
  }

  const note = document.getElementById('collegeApplicantNote')?.value?.trim() || '';
  const { scores, total } = utils.computeCollegeScore(dataUser, cs);
  const today = new Date().toISOString().split('T')[0];

  const applicantEntry = {
    studentId: dataUser.id,
    email: dataUser.email,
    name: dataUser.name,
    cgpa: Number(dataUser.cgpa || 0),
    income: Number(dataUser.annualIncome || 0),
    attendance: Number(dataUser.attendance || 0),
    achievements: Array.isArray(dataUser.achievements) ? dataUser.achievements.length : 0,
    scores,
    total,
    status: 'applied',
    reason: '',
    note,
    consentGiven: true,
    applied: today,
    profileSnapshot: {
      id: dataUser.id,
      name: dataUser.name,
      email: dataUser.email,
      avatar: dataUser.avatar,
      course: dataUser.course,
      year: dataUser.year,
      college: dataUser.college,
      state: dataUser.state,
      category: dataUser.category,
      cgpa: dataUser.cgpa,
      attendance: dataUser.attendance,
      annualIncome: dataUser.annualIncome,
      achievements: dataUser.achievements || [],
      documents: dataUser.documents || {}
    }
  };

  if (!cs.applicants) cs.applicants = [];
  cs.applicants.push(applicantEntry);
  if (!cs.auditTrail) cs.auditTrail = [];
  cs.auditTrail.push({
    action: 'Applicant Applied',
    by: dataUser.name,
    date: today,
    detail: `${dataUser.name} submitted application with consent. Estimated score: ${total}/100`
  });

  // Notify demo faculty coordinator
  const facultyUser = APP_DATA.getUserById('u4');
  if (facultyUser) {
    if (!facultyUser.notifications) facultyUser.notifications = [];
    facultyUser.notifications.push({
      id: 'fn' + Date.now(),
      type: 'system',
      title: 'New College Scholarship Applicant',
      message: `${dataUser.name} applied for "${cs.name}" (Score: ${total}/100).`,
      date: today,
      read: false
    });
  }

  APP_DATA.saveCollegeScholarships();
  utils.toast(`Application submitted for "${cs.name}"! ✓`, 'success');
  AppState.navigate('my-applications');
}

// ============================================================
// SCHOLARSHIP CREATION (Faculty)
// ============================================================
function createScholarship(e) {
  e.preventDefault();
  const form = e.target;
  const name = form.name?.value?.trim();
  if (!name) { utils.toast('Please enter a scholarship name.', 'error'); return; }

  const wCgpa = Number(form.w_cgpa?.value) || 0;
  const wIncome = Number(form.w_income?.value) || 0;
  const wAtt = Number(form.w_attendance?.value) || 0;
  const wAch = Number(form.w_achievements?.value) || 0;
  const totalWeight = wCgpa + wIncome + wAtt + wAch;

  if (totalWeight !== 100) {
    utils.toast(`Weights must total 100%. Current total: ${totalWeight}%`, 'error');
    return;
  }

  const today = new Date().toISOString().split('T')[0];
  const newCs = {
    id: 'cs' + Date.now(),
    name,
    college: AppState.currentUser?.college || 'Demo Engineering College',
    createdBy: AppState.currentUser?.id || 'u4',
    status: 'published',
    description: form.desc?.value?.trim() || 'College-managed scholarship published for eligible students.',
    amount: form.amount?.value?.trim() || '₹20,000 per year',
    seats: Number(form.seats?.value) || 3,
    deadline: form.deadline?.value || '2027-02-15',
    criteria: {
      cgpa: { label: 'CGPA (Last Semester)', weight: wCgpa },
      income: { label: 'Financial Need (Lower income = higher score)', weight: wIncome },
      attendance: { label: 'Attendance %', weight: wAtt },
      achievements: { label: 'Achievements / Extracurricular', weight: wAch }
    },
    applicants: [],
    auditTrail: [
      { action: 'Scholarship Created', by: AppState.currentUser?.name || 'Faculty', date: today, detail: `${name} created` },
      { action: 'Criteria Published', by: AppState.currentUser?.name || 'Faculty', date: today, detail: `Weights: CGPA ${wCgpa}%, Income ${wIncome}%, Attendance ${wAtt}%, Achievements ${wAch}%` }
    ]
  };

  APP_DATA.collegeScholarships.push(newCs);
  APP_DATA.saveCollegeScholarships();
  utils.toast(`"${name}" created and published for students! ✓`, 'success');
  form.reset();
  AppState.render();
}

// ============================================================
// FEEDBACK FORM
// ============================================================
function submitFeedback(e) {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);
  const entry = {
    task: data.get('task'),
    completion: data.get('completion'),
    clarity: data.get('clarity'),
    fairness: data.get('fairness'),
    confidence: data.get('confidence'),
    navIssues: data.get('navIssues'),
    other: data.get('other'),
    submittedBy: AppState.currentUser?.name || 'Anonymous',
    date: new Date().toISOString()
  };
  APP_DATA.feedback.push(entry);
  if (window.SupabaseService) {
    window.SupabaseService.submitFeedback(entry);
  }
  utils.toast('Feedback submitted! Thank you for testing. 🙏', 'success');
  form.reset();
  // Show success message
  setTimeout(() => AppState.navigate(AppState.currentUser.role === 'student' ? 'student-dashboard' : AppState.currentUser.role === 'faculty' ? 'faculty-dashboard' : 'admin-dashboard'), 1500);
}

// ============================================================
// ADMIN SCHEME MANAGEMENT (Local + Supabase Sync)
// ============================================================
function showAdminSchemeModal(schemeId) {
  const modal = document.getElementById('adminSchemeModal');
  if (!modal) return;
  const scheme = schemeId ? APP_DATA.getSchemeById(schemeId) : null;
  document.getElementById('adminSchemeModalTitle').textContent = scheme ? 'Edit Scholarship Scheme' : 'Add New Scholarship Scheme';
  document.getElementById('adminSchemeId').value = scheme ? scheme.id : '';
  document.getElementById('adminSchemeName').value = scheme ? scheme.name : '';
  document.getElementById('adminSchemeSummary').value = scheme ? scheme.shortSummary : '';
  document.getElementById('adminSchemeState').value = scheme ? scheme.state : 'All India';
  document.getElementById('adminSchemeDeadline').value = scheme && scheme.deadline ? scheme.deadline : '2027-02-28';
  document.getElementById('adminSchemeAmount').value = scheme ? (scheme.amount || '') : '';
  document.getElementById('adminSchemeIncomeLimit').value = scheme && scheme.incomeLimit ? scheme.incomeLimit : '';
  document.getElementById('adminSchemeSource').value = scheme ? (scheme.source || '') : '';
  document.getElementById('adminSchemeLink').value = scheme ? (scheme.officialLink || '') : '';
  modal.classList.remove('hidden');
}

function closeAdminSchemeModal() {
  const modal = document.getElementById('adminSchemeModal');
  if (modal) modal.classList.add('hidden');
}

async function saveAdminScheme(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const existingId = (fd.get('id') || '').trim();
  const today = new Date().toISOString().split('T')[0];

  let scheme = existingId ? APP_DATA.getSchemeById(existingId) : null;
  if (scheme) {
    scheme.name = (fd.get('name') || '').trim();
    scheme.shortSummary = (fd.get('shortSummary') || '').trim();
    scheme.state = (fd.get('state') || 'All India').trim();
    scheme.deadline = (fd.get('deadline') || '').trim() || scheme.deadline;
    scheme.amount = (fd.get('amount') || '').trim();
    const incVal = fd.get('incomeLimit');
    scheme.incomeLimit = incVal ? Number(incVal) : scheme.incomeLimit;
    scheme.source = (fd.get('source') || '').trim() || scheme.source;
    scheme.officialLink = (fd.get('officialLink') || '').trim();
    scheme.sourceUrl = scheme.officialLink;
    scheme.lastChecked = today;
    scheme.isVerified = true;
  } else {
    scheme = {
      id: 's_' + Date.now(),
      name: (fd.get('name') || '').trim(),
      shortSummary: (fd.get('shortSummary') || '').trim(),
      type: (fd.get('state') || 'All India') === 'All India' ? 'Central Government' : 'State Government',
      category: ['All'],
      educationLevel: ['Undergraduate'],
      state: (fd.get('state') || 'All India').trim(),
      deadline: (fd.get('deadline') || '').trim() || '2027-02-28',
      amount: (fd.get('amount') || '').trim() || 'See official portal',
      incomeLimit: fd.get('incomeLimit') ? Number(fd.get('incomeLimit')) : 800000,
      eligibility: ['Check official scheme guidelines on portal'],
      documents: [{ name: 'Aadhaar / ID Proof', required: true, purpose: 'Identity verification', key: 'photo' }],
      officialLink: (fd.get('officialLink') || '').trim(),
      source: (fd.get('source') || '').trim() || 'Official Scholarship Portal',
      sourceUrl: (fd.get('officialLink') || '').trim(),
      isVerified: true,
      lastChecked: today,
      tags: ['Admin Added']
    };
    APP_DATA.schemes.unshift(scheme);
  }

  closeAdminSchemeModal();
  if (window.SupabaseService && typeof window.SupabaseService.saveScheme === 'function') {
    const res = await window.SupabaseService.saveScheme(scheme);
    if (res.ok) {
      utils.toast(`"${scheme.name}" saved & synced to Supabase! ✓`, 'success');
    } else {
      utils.toast(`Updated locally. Supabase sync note: ${res.error}`, 'info');
    }
  } else {
    utils.toast(`"${scheme.name}" updated! ✓`, 'success');
  }
  AppState.render();
}

async function markAdminSchemeVerified(schemeId) {
  const scheme = APP_DATA.getSchemeById(schemeId);
  if (!scheme) return;
  scheme.lastChecked = new Date().toISOString().split('T')[0];
  scheme.isVerified = true;
  if (window.SupabaseService && typeof window.SupabaseService.saveScheme === 'function') {
    const res = await window.SupabaseService.saveScheme(scheme);
    utils.toast(res.ok ? 'Verified & synced to Supabase ✓' : `Marked verified locally (${res.error})`, res.ok ? 'success' : 'info');
  } else {
    utils.toast('Last-checked date updated ✓', 'success');
  }
  AppState.render();
}

async function deleteAdminScheme(schemeId) {
  const idx = APP_DATA.schemes.findIndex(s => s.id === schemeId);
  if (idx < 0) return;
  const removed = APP_DATA.schemes[idx];
  APP_DATA.schemes.splice(idx, 1);
  if (window.SupabaseService && typeof window.SupabaseService.deleteScheme === 'function') {
    const res = await window.SupabaseService.deleteScheme(schemeId);
    utils.toast(res.ok ? `Removed "${removed.name}" from Supabase` : `Removed locally (${res.error})`, 'info');
  } else {
    utils.toast(`Removed "${removed.name}"`, 'info');
  }
  AppState.render();
}

async function syncAdminSchemesFromSupabase() {
  if (!window.SupabaseService) return;
  utils.toast('Fetching latest schemes from Supabase...', 'info');
  await window.SupabaseService.syncDatabase();
  AppState.render();
  utils.toast(`Synced ${APP_DATA.schemes.length} schemes.`, 'success');
}
