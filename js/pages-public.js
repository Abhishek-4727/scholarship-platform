// ============================================================
// PUBLIC PAGES — Landing, Login, Register (Warm Navy + Saffron + Green)
// ============================================================

function renderPublicPage(page, params) {
  if (page === 'login') return renderLogin(params);
  if (page === 'register') return renderRegister();
  return renderLanding();
}

function getGoogleIconSvg() {
  return `
    <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
    </svg>`;
}

function renderLanding() {
  return `
  <div class="min-h-screen sp-body">
    <!-- DEMO & DATABASE STATUS BANNER -->
    <div class="bg-navy-900 dark:bg-navy-950 text-white px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 border-b border-navy-800">
      <div class="flex items-center gap-2">
        <span class="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <span class="font-medium">Prototype Demo · Sample Data Only</span>
        <span class="hidden sm:inline text-navy-200">| Supabase Connected</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="bg-navy-800 px-2 py-0.5 rounded text-[11px] font-medium text-amber-300 border border-navy-700">36 States & UTs</span>
        <span class="text-emerald-300 font-medium text-[11px] hidden sm:inline">Official Portals Only</span>
      </div>
    </div>

    <!-- HEADER -->
    <header class="sp-header sticky top-0 z-30">
      <div class="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 bg-navy-800 dark:bg-amber-500 rounded-xl flex items-center justify-center shadow-sm">
            <span class="text-white dark:text-navy-950 font-extrabold text-sm">S²</span>
          </div>
          <div>
            <div class="font-extrabold text-navy-900 dark:text-white text-base leading-tight tracking-tight">
              Scholar<span class="text-saffron-500 dark:text-amber-400">Path</span>
            </div>
            <div class="text-[11px] sp-text-muted leading-none">Student Scheme & Scholarship Platform</div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          ${ThemeManager.renderToggleButton()}
          <button onclick="SupabaseService.signInWithGoogle(window._landingGoogleRole || 'student')"
            class="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 border sp-border bg-white dark:bg-navy-900 hover:border-saffron-500 rounded-lg text-xs font-semibold sp-text-primary transition-colors shadow-sm">
            ${getGoogleIconSvg()}
            <span>Google Sign In</span>
          </button>
          <button onclick="AppState.navigate('login')" class="btn-primary text-xs px-3.5 py-2">Sign In</button>
        </div>
      </div>
    </header>

    <!-- HERO -->
    <section class="max-w-5xl mx-auto px-4 pt-10 pb-6 text-center">
      <div class="inline-flex items-center gap-2 bg-saffron-50 dark:bg-amber-950/50 text-saffron-700 dark:text-amber-300 px-3.5 py-1 rounded-full text-xs font-semibold mb-4 border border-saffron-200 dark:border-amber-800">
        ${icons.shield} Design Thinking Lab Prototype · Guidance Only (Not Official)
      </div>
      <h1 class="text-3xl sm:text-5xl font-extrabold sp-text-primary mb-4 tracking-tight leading-tight">
        Discover Scholarships.<br>
        <span class="text-saffron-600 dark:text-amber-400">Prepare Clearly.</span>
        <span class="text-forest-600 dark:text-emerald-400">Apply Officially.</span>
      </h1>
      <p class="sp-text-secondary text-sm sm:text-base max-w-2xl mx-auto mb-7 leading-relaxed">
        Help students across India find relevant government schemes, understand likely eligibility, organize required documents, and reach official portals—while giving college faculty a fair, explainable selection workspace.
      </p>

      <!-- 4-STEP JOURNEY PREVIEW -->
      <div class="max-w-3xl mx-auto mb-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left">
        ${[
          { num: '1', title: 'Discover', desc: 'Search & filter schemes by state & category', accent: 'bg-navy-800 text-white dark:bg-amber-500 dark:text-navy-950' },
          { num: '2', title: 'Check eligibility', desc: 'Guided check with clear match reasons', accent: 'bg-saffron-500 text-white dark:bg-amber-400 dark:text-navy-950' },
          { num: '3', title: 'Prepare documents', desc: 'Scheme checklist & readiness tracker', accent: 'bg-forest-600 text-white dark:bg-emerald-500 dark:text-navy-950' },
          { num: '4', title: 'Apply', desc: 'Handoff to official government portal', accent: 'bg-navy-700 text-white dark:bg-slate-200 dark:text-navy-950' }
        ].map(step => `
          <div class="sp-card p-3">
            <div class="flex items-center gap-2 mb-1">
              <span class="w-5 h-5 rounded-full ${step.accent} text-[11px] font-bold flex items-center justify-center flex-shrink-0">${step.num}</span>
              <span class="font-bold text-xs sp-text-primary">${step.title}</span>
            </div>
            <p class="text-[11px] sp-text-muted leading-snug">${step.desc}</p>
          </div>
        `).join('')}
      </div>

      <!-- GOOGLE SIGN IN PROMINENT ACTION (ALL ROLES) -->
      <div class="max-w-md mx-auto mb-6 sp-card p-4">
        <div class="text-[11px] font-bold sp-text-muted uppercase tracking-wider mb-2">Quick Google Sign In — Choose Role</div>
        <div class="grid grid-cols-3 gap-1.5 mb-3 p-1 rounded-xl sp-card-muted" role="group" aria-label="Select role for Google Sign In">
          ${[
            { id: 'student', label: 'Student' },
            { id: 'faculty', label: 'Faculty' },
            { id: 'admin', label: 'Admin' }
          ].map(r => `
            <button type="button" data-landing-google-role="${r.id}" onclick="selectLandingGoogleRole('${r.id}')"
              class="py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${r.id === 'student' ? 'bg-navy-800 text-white dark:bg-amber-500 dark:text-navy-950 shadow-sm' : 'sp-text-secondary hover:sp-text-primary'}">
              ${r.label}
            </button>
          `).join('')}
        </div>
        <button id="landingGoogleBtn" onclick="SupabaseService.signInWithGoogle(window._landingGoogleRole || 'student')"
          class="w-full flex items-center justify-center gap-3 py-2.5 px-4 border sp-border bg-white dark:bg-navy-950 hover:border-saffron-500 rounded-xl font-semibold sp-text-primary text-sm transition-all shadow-sm">
          ${getGoogleIconSvg()}
          <span id="landingGoogleBtnText">Continue with Google as Student</span>
        </button>
        <div class="mt-2 text-[11px] sp-text-muted">
          Supports Student, Faculty & Admin via Supabase Auth
        </div>
      </div>

      <!-- ROLE-SPECIFIC BUTTONS -->
      <div class="flex flex-col sm:flex-row gap-3 justify-center">
        <button onclick="AppState.navigate('login', {role:'student'})" class="btn-primary text-sm px-6 py-3 shadow-sm">
          ${icons.user} Student Portal Sign In
        </button>
        <button onclick="AppState.navigate('login', {role:'faculty'})" class="btn-secondary text-sm px-6 py-3">
          ${icons.award} Faculty / Coordinator Sign In
        </button>
        <button onclick="AppState.navigate('login', {role:'admin'})" class="btn-outline text-sm px-6 py-3">
          ${icons.settings} Admin Dashboard
        </button>
      </div>
    </section>

    <!-- ALL STATES COVERAGE STRIP -->
    <section class="max-w-5xl mx-auto px-4 py-4">
      <div class="bg-navy-900 dark:bg-navy-950 text-white rounded-2xl p-5 shadow-sm border border-navy-800">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-3">
          <div>
            <div class="text-amber-400 font-bold text-xs uppercase tracking-wide">Pan-India Directory</div>
            <h2 class="text-lg font-extrabold text-white">Schemes for All 28 States & 8 Union Territories</h2>
          </div>
          <button onclick="quickLogin('priya@demo.test', 'demo123'); setTimeout(() => AppState.navigate('schemes'), 100);"
            class="bg-saffron-500 hover:bg-amber-400 text-navy-950 text-xs font-bold px-4 py-2 rounded-xl transition-colors whitespace-nowrap shadow-sm">
            Explore All State Schemes →
          </button>
        </div>
        <div class="flex flex-wrap gap-1.5 text-xs text-navy-100">
          ${APP_DATA.allStates.slice(0, 16).map(st => `<span class="bg-white/10 px-2.5 py-0.5 rounded-full">${st}</span>`).join('')}
          <span class="bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-full font-semibold">+20 more States & UTs</span>
        </div>
      </div>
    </section>

    <!-- DEMO ACCOUNTS -->
    <section class="max-w-5xl mx-auto px-4 py-5">
      <div class="sp-card p-5">
        <h2 class="font-bold sp-text-primary mb-3 flex items-center gap-2 text-sm">${icons.shield} Demo Accounts for User Testing (Sample Data)</h2>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          ${[
            { role: 'Student · Priya Sharma', email: 'priya@demo.test', pass: 'demo123', badge: 'bg-forest-50 text-forest-700 border-forest-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800' },
            { role: 'Student · Arjun Mehta', email: 'arjun@demo.test', pass: 'demo123', badge: 'bg-forest-50 text-forest-700 border-forest-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800' },
            { role: 'Faculty · Dr. Rekha Verma', email: 'faculty@demo.test', pass: 'demo123', badge: 'bg-saffron-50 text-saffron-700 border-saffron-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800' }
          ].map(a => `
            <div class="sp-card-muted p-3.5">
              <span class="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full border mb-2 ${a.badge}">${a.role}</span>
              <div class="sp-text-primary font-mono text-xs">${a.email}</div>
              <div class="sp-text-muted text-[11px] mb-2.5">Password: <span class="font-mono font-semibold sp-text-secondary">${a.pass}</span></div>
              <button onclick="quickLogin('${a.email}', '${a.pass}')" class="text-xs font-bold text-navy-800 dark:text-amber-400 hover:underline">
                Quick Sign In →
              </button>
            </div>
          `).join('')}
        </div>
        <div class="mt-3 sp-card-muted p-3 text-xs sp-text-secondary flex items-center justify-between flex-wrap gap-2">
          <div><span class="font-bold sp-text-primary">Admin Demo:</span> <span class="font-mono">admin@demo.test</span> / <span class="font-mono">admin123</span></div>
          <button onclick="quickLogin('admin@demo.test', 'admin123')" class="text-navy-800 dark:text-amber-400 hover:underline font-bold">Sign in as Admin →</button>
        </div>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="border-t sp-border mt-6 py-6 text-center text-xs sp-text-muted px-4">
      <p class="font-semibold sp-text-secondary">ScholarPath — Design Thinking Lab (DTL) Prototype · Not an official government service</p>
      <p class="mt-1">All scheme and student data is sample demo content. Official applications must be submitted on official portals such as <a href="https://scholarships.gov.in" target="_blank" rel="noopener noreferrer" class="text-saffron-600 dark:text-amber-400 hover:underline font-medium">scholarships.gov.in</a>.</p>
    </footer>
  </div>`;
}

