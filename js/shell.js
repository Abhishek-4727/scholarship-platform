// ============================================================
// SHELL — Role-separated Navigation Shell + Light/Dark Switch
// ============================================================

function renderShell(user) {
  const page = AppState.currentPage;
  const params = AppState.pageParams;
  const unread = utils.unreadCount(user);

  const studentNav = [
    { id: 'student-dashboard', label: 'Discover', icon: icons.home },
    { id: 'schemes', label: 'All Schemes', icon: icons.search },
    { id: 'saved-schemes', label: 'Saved', icon: icons.bookmark },
    { id: 'my-applications', label: 'Applications', icon: icons.doc },
    { id: 'notifications', label: 'Updates', icon: icons.bell, badge: unread },
    { id: 'student-profile', label: 'Profile', icon: icons.user }
  ];
  const facultyNav = [
    { id: 'faculty-dashboard', label: 'Dashboard', icon: icons.home },
    { id: 'faculty-scholarship-setup', label: 'Criteria & Setup', icon: icons.award },
    { id: 'faculty-applicants', label: 'Applicants', icon: icons.chart },
    { id: 'notifications', label: 'Alerts', icon: icons.bell, badge: unread },
    { id: 'faculty-profile', label: 'Profile', icon: icons.user }
  ];
  const adminNav = [
    { id: 'admin-dashboard', label: 'Overview', icon: icons.home },
    { id: 'admin-schemes', label: 'Schemes', icon: icons.doc },
    { id: 'admin-users', label: 'Users', icon: icons.user },
    { id: 'admin-reports', label: 'Reports', icon: icons.flag },
    { id: 'admin-audit', label: 'Audit Log', icon: icons.shield },
    { id: 'admin-profile', label: 'Profile', icon: icons.settings }
  ];

  const navItems = user.role === 'student' ? studentNav : user.role === 'faculty' ? facultyNav : adminNav;
  const roleBadgeClass = user.role === 'student'
    ? 'bg-forest-50 text-forest-700 border-forest-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
    : user.role === 'faculty'
    ? 'bg-saffron-50 text-saffron-700 border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
    : 'bg-navy-50 text-navy-800 border-navy-200 dark:bg-navy-800 dark:text-navy-100 dark:border-navy-600';

  let pageContent = '';
  if (user.role === 'student') {
    pageContent = renderStudentPage(page, params, user);
  } else if (user.role === 'faculty') {
    pageContent = renderFacultyPage(page, params, user);
  } else {
    pageContent = renderAdminPage(page, params, user);
  }

  return `
  <div class="min-h-screen sp-body flex flex-col">
    <!-- DEMO BANNER -->
    <div class="bg-saffron-50 dark:bg-amber-950/40 border-b border-saffron-200 dark:border-amber-800/60 px-3 py-1.5 text-center text-[11px] sm:text-xs text-saffron-700 dark:text-amber-300 flex items-center justify-center gap-2">
      <span>⚠️ <strong>DEMO PROTOTYPE</strong> — Sample data only. Official eligibility & submission stay on government portals.</span>
    </div>

    <!-- TOP BAR -->
    <header class="sp-header sticky top-0 z-30">
      <div class="max-w-6xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <button onclick="AppState.navigate('${navItems[0].id}')" class="flex items-center gap-2 text-left">
            <div class="w-8 h-8 bg-navy-800 dark:bg-amber-500 rounded-xl flex items-center justify-center shadow-sm">
              <span class="text-white dark:text-navy-950 font-extrabold text-xs">S²</span>
            </div>
            <div>
              <span class="font-extrabold text-navy-900 dark:text-white text-sm tracking-tight">Scholar<span class="text-saffron-500 dark:text-amber-400">Path</span></span>
            </div>
          </button>
          <span class="hidden sm:inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border capitalize ${roleBadgeClass}">${user.role}</span>
        </div>

        <div class="flex items-center gap-2">
          <div class="hidden lg:flex items-center gap-1.5 text-[11px] bg-forest-50 text-forest-700 border border-forest-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800 px-2.5 py-1 rounded-full font-semibold">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Supabase Live</span>
          </div>

          ${ThemeManager.renderToggleButton()}

          <div class="hidden sm:flex items-center gap-1.5 text-sm sp-text-secondary px-1.5">
            <div class="w-7 h-7 bg-navy-800 dark:bg-amber-500 rounded-full flex items-center justify-center text-white dark:text-navy-950 font-bold text-xs">${user.avatar}</div>
            <span class="font-semibold text-xs sp-text-primary">${user.name.split(' ')[0]}</span>
          </div>

          <button onclick="SupabaseService.signOut()" class="flex items-center gap-1 text-xs font-semibold sp-text-secondary hover:text-red-600 dark:hover:text-red-400 px-2.5 py-1.5 rounded-lg border border-transparent hover:border-red-200 dark:hover:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors" title="Sign out">
            ${icons.logout}
            <span class="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>

    <div class="flex-1 flex">
      <!-- SIDEBAR NAV (desktop) -->
      <aside class="hidden md:flex flex-col w-60 sp-sidebar sticky top-[56px]" style="height: calc(100vh - 90px);">
        <div class="p-3.5 flex-1 overflow-y-auto">
          <!-- User card -->
          <div class="sp-card-muted p-3 mb-4">
            <div class="flex items-center gap-2.5 mb-1.5">
              <div class="w-9 h-9 bg-navy-800 dark:bg-amber-500 rounded-full flex items-center justify-center text-white dark:text-navy-950 font-bold text-sm flex-shrink-0">${user.avatar}</div>
              <div class="min-w-0">
                <div class="font-bold sp-text-primary text-xs leading-tight truncate">${user.name}</div>
                <span class="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize mt-1 ${roleBadgeClass}">${user.role}</span>
              </div>
            </div>
            ${user.role === 'student' ? `<div class="text-[11px] sp-text-muted mt-1.5 truncate">${user.course} · Year ${user.year}</div>` : ''}
            ${user.role === 'faculty' ? `<div class="text-[11px] sp-text-muted mt-1.5 truncate">${user.designation} · ${user.college}</div>` : ''}
          </div>

          <!-- Nav links -->
          <nav class="space-y-1" aria-label="Main navigation">
            ${navItems.map(item => {
              const active = page === item.id;
              return `
              <button onclick="AppState.navigate('${item.id}')"
                class="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${active
                  ? 'bg-navy-800 text-white dark:bg-amber-500 dark:text-navy-950 shadow-sm'
                  : 'sp-text-secondary hover:bg-warm-100 dark:hover:bg-navy-800/70 sp-text-primary'}">
                <span class="${active ? 'text-amber-300 dark:text-navy-950' : 'sp-text-muted'}">${item.icon}</span>
                <span class="flex-1 text-left">${item.label}</span>
                ${item.badge ? `<span class="bg-saffron-500 text-white dark:bg-navy-950 dark:text-amber-400 text-[11px] rounded-full min-w-[20px] h-5 px-1 flex items-center justify-center font-bold">${item.badge}</span>` : ''}
              </button>`;
            }).join('')}
          </nav>
        </div>

        <!-- Feedback link in sidebar -->
        <div class="p-3.5 border-t sp-divider">
          <button onclick="AppState.navigate('feedback')" class="w-full flex items-center gap-2 text-xs font-semibold sp-text-secondary hover:text-saffron-600 dark:hover:text-amber-400 px-2.5 py-2 rounded-xl hover:bg-warm-100 dark:hover:bg-navy-800 transition-colors">
            ${icons.flag} <span>Testing Feedback Form</span>
          </button>
        </div>
      </aside>

      <!-- MAIN CONTENT -->
      <main class="flex-1 min-w-0 pb-24 md:pb-8">
        ${pageContent}
      </main>
    </div>

    <!-- BOTTOM NAV (mobile) -->
    <nav class="md:hidden fixed bottom-0 left-0 right-0 sp-bottom-nav z-30 pb-safe" aria-label="Mobile navigation">
      <div class="flex items-center justify-around px-1 py-2">
        ${navItems.slice(0, 5).map(item => {
          const active = page === item.id;
          return `
          <button onclick="AppState.navigate('${item.id}')"
            class="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl transition-colors relative ${active ? 'text-navy-900 dark:text-amber-400 font-bold' : 'sp-text-muted'}">
            ${item.icon}
            <span class="text-[11px] leading-none">${item.label}</span>
            ${item.badge ? `<span class="absolute top-0 right-1 bg-saffron-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none">${item.badge}</span>` : ''}
          </button>`;
        }).join('')}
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
    case 'college-apply': return renderCollegeScholarshipApply(user, params);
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
