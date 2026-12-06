// ============================================================
// SHELL — Navigation wrapper for logged-in users
// ============================================================

function renderShell(user) {
  const page = AppState.currentPage;
  const params = AppState.pageParams;
  const unread = utils.unreadCount(user);

  const studentNav = [
    { id: 'student-dashboard', label: 'Dashboard', icon: icons.home },
    { id: 'schemes', label: 'Schemes', icon: icons.search },
    { id: 'saved-schemes', label: 'Saved', icon: icons.bookmark },
    { id: 'my-applications', label: 'Applications', icon: icons.doc },
    { id: 'notifications', label: 'Notifications', icon: icons.bell, badge: unread },
    { id: 'student-profile', label: 'Profile', icon: icons.user }
  ];
  const facultyNav = [
    { id: 'faculty-dashboard', label: 'Dashboard', icon: icons.home },
    { id: 'faculty-scholarship-setup', label: 'Scholarships', icon: icons.award },
    { id: 'faculty-applicants', label: 'Applicants', icon: icons.chart },
    { id: 'notifications', label: 'Notifications', icon: icons.bell, badge: unread },
    { id: 'faculty-profile', label: 'Profile', icon: icons.user }
  ];
  const adminNav = [
    { id: 'admin-dashboard', label: 'Dashboard', icon: icons.home },
    { id: 'admin-schemes', label: 'Schemes', icon: icons.doc },
    { id: 'admin-users', label: 'Users', icon: icons.user },
    { id: 'admin-reports', label: 'Reports', icon: icons.flag },
    { id: 'admin-audit', label: 'Audit', icon: icons.shield },
    { id: 'admin-profile', label: 'Profile', icon: icons.settings }
  ];

  const navItems = user.role === 'student' ? studentNav : user.role === 'faculty' ? facultyNav : adminNav;
  const roleColor = user.role === 'student' ? 'indigo' : user.role === 'faculty' ? 'purple' : 'slate';

  let pageContent = '';
  if (user.role === 'student') {
    pageContent = renderStudentPage(page, params, user);
  } else if (user.role === 'faculty') {
    pageContent = renderFacultyPage(page, params, user);
  } else {
    pageContent = renderAdminPage(page, params, user);
  }

  return `
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <!-- DEMO BANNER -->
    <div class="bg-amber-50 border-b border-amber-200 px-3 py-1.5 text-center text-xs text-amber-800 flex items-center justify-center gap-2">
      <span>⚠️ <strong>DEMO PROTOTYPE</strong> — Sample data only. Not an official service.</span>
    </div>

    <!-- TOP NAV (mobile) / SIDE NAV (desktop) approach: TOP bar always -->
    <header class="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div class="max-w-6xl mx-auto px-3 py-2.5 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-xs">S²</span>
          </div>
          <span class="font-bold text-indigo-900 text-sm">ScholarPath</span>
          <span class="hidden sm:inline text-xs text-gray-400 ml-1">— ${user.role.charAt(0).toUpperCase()+user.role.slice(1)}</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="hidden md:flex items-center gap-1.5 text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Supabase Live</span>
          </div>
          <div class="hidden sm:flex items-center gap-1 text-sm text-gray-600">
            <div class="w-7 h-7 bg-${roleColor}-100 rounded-full flex items-center justify-center text-${roleColor}-700 font-semibold text-xs">${user.avatar}</div>
            <span class="font-medium">${user.name.split(' ')[0]}</span>
          </div>
          <button onclick="SupabaseService.signOut()" class="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 px-2 py-1 rounded-lg hover:bg-red-50 transition-colors" title="Sign out">
            ${icons.logout}
            <span class="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>

    <div class="flex-1 flex">
      <!-- SIDEBAR NAV (desktop) -->
      <aside class="hidden md:flex flex-col w-56 bg-white border-r border-gray-200 min-h-full sticky top-[72px]" style="height: calc(100vh - 72px); position: sticky; top: 72px;">
        <div class="p-3 flex-1">
          <!-- User card -->
          <div class="bg-${roleColor}-50 rounded-xl p-3 mb-4 border border-${roleColor}-100">
            <div class="flex items-center gap-2 mb-1">
              <div class="w-9 h-9 bg-${roleColor}-200 rounded-full flex items-center justify-center text-${roleColor}-700 font-bold text-sm">${user.avatar}</div>
              <div>
                <div class="font-semibold text-gray-800 text-xs leading-tight">${user.name}</div>
                <div class="text-xs text-${roleColor}-600 capitalize">${user.role}</div>
              </div>
            </div>
            ${user.role === 'student' ? `<div class="text-xs text-gray-500 mt-1">${user.course}, Year ${user.year}</div>` : ''}
            ${user.role === 'faculty' ? `<div class="text-xs text-gray-500 mt-1">${user.designation}, ${user.college}</div>` : ''}
          </div>
          <!-- Nav links -->
          <nav class="space-y-0.5">
            ${navItems.map(item => `
              <button onclick="AppState.navigate('${item.id}')"
                class="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${page === item.id ? `bg-${roleColor}-50 text-${roleColor}-700` : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
                <span class="${page === item.id ? `text-${roleColor}-600` : 'text-gray-400'}">${item.icon}</span>
                <span class="flex-1 text-left">${item.label}</span>
                ${item.badge ? `<span class="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">${item.badge}</span>` : ''}
              </button>
            `).join('')}
          </nav>
        </div>
        <!-- Feedback link in sidebar -->
        <div class="p-3 border-t border-gray-100">
          <button onclick="AppState.navigate('feedback')" class="w-full flex items-center gap-2 text-xs text-gray-500 hover:text-indigo-600 px-2 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors">
            ${icons.flag} <span>Testing Feedback Form</span>
          </button>
        </div>
      </aside>

      <!-- MAIN CONTENT -->
      <main class="flex-1 min-w-0 pb-20 md:pb-6">
        ${pageContent}
      </main>
    </div>

    <!-- BOTTOM NAV (mobile) -->
    <nav class="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-30">
      <div class="flex items-center justify-around px-1 py-2">
        ${navItems.slice(0, 5).map(item => `
          <button onclick="AppState.navigate('${item.id}')"
            class="flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-colors relative ${page === item.id ? `text-${roleColor}-600` : 'text-gray-500'}">
            ${item.icon}
            <span class="text-xs leading-none">${item.label}</span>
            ${item.badge ? `<span class="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none">${item.badge}</span>` : ''}
          </button>
        `).join('')}
      </div>
    </nav>
  </div>`;
}