function renderLogin(params = {}) {
  const roleHints = {
    student: { email: 'priya@demo.test', pass: 'demo123', label: 'Student' },
    faculty: { email: 'faculty@demo.test', pass: 'demo123', label: 'Faculty' },
    admin: { email: 'admin@demo.test', pass: 'admin123', label: 'Admin' }
  };
  const activeRole = ['student', 'faculty', 'admin'].includes(params.role) ? params.role : 'student';
  const hint = params.role ? roleHints[activeRole] : null;

  return `
  <div class="min-h-screen sp-body flex flex-col">
    <!-- TOP BAR -->
    <div class="bg-saffron-50 dark:bg-amber-950/40 border-b border-saffron-200 dark:border-amber-800/60 px-4 py-2 flex items-center justify-between text-xs text-saffron-700 dark:text-amber-300">
      <span><strong>⚠️ DEMO PROTOTYPE</strong> — Sample testing accounts & Google Sign-In.</span>
      ${ThemeManager.renderToggleButton(true)}
    </div>

    <div class="flex-1 flex items-center justify-center px-4 py-8">
      <div class="w-full max-w-sm">
        <div class="text-center mb-6">
          <div class="w-12 h-12 bg-navy-800 dark:bg-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md">
            <span class="text-white dark:text-navy-950 font-black text-xl">S²</span>
          </div>
          <h1 class="text-2xl font-extrabold sp-text-primary tracking-tight">ScholarPath</h1>
          <p class="text-xs sp-text-muted mt-1">Signing in as <strong class="sp-text-primary capitalize">${roleHints[activeRole].label}</strong></p>
        </div>

        <div class="sp-card p-6">
          <!-- ROLE SWITCHER FOR GOOGLE & DEMO SIGN IN -->
          <div class="mb-4">
            <div class="text-[11px] font-bold sp-text-muted uppercase tracking-wider mb-1.5">Select Role</div>
            <div class="grid grid-cols-3 gap-1.5 p-1 rounded-xl sp-card-muted" role="group" aria-label="Select sign-in role">
              ${['student', 'faculty', 'admin'].map(r => `
                <button type="button" onclick="AppState.navigate('login', {role:'${r}'})"
                  class="py-1.5 px-2 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${activeRole === r ? 'bg-navy-800 text-white dark:bg-amber-500 dark:text-navy-950 shadow-sm' : 'sp-text-secondary hover:sp-text-primary'}">
                  ${r}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- GOOGLE SIGN IN BUTTON -->
          <button onclick="SupabaseService.signInWithGoogle('${activeRole}')"
            class="w-full flex items-center justify-center gap-3 py-2.5 px-4 border sp-border bg-white dark:bg-navy-950 hover:border-saffron-500 rounded-xl font-semibold sp-text-primary text-sm transition-all shadow-sm mb-4">
            ${getGoogleIconSvg()}
            <span>Sign in with Google (${roleHints[activeRole].label})</span>
          </button>

          <!-- DIVIDER -->
          <div class="flex items-center gap-3 mb-4">
            <div class="flex-1 h-px bg-warm-200 dark:bg-navy-700"></div>
            <span class="text-[11px] font-semibold sp-text-muted uppercase tracking-wider">or with demo email</span>
            <div class="flex-1 h-px bg-warm-200 dark:bg-navy-700"></div>
          </div>

          <div id="login-error" class="hidden bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg px-3 py-2 text-xs mb-4"></div>

          <form id="loginForm" onsubmit="handleLogin(event)">
            <div class="mb-3.5">
              <label class="block text-xs font-semibold sp-text-secondary mb-1" for="loginEmail">Email address</label>
              <input type="email" id="loginEmail" value="${hint ? hint.email : ''}" required
                class="form-input" placeholder="your@email.com" />
            </div>
            <div class="mb-4">
              <label class="block text-xs font-semibold sp-text-secondary mb-1" for="loginPass">Password</label>
              <input type="password" id="loginPass" value="${hint ? hint.pass : ''}" required
                class="form-input" placeholder="Enter password" />
            </div>
            <button type="submit" class="w-full btn-primary py-2.5 font-bold text-sm shadow-sm">Sign In</button>
          </form>

          <!-- QUICK DEMO LOGINS -->
          <div class="mt-5 pt-4 border-t sp-divider">
            <div class="text-xs sp-text-muted mb-2 font-semibold">Quick test logins:</div>
            <div class="grid grid-cols-2 gap-2">
              ${[
                { label: 'Student (Priya)', e: 'priya@demo.test', p: 'demo123' },
                { label: 'Student (Arjun)', e: 'arjun@demo.test', p: 'demo123' },
                { label: 'Faculty / Coord', e: 'faculty@demo.test', p: 'demo123' },
                { label: 'Admin', e: 'admin@demo.test', p: 'admin123' }
              ].map(d => `<button onclick="quickLogin('${d.e}','${d.p}')" class="text-xs border sp-border rounded-lg px-2.5 py-1.5 hover:border-saffron-500 sp-card-muted sp-text-primary transition-colors text-left font-medium truncate">${d.label}</button>`).join('')}
            </div>
          </div>

          <div class="mt-4 pt-3 border-t sp-divider flex items-center justify-between text-[11px] sp-text-muted">
            <span class="flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>Supabase Connected</span>
            </span>
            <span class="font-mono text-[10px]">Auth v2</span>
          </div>
        </div>

        <div class="text-center mt-4">
          <button onclick="AppState.navigate('landing')" class="text-xs font-semibold text-navy-800 dark:text-amber-400 hover:underline">← Back to landing page</button>
        </div>
      </div>
    </div>
  </div>`;
}

function renderRegister() {
  return renderLogin();
}

// ============================================================
// LOGIN HANDLER
// ============================================================
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPass').value;
  const user = APP_DATA.getUserByCredentials(email, pass);
  const errEl = document.getElementById('login-error');

  if (!user) {
    errEl.textContent = 'Invalid email or password. You can use the quick demo logins or Sign in with Google above.';
    errEl.classList.remove('hidden');
    return;
  }
  errEl.classList.add('hidden');
  AppState.login(user);
  AppState.navigate(user.role === 'student' ? 'student-dashboard' : user.role === 'faculty' ? 'faculty-dashboard' : 'admin-dashboard');
}

function quickLogin(email, pass) {
  const user = APP_DATA.getUserByCredentials(email, pass);
  if (!user) return;
  AppState.login(user);
  AppState.navigate(user.role === 'student' ? 'student-dashboard' : user.role === 'faculty' ? 'faculty-dashboard' : 'admin-dashboard');
}

function selectLandingGoogleRole(role) {
  window._landingGoogleRole = ['student', 'faculty', 'admin'].includes(role) ? role : 'student';
  const labels = { student: 'Student', faculty: 'Faculty', admin: 'Admin' };
  const btnText = document.getElementById('landingGoogleBtnText');
  if (btnText) btnText.textContent = `Continue with Google as ${labels[window._landingGoogleRole]}`;

  document.querySelectorAll('[data-landing-google-role]').forEach(btn => {
    const isActive = btn.getAttribute('data-landing-google-role') === window._landingGoogleRole;
    btn.className = `py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${isActive ? 'bg-navy-800 text-white dark:bg-amber-500 dark:text-navy-950 shadow-sm' : 'sp-text-secondary hover:sp-text-primary'}`;
  });
}
