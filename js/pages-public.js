// ============================================================
// PUBLIC PAGES — Landing, Login, Register
// ============================================================

function renderPublicPage(page, params) {
  if (page === 'login') return renderLogin(params);
  if (page === 'register') return renderRegister();
  return renderLanding();
}

function renderLanding() {
  return `
  <div class="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50">
    <!-- DEMO BANNER -->
    <div class="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-800">
      <strong>⚠️ PROTOTYPE / DEMO</strong> — This is a design-thinking lab prototype. All schemes, student data, and eligibility results are sample content only. Not an official government service.
    </div>

    <!-- HEADER -->
    <header class="bg-white shadow-sm sticky top-0 z-30">
      <div class="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-sm">S²</span>
          </div>
          <div>
            <div class="font-bold text-indigo-900 text-sm leading-tight">Scholar<span class="text-indigo-500">Path</span></div>
            <div class="text-xs text-gray-400 leading-none">Student Scheme & Scholarship Platform</div>
          </div>
        </div>
        <button onclick="AppState.navigate('login')" class="btn-primary text-sm px-4 py-2">Sign In</button>
      </div>
    </header>

    <!-- HERO -->
    <section class="max-w-5xl mx-auto px-4 pt-12 pb-8 text-center">
      <div class="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-medium mb-4">
        ${icons.shield} Design Thinking Lab — DTL Project Prototype
      </div>
      <h1 class="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4 leading-tight">
        Discover Scholarships.<br><span class="text-indigo-600">Know Your Eligibility.</span>
      </h1>
      <p class="text-gray-600 text-base max-w-2xl mx-auto mb-8">
        A prototype platform to help students find relevant government schemes, understand likely eligibility, prepare documents, and reach official portals. Faculty can manage college scholarship selection fairly and transparently.
      </p>
      <div class="flex flex-col sm:flex-row gap-3 justify-center">
        <button onclick="AppState.navigate('login', {role:'student'})" class="btn-primary text-base px-6 py-3 flex items-center justify-center gap-2">
          ${icons.user} Student Sign In
        </button>
        <button onclick="AppState.navigate('login', {role:'faculty'})" class="btn-secondary text-base px-6 py-3 flex items-center justify-center gap-2">
          ${icons.award} Faculty Sign In
        </button>
        <button onclick="AppState.navigate('login', {role:'admin'})" class="btn-outline text-base px-6 py-3 flex items-center justify-center gap-2">
          ${icons.settings} Admin Sign In
        </button>
      </div>
    </section>

    <!-- WHAT THIS PLATFORM DOES -->
    <section class="max-w-5xl mx-auto px-4 py-8">
      <h2 class="text-xl font-bold text-gray-800 mb-6 text-center">What ScholarPath helps you do</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        ${[
          { icon: icons.search, title: 'Discover Schemes', desc: 'Browse government scholarships with filters for category, education level, and state.' },
          { icon: icons.checkCircle, title: 'Check Eligibility', desc: 'Answer a short questionnaire to see likely eligibility — clearly labelled as guidance, not official.' },
          { icon: icons.doc, title: 'Prepare Documents', desc: 'Get a scheme-specific checklist, understand what each document is for, and track readiness.' },
          { icon: icons.external, title: 'Apply via Official Portal', desc: 'All applications go through official government portals. We guide, not submit.' }
        ].map(f => `
          <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 text-center">
            <div class="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center mx-auto mb-3 text-indigo-600">${f.icon}</div>
            <h3 class="font-semibold text-gray-800 mb-2 text-sm">${f.title}</h3>
            <p class="text-xs text-gray-500 leading-relaxed">${f.desc}</p>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- DEMO ACCOUNTS -->
    <section class="max-w-5xl mx-auto px-4 py-6">
      <div class="bg-white rounded-xl p-5 shadow-sm border border-indigo-100">
        <h3 class="font-bold text-gray-800 mb-4 flex items-center gap-2">${icons.shield} Demo Accounts for User Testing</h3>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          ${[
            { role: 'Student (Priya Sharma)', email: 'priya@demo.test', pass: 'demo123', color: 'blue', nav: 'student' },
            { role: 'Student (Arjun Mehta)', email: 'arjun@demo.test', pass: 'demo123', color: 'blue', nav: 'student' },
            { role: 'Faculty / Coordinator', email: 'faculty@demo.test', pass: 'demo123', color: 'purple', nav: 'faculty' },
          ].map(a => `
            <div class="bg-${a.color}-50 rounded-lg p-3 border border-${a.color}-100">
              <div class="font-semibold text-${a.color}-800 mb-2 text-xs uppercase tracking-wide">${a.role}</div>
              <div class="text-gray-700 font-mono text-xs">${a.email}</div>
              <div class="text-gray-500 text-xs mb-2">Password: <span class="font-mono">${a.pass}</span></div>
              <button onclick="quickLogin('${a.email}', '${a.pass}')" class="text-xs font-medium text-${a.color}-600 hover:text-${a.color}-800 underline">Quick login →</button>
            </div>
          `).join('')}
        </div>
        <div class="mt-3 bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
          <span class="font-medium">Admin:</span> admin@demo.test / admin123 — Full platform management access
        </div>
      </div>
    </section>

    <!-- TASK SCENARIOS -->
    <section class="max-w-5xl mx-auto px-4 py-6">
      <div class="bg-indigo-900 rounded-xl p-5 text-white">
        <h3 class="font-bold mb-4 text-lg">🎯 User Testing Scenarios</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <div class="text-indigo-300 font-semibold text-xs uppercase tracking-wide mb-2">Student Tasks</div>
            <ul class="space-y-1.5 text-sm">
              ${['Find one relevant scholarship scheme', 'Decide if you likely meet its eligibility criteria', 'Identify the documents you need to prepare', 'Find the official application link', 'Save the scheme or set a deadline reminder'].map(t => `<li class="flex items-start gap-2"><span class="text-indigo-400 mt-0.5">→</span>${t}</li>`).join('')}
            </ul>
          </div>
          <div>
            <div class="text-indigo-300 font-semibold text-xs uppercase tracking-wide mb-2">Faculty Tasks</div>
            <ul class="space-y-1.5 text-sm">
              ${['Set scholarship criteria and scoring weights', 'Review a ranked applicant list', 'Shortlist qualified applicants', 'Select a student and record a written reason'].map(t => `<li class="flex items-start gap-2"><span class="text-purple-400 mt-0.5">→</span>${t}</li>`).join('')}
            </ul>
          </div>
        </div>
        <div class="mt-4 pt-4 border-t border-indigo-800 text-xs text-indigo-300">
          Provide feedback using the Feedback Form in the sidebar after each session. Focus on task completion, navigation clarity, and perceived fairness.
        </div>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="border-t border-gray-200 mt-8 py-6 text-center text-xs text-gray-500">
      <p>ScholarPath — Design Thinking Lab Prototype · Not an official government service</p>
      <p class="mt-1">All scheme data is sample/demo content. For official information, visit <a href="https://scholarships.gov.in" target="_blank" class="text-indigo-600 hover:underline">scholarships.gov.in</a></p>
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
    <div class="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-800">
      <strong>⚠️ DEMO PROTOTYPE</strong> — Use demo accounts below. No real data is processed.
    </div>
    <div class="flex-1 flex items-center justify-center px-4 py-8">
      <div class="w-full max-w-sm">
        <div class="text-center mb-6">
          <div class="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-3">
            <span class="text-white font-bold text-lg">S²</span>
          </div>
          <h1 class="text-2xl font-extrabold text-gray-900">ScholarPath</h1>
          <p class="text-sm text-gray-500 mt-1">Sign in to your account</p>
        </div>

        <div class="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <div id="login-error" class="hidden bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2 text-sm mb-4"></div>
          <form id="loginForm" onsubmit="handleLogin(event)">
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1" for="loginEmail">Email address</label>
              <input type="email" id="loginEmail" value="${hint ? hint.email : ''}" required
                class="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="your@email.com" />
            </div>
            <div class="mb-5">
              <label class="block text-sm font-medium text-gray-700 mb-1" for="loginPass">Password</label>
              <input type="password" id="loginPass" value="${hint ? hint.pass : ''}" required
                class="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter password" />
            </div>
            <button type="submit" class="w-full btn-primary py-2.5 font-semibold">Sign In</button>
          </form>
          
          <div class="mt-4 pt-4 border-t border-gray-100">
            <div class="text-xs text-gray-500 mb-3 font-medium">Quick demo access:</div>
            <div class="grid grid-cols-2 gap-2">
              ${[
                { label: 'Student (Priya)', e: 'priya@demo.test', p: 'demo123' },
                { label: 'Student (Arjun)', e: 'arjun@demo.test', p: 'demo123' },
                { label: 'Faculty', e: 'faculty@demo.test', p: 'demo123' },
                { label: 'Admin', e: 'admin@demo.test', p: 'admin123' }
              ].map(d => `<button onclick="quickLogin('${d.e}','${d.p}')" class="text-xs border border-gray-200 rounded-lg px-2 py-1.5 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 transition-colors text-left truncate">${d.label}</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="text-center mt-4">
          <button onclick="AppState.navigate('landing')" class="text-sm text-indigo-600 hover:underline">← Back to home</button>
        </div>
      </div>
    </div>
  </div>`;
}

function renderRegister() {
  return `
  <div class="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex items-center justify-center px-4 py-8">
    <div class="w-full max-w-sm">
      <div class="text-center mb-6">
        <h1 class="text-2xl font-extrabold text-gray-900">ScholarPath</h1>
        <p class="text-sm text-gray-500 mt-1">Create a demo account</p>
      </div>
      <div class="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-xs text-blue-800">
          This is a demo prototype. No real accounts are created. Use the demo accounts on the sign-in page for testing.
        </div>
        <button onclick="AppState.navigate('login')" class="w-full btn-primary py-2.5">Go to Sign In →</button>
      </div>
    </div>
  </div>`;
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
    errEl.textContent = 'Invalid email or password. Try a demo account below.';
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