// Dispatch to right role page renderer
function renderStudentPage(page, params, user) {
  switch(page) {
    case 'student-dashboard': return renderStudentDashboard(user);
    case 'schemes': return renderSchemeDirectory(user, params);
    case 'scheme-detail': return renderSchemeDetail(user, params);
    case 'eligibility': return renderEligibilityCheck(user, params);
    case 'eligibility-result': return renderEligibilityResult(user, params);
    case 'doc-checklist': return renderDocChecklist(user, params);
    case 'saved-schemes': return renderSavedSchemes(user);
    case 'my-applications': return renderMyApplications(user);
    case 'notifications': return renderNotifications(user);
    case 'student-profile': return renderStudentProfile(user);
    case 'feedback': return renderFeedbackForm(user);
    default: return renderStudentDashboard(user);
  }
}

function renderFacultyPage(page, params, user) {
  switch(page) {
    case 'faculty-dashboard': return renderFacultyDashboard(user);
    case 'faculty-scholarship-setup': return renderFacultyScholarshipSetup(user);
    case 'faculty-applicants': return renderFacultyApplicants(user, params);
    case 'faculty-applicant-review': return renderApplicantReview(user, params);
    case 'notifications': return renderNotifications(user);
    case 'faculty-profile': return renderFacultyProfile(user);
    case 'faculty-audit': return renderAuditTrail(user, params);
    case 'feedback': return renderFeedbackForm(user);
    default: return renderFacultyDashboard(user);
  }
}

function renderAdminPage(page, params, user) {
  switch(page) {
    case 'admin-dashboard': return renderAdminDashboard(user);
    case 'admin-schemes': return renderAdminSchemes(user);
    case 'admin-users': return renderAdminUsers(user);
    case 'admin-reports': return renderAdminReports(user);
    case 'admin-audit': return renderAdminAudit(user);
    case 'admin-profile': return renderAdminProfile(user);
    case 'notifications': return renderNotifications(user);
    case 'feedback': return renderFeedbackForm(user);
    default: return renderAdminDashboard(user);
  }
}
