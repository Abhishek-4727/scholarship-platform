// ============================================================
// PUBLIC PAGES — Landing, Login, Register with Google & Supabase
// ============================================================

function renderPublicPage(page, params) {
  if (page === 'login') return renderLogin(params);
  if (page === 'register') return renderRegister();
  return renderLanding();
}

function getGoogleIconSvg() {
  return `
    <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
    </svg>`;
}

function renderLanding() {
  return `
  <div class="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50">
    <!-- DEMO & DATABASE STATUS BANNER -->
    <div class="bg-gradient-to-r from-indigo-900 to-indigo-800 text-white px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 shadow-sm">
      <div class="flex items-center gap-2">
        <span class="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <span class="font-medium">⚡ Connected to Supabase DB</span>
        <span class="hidden sm:inline text-indigo-200">| Project: irsarlqrivvgjnyszuqw.supabase.co</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="bg-indigo-700/80 px-2 py-0.5 rounded text-[11px] font-medium text-emerald-300">🇮🇳 36 States & UTs Catalog</span>
        <span class="text-amber-300 font-semibold text-[11px]">⚠️ DTL Project Prototype</span>
      </div>
    </div>

    <!-- HEADER -->
    <header class="bg-white shadow-sm sticky top-0 z-30">
      <div class="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
            <span class="text-white font-extrabold text-sm">S²</span>
          </div>
          <div>
            <div class="font-bold text-indigo-950 text-sm leading-tight">Scholar<span class="text-indigo-600">Path</span></div>
            <div class="text-[11px] text-gray-400 leading-none">Student Scheme & Scholarship Platform</div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="SupabaseService.signInWithGoogle('student')" class="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 border border-gray-300 hover:border-gray-400 hover:bg-gray-50 rounded-lg text-xs font-semibold text-gray-700 transition-colors shadow-sm">
            ${getGoogleIconSvg()}
            <span>Sign in with Google</span>
          </button>
          <button onclick="AppState.navigate('login')" class="btn-primary text-xs px-3.5 py-1.5">Sign In</button>
        </div>
      </div>
    </header>

    <!-- HERO -->
    <section class="max-w-5xl mx-auto px-4 pt-10 pb-8 text-center">
      <div class="inline-flex items-center gap-2 bg-indigo-100/80 text-indigo-800 px-3 py-1 rounded-full text-xs font-semibold mb-4 border border-indigo-200/60">
        ${icons.shield} Design Thinking Lab Prototype · Powered by Supabase
      </div>
      <h1 class="text-3xl sm:text-5xl font-black text-gray-900 mb-4 tracking-tight leading-tight">
        Discover Scholarships.<br><span class="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600">Across Every Indian State.</span>
      </h1>
      <p class="text-gray-600 text-sm sm:text-base max-w-2xl mx-auto mb-6 leading-relaxed">
        Find verified central and state government scholarships across all 36 Indian states and Union Territories. Understand likely eligibility, prepare essential documents, and reach official portals safely.
      </p>

      <!-- GOOGLE SIGN IN PROMINENT ACTION -->
      <div class="max-w-md mx-auto mb-8 bg-white p-4 rounded-2xl shadow-md border border-indigo-100">
        <div class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Quick One-Click Sign In</div>
        <button onclick="SupabaseService.signInWithGoogle('student')" 
          class="w-full flex items-center justify-center gap-3 py-3 px-4 border border-gray-300 hover:border-gray-400 hover:bg-gray-50 active:bg-gray-100 rounded-xl font-semibold text-gray-800 text-sm transition-all shadow-sm hover:shadow">
          ${getGoogleIconSvg()}
          <span>Continue with Google</span>
        </button>
        <div class="mt-2.5 text-[11px] text-gray-400">
          Integrated with Supabase Auth & Google OAuth
        </div>
      </div>

      <!-- ROLE-SPECIFIC BUTTONS -->
      <div class="flex flex-col sm:flex-row gap-3 justify-center">
        <button onclick="AppState.navigate('login', {role:'student'})" class="btn-primary text-sm px-6 py-3 flex items-center justify-center gap-2 shadow-sm">
          ${icons.user} Student Portal Sign In
        </button>
        <button onclick="AppState.navigate('login', {role:'faculty'})" class="btn-secondary text-sm px-6 py-3 flex items-center justify-center gap-2">
          ${icons.award} Faculty / Coordinator Sign In
        </button>
        <button onclick="AppState.navigate('login', {role:'admin'})" class="btn-outline text-sm px-6 py-3 flex items-center justify-center gap-2">
          ${icons.settings} Admin Dashboard
        </button>
      </div>
    </section>

    <!-- ALL STATES COVERAGE STRIP -->
    <section class="max-w-5xl mx-auto px-4 py-4">
      <div class="bg-gradient-to-r from-blue-900 via-indigo-900 to-indigo-950 text-white rounded-2xl p-5 shadow-sm border border-indigo-800">
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 mb-3">
          <div>
            <div class="text-amber-400 font-bold text-xs uppercase tracking-wide">Pan-India Coverage</div>
            <h3 class="text-lg font-extrabold text-white">Scholarships for all 28 States & 8 Union Territories</h3>
          </div>
          <button onclick="quickLogin('priya@demo.test', 'demo123'); setTimeout(() => AppState.navigate('schemes'), 100);" 
            class="bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors whitespace-nowrap shadow-sm">
            Browse All State Schemes →
          </button>
        </div>
        <div class="flex flex-wrap gap-1.5 text-xs text-indigo-200">
          ${APP_DATA.allStates.slice(0, 16).map(st => `<span class="bg-white/10 px-2 py-0.5 rounded-full">${st}</span>`).join('')}
          <span class="bg-white/10 px-2 py-0.5 rounded-full font-semibold text-amber-300">+20 more States & UTs</span>
        </div>
      </div>
    </section>

    <!-- WHAT THIS PLATFORM DOES -->
    <section class="max-w-5xl mx-auto px-4 py-6">
      <h2 class="text-lg font-bold text-gray-800 mb-4 text-center">Core Platform Features</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        ${[
          { icon: icons.search, title: 'State & Central Directory', desc: 'Browse official government scholarship portals from Karnataka (SSP), Maharashtra (MahaDBT), UP, West Bengal, Kerala, and more.' },
          { icon: icons.checkCircle, title: 'Likely Eligibility Check', desc: 'Interactive guidance checking category, domicile state, income, and CGPA thresholds with clear criteria breakdown.' },
          { icon: icons.doc, title: 'Document Readiness', desc: 'State-specific document checklists with simulated uploads and explanations for required revenue certificates.' },
          { icon: icons.shield, title: 'Fair College Selection', desc: 'Faculty scholarship management with published criteria, weighted ranking breakdown, and transparent audit logging.' }
        ].map(f => `
          <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
            <div class="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center mx-auto mb-2.5 text-indigo-600">${f.icon}</div>
            <h3 class="font-bold text-gray-800 mb-1.5 text-xs sm:text-sm">${f.title}</h3>
            <p class="text-xs text-gray-500 leading-relaxed">${f.desc}</p>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- DEMO ACCOUNTS -->
    <section class="max-w-5xl mx-auto px-4 py-4">
      <div class="bg-white rounded-2xl p-5 shadow-sm border border-indigo-100">
        <h3 class="font-bold text-gray-800 mb-3 flex items-center gap-2 text-sm">${icons.shield} Demo Accounts for Testing</h3>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          ${[
            { role: 'Student (Priya Sharma)', email: 'priya@demo.test', pass: 'demo123', color: 'blue', state: 'Maharashtra' },
            { role: 'Student (Arjun Mehta)', email: 'arjun@demo.test', pass: 'demo123', color: 'blue', state: 'Maharashtra' },
            { role: 'Faculty Coordinator', email: 'faculty@demo.test', pass: 'demo123', color: 'purple', state: 'Demo College' },
          ].map(a => `
            <div class="bg-${a.color}-50/60 rounded-xl p-3 border border-${a.color}-100">
              <div class="font-bold text-${a.color}-900 text-xs uppercase tracking-wide mb-1">${a.role}</div>
              <div class="text-gray-700 font-mono text-xs">${a.email}</div>
              <div class="text-gray-500 text-[11px] mb-2">Password: <span class="font-mono text-gray-700 font-semibold">${a.pass}</span></div>
              <button onclick="quickLogin('${a.email}', '${a.pass}')" class="text-xs font-semibold text-${a.color}-600 hover:text-${a.color}-800 underline">Sign in as ${a.role.split(' ')[0]} →</button>
            </div>
          `).join('')}
        </div>
        <div class="mt-3 bg-gray-50 rounded-xl p-3 text-xs text-gray-600 flex items-center justify-between flex-wrap gap-2">
          <div><span class="font-bold text-gray-700">Admin Account:</span> admin@demo.test / admin123</div>
          <button onclick="quickLogin('admin@demo.test', 'admin123')" class="text-indigo-600 hover:underline font-semibold">Sign in as Admin →</button>
        </div>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="border-t border-gray-200 mt-8 py-6 text-center text-xs text-gray-500">
      <p class="font-medium">ScholarPath — Design Thinking Lab (DTL) Prototype · Connected to Supabase</p>
      <p class="mt-1">All data is simulated demo content. Official scholarship applications must be made on the respective official government portals.</p>
    </footer>
  </div>`;
}

function renderLogin(params = {}) {
  const roleHints = {
    student: { email: 'priya@demo.test', pass: 'demo123', label: 'Student' },
    faculty: { email: 'faculty@demo.test', pass: 'demo123', label: 'Faculty' },
    admin: { email: 'admin@demo.test', pass: 'admin123', label: 'Admin' }
  };
  const hint = params.role ? roleHints[params.role] : null;

  return `
  <div class="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex flex-col">
    <!-- DEMO BANNER -->
    <div class="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-800">
      <strong>⚠️ DEMO PROTOTYPE</strong> — Sign in using Google or the demo credentials below.
    </div>

    <div class="flex-1 flex items-center justify-center px-4 py-8">
      <div class="w-full max-w-sm">
        <div class="text-center mb-6">
          <div class="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md">
            <span class="text-white font-black text-xl">S²</span>
          </div>
          <h1 class="text-2xl font-black text-gray-900 tracking-tight">ScholarPath</h1>
          <p class="text-xs text-gray-500 mt-1">Sign in with Google or your role credentials</p>
        </div>

        <div class="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          
          <!-- GOOGLE SIGN IN BUTTON -->
          <button onclick="SupabaseService.signInWithGoogle('${params.role || 'student'}')" 
            class="w-full flex items-center justify-center gap-3 py-2.5 px-4 border border-gray-300 hover:border-gray-400 hover:bg-gray-50 active:bg-gray-100 rounded-xl font-semibold text-gray-700 text-sm transition-all shadow-sm mb-4">
            ${getGoogleIconSvg()}
            <span>Sign in with Google</span>
          </button>

          <!-- DIVIDER -->
          <div class="flex items-center gap-3 mb-4">
            <div class="flex-1 h-px bg-gray-200"></div>
            <span class="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">or with demo email</span>
            <div class="flex-1 h-px bg-gray-200"></div>
          </div>

          <div id="login-error" class="hidden bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2 text-xs mb-4"></div>
          
          <form id="loginForm" onsubmit="handleLogin(event)">
            <div class="mb-3.5">
              <label class="block text-xs font-semibold text-gray-700 mb-1" for="loginEmail">Email address</label>
              <input type="email" id="loginEmail" value="${hint ? hint.email : ''}" required
                class="form-input"
                placeholder="your@email.com" />
            </div>
            <div class="mb-4">
              <label class="block text-xs font-semibold text-gray-700 mb-1" for="loginPass">Password</label>
              <input type="password" id="loginPass" value="${hint ? hint.pass : ''}" required
                class="form-input"
                placeholder="Enter password" />
            </div>
            <button type="submit" class="w-full btn-primary py-2.5 font-bold text-sm shadow-sm">Sign In</button>
          </form>
          
          <!-- QUICK DEMO LOGINS -->
          <div class="mt-5 pt-4 border-t border-gray-100">
            <div class="text-xs text-gray-500 mb-2 font-semibold">Quick test logins:</div>
            <div class="grid grid-cols-2 gap-2">
              ${[
                { label: 'Student (Priya)', e: 'priya@demo.test', p: 'demo123' },
                { label: 'Student (Arjun)', e: 'arjun@demo.test', p: 'demo123' },
                { label: 'Faculty / Coord', e: 'faculty@demo.test', p: 'demo123' },
                { label: 'Admin', e: 'admin@demo.test', p: 'admin123' }
              ].map(d => `<button onclick="quickLogin('${d.e}','${d.p}')" class="text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 transition-colors text-left font-medium truncate">${d.label}</button>`).join('')}
            </div>
          </div>

          <!-- SUPABASE STATUS FOOTER IN CARD -->
          <div class="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
            <span class="flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>Supabase Connected</span>
            </span>
            <span class="font-mono text-[10px]">v2.x</span>
          </div>
        </div>

        <div class="text-center mt-4">
          <button onclick="AppState.navigate('landing')" class="text-xs font-semibold text-indigo-600 hover:underline">← Back to landing page</button>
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
