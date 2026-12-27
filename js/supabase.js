// ============================================================
// Supabase Integration & Google Authentication
// ============================================================

window.SUPABASE_CONFIG = {
  url: "https://irsarlqrivvgjnyszuqw.supabase.co",
  publishableKey: "sb_publishable_yBH5GdD4kSQFmXOZeSEGUA_QLkvT1Pp"
};

window.SupabaseService = {
  client: null,
  isConnected: false,
  connectionStatusText: "Connecting...",

  init() {
    try {
      if (typeof window.supabase !== 'undefined' && window.supabase.createClient) {
        this.client = window.supabase.createClient(
          window.SUPABASE_CONFIG.url,
          window.SUPABASE_CONFIG.publishableKey,
          {
            auth: {
              persistSession: true,
              autoRefreshToken: true,
              detectSessionInUrl: true
            }
          }
        );
        this.isConnected = true;
        this.connectionStatusText = "Connected to Supabase";
        console.log("✅ Supabase client initialized:", window.SUPABASE_CONFIG.url);

        // Check for active session or OAuth redirect callback
        this.handleAuthState();

        // Check and sync database tables if available
        this.syncDatabase();
      } else {
        this.isConnected = false;
        this.connectionStatusText = "Supabase SDK offline (Local demo mode)";
        console.warn("⚠️ Supabase SDK not loaded yet. Running in local fallback mode.");
      }
    } catch (err) {
      this.isConnected = false;
      this.connectionStatusText = "Supabase connection error: " + err.message;
      console.error("Supabase initialization error:", err);
    }
  },

  mapSupabaseUser(supaUser) {
    const emailLower = (supaUser.email || '').toLowerCase();
    const pendingRole = localStorage.getItem('scholarpath_oauth_pending_role') || sessionStorage.getItem('oauth_desired_role');
    if (pendingRole) {
      localStorage.removeItem('scholarpath_oauth_pending_role');
      sessionStorage.removeItem('oauth_desired_role');
      if (emailLower) {
        try { localStorage.setItem('scholarpath_google_role_' + emailLower, pendingRole); } catch (e) {}
      }
    }

    const storedEmailRole = emailLower ? localStorage.getItem('scholarpath_google_role_' + emailLower) : null;
    const validRoles = ['student', 'faculty', 'admin'];
    const existing = APP_DATA.users.find(u => u.email.toLowerCase() === emailLower);

    // Priority: explicit pending OAuth choice > Supabase user_metadata role > stored Google role for this email > existing demo user > 'student'
    let role = 'student';
    if (validRoles.includes(pendingRole)) {
      role = pendingRole;
    } else if (validRoles.includes(supaUser.user_metadata?.role)) {
      role = supaUser.user_metadata.role;
    } else if (validRoles.includes(storedEmailRole)) {
      role = storedEmailRole;
    } else if (existing && validRoles.includes(existing.role)) {
      role = existing.role;
    }

    const fullName = supaUser.user_metadata?.full_name || supaUser.user_metadata?.name || supaUser.email.split('@')[0];

    if (existing && existing.role === role) {
      return existing;
    }

    return {
      id: (supaUser.id || "supa_" + Date.now()) + "_" + role,
      role,
      name: fullName,
      email: supaUser.email,
      avatar: fullName.split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase() || fullName.substring(0, 2).toUpperCase(),
      course: role === 'student' ? "Undergraduate Program" : undefined,
      year: role === 'student' ? 1 : undefined,
      college: "Demo Engineering College",
      department: role === 'faculty' ? "Student Welfare" : role === 'admin' ? "Platform Administration" : undefined,
      designation: role === 'faculty' ? "Scholarship Coordinator" : role === 'admin' ? "Platform Administrator" : undefined,
      annualIncome: 180000,
      category: "General",
      state: "Maharashtra",
      attendance: 85,
      cgpa: 8.0,
      achievements: ["Google Authenticated User"],
      disabilities: false,
      gender: "Not specified",
      documents: { incomeCert: false, casteCert: false, marksheet: true, photo: true, bankPassbook: true, domicile: false },
      savedSchemes: [],
      reminderSchemes: [],
      notifications: [
        { id: "g1", type: "system", title: `Welcome (${role})!`, message: `You signed in via Google & Supabase as ${role}.`, date: new Date().toISOString().split('T')[0], read: false }
      ],
      applications: []
    };
  },

  navigateByRole(role) {
    const target = role === 'faculty' ? 'faculty-dashboard' : role === 'admin' ? 'admin-dashboard' : 'student-dashboard';
    AppState.navigate(target);
  },

  checkOAuthUrlError() {
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const err = searchParams.get('error_description') || searchParams.get('error') || hashParams.get('error_description') || hashParams.get('error');
    if (err) {
      console.error("OAuth callback error:", err);
      utils.toast("Google sign-in error: " + decodeURIComponent(err.replace(/\+/g, ' ')), "error");
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  },

  async handleAuthState() {
    if (!this.client) return;

    this.checkOAuthUrlError();

    try {
      // Listen for auth state changes (register before getSession so no events are missed)
      this.client.auth.onAuthStateChange((event, session) => {
        console.log("Supabase Auth event:", event);
        if (this._signingOut) return;

        if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session?.user) {
          if (!AppState.currentUser || AppState.currentUser.email.toLowerCase() !== session.user.email.toLowerCase()) {
            const mapped = this.mapSupabaseUser(session.user);
            AppState.login(mapped);
            this.navigateByRole(mapped.role);
          }
          if (window.location.search.includes('code=') || window.location.hash.includes('access_token=')) {
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        } else if (event === 'SIGNED_OUT') {
          if (AppState.currentUser) {
            AppState.logout();
          }
        }
      });

      const { data, error } = await this.client.auth.getSession();
      if (error) {
        console.warn("Supabase auth session check:", error.message);
        return;
      }

      if (data && data.session && data.session.user && !this._signingOut) {
        const mappedUser = this.mapSupabaseUser(data.session.user);
        console.log("Supabase active session found for:", mappedUser.email);
        if (!AppState.currentUser || AppState.currentUser.email.toLowerCase() !== mappedUser.email.toLowerCase()) {
          AppState.login(mappedUser);
          this.navigateByRole(mappedUser.role);
        }
        if (window.location.search.includes('code=') || window.location.hash.includes('access_token=')) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      }

    } catch (e) {
      console.error("Auth state inspection failed:", e);
    }
  },

  // ------------------------------------------------------------
  // Google Sign-In with Supabase
  // ------------------------------------------------------------
  async signInWithGoogle(desiredRole = 'student') {
    const validRoles = ['student', 'faculty', 'admin'];
    const safeRole = validRoles.includes(desiredRole) ? desiredRole : 'student';

    if (window.location.protocol === 'file:') {
      utils.toast("Please open http://localhost:8080 (not file://) to use Google Sign-In.", "error");
      return;
    }

    if (!this.client) {
      this.showGoogleFallbackModal(safeRole, "Supabase client not initialized.");
      return;
    }

    try {
      utils.toast(`Connecting to Google as ${safeRole} via Supabase...`, "info");
      sessionStorage.setItem('oauth_desired_role', safeRole);
      try { localStorage.setItem('scholarpath_oauth_pending_role', safeRole); } catch (e) {}

      const redirectUrl = window.location.origin + window.location.pathname;
      const { data, error } = await this.client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent'
          }
        }
      });

      if (error) {
        console.warn("Supabase Google OAuth response:", error.message);
        utils.toast("Supabase OAuth error: " + error.message, "error");
        this.showGoogleFallbackModal(safeRole, error.message);
      } else if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error("Google sign in exception:", err);
      utils.toast("Google sign-in failed: " + err.message, "error");
      this.showGoogleFallbackModal(safeRole, err.message);
    }
  },

  // Modal when Google OAuth provider in Supabase requires credentials setup
  showGoogleFallbackModal(role = 'student', reason = '') {
    const existingModal = document.getElementById('googleAuthModal');
    if (existingModal) existingModal.remove();

    const isProviderDisabled = reason.toLowerCase().includes('not enabled') || reason.toLowerCase().includes('disabled') || reason.toLowerCase().includes('unsupported');

    const modal = document.createElement('div');
    modal.id = 'googleAuthModal';
    modal.className = 'fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in';
    modal.innerHTML = `
      <div class="sp-card max-w-md w-full p-6 shadow-2xl">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-10 h-10 rounded-full sp-card-muted flex items-center justify-center flex-shrink-0">
            <svg class="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"/>
              <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"/>
              <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15s.7 5.3 1.9 7.7l3.7-2.9z"/>
              <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"/>
            </svg>
          </div>
          <div>
            <h3 class="font-extrabold sp-text-primary text-lg">Google Sign-In</h3>
            <p class="text-xs sp-text-muted">Supabase Authentication Gateway</p>
          </div>
        </div>

        <div class="sp-card-muted p-3 mb-4 text-xs sp-text-secondary leading-relaxed">
          <div class="font-semibold flex items-center gap-1 mb-1 sp-text-primary">
            <span>⚡ Connected to Supabase</span>
          </div>
          <p class="text-[11px] sp-text-muted">
            Project: <code class="font-mono sp-text-primary">irsarlqrivvgjnyszuqw.supabase.co</code>
          </p>
          ${isProviderDisabled ? `
            <div class="mt-2 pt-2 border-t sp-divider text-saffron-700 dark:text-amber-300">
              <strong>Notice:</strong> Google OAuth provider is not yet activated in Supabase dashboard.
            </div>
          ` : `
            <p class="mt-1">${reason || "Select a Google demo profile or enter your Google account:"}</p>
          `}
        </div>

        <div class="space-y-2 mb-4">
          <div class="text-xs font-semibold sp-text-secondary mb-1">Select Google Profile for Instant Sign-in:</div>

          <button onclick="SupabaseService.simulateGoogleLogin('student')" class="w-full flex items-center justify-between p-3 border sp-border hover:border-saffron-500 rounded-xl text-left transition-colors">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-full bg-forest-600 text-white font-bold flex items-center justify-center text-xs">PS</div>
              <div>
                <div class="text-xs font-bold sp-text-primary">Priya Sharma (Student)</div>
                <div class="text-[11px] sp-text-muted">priya.sharma@gmail.com</div>
              </div>
            </div>
            <span class="text-xs font-semibold text-forest-600 dark:text-emerald-400">Continue →</span>
          </button>

          <button onclick="SupabaseService.simulateGoogleLogin('faculty')" class="w-full flex items-center justify-between p-3 border sp-border hover:border-saffron-500 rounded-xl text-left transition-colors">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-full bg-saffron-500 text-white font-bold flex items-center justify-center text-xs">RV</div>
              <div>
                <div class="text-xs font-bold sp-text-primary">Dr. Rekha Verma (Faculty)</div>
                <div class="text-[11px] sp-text-muted">dr.rekha.verma@college.edu</div>
              </div>
            </div>
            <span class="text-xs font-semibold text-saffron-600 dark:text-amber-400">Continue →</span>
          </button>

          <button onclick="SupabaseService.simulateGoogleLogin('admin')" class="w-full flex items-center justify-between p-3 border sp-border hover:border-saffron-500 rounded-xl text-left transition-colors">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-full bg-navy-800 dark:bg-amber-500 text-white dark:text-navy-950 font-bold flex items-center justify-center text-xs">AD</div>
              <div>
                <div class="text-xs font-bold sp-text-primary">Admin User (Admin)</div>
                <div class="text-[11px] sp-text-muted">admin@scholarpath.edu</div>
              </div>
            </div>
            <span class="text-xs font-semibold text-navy-800 dark:text-amber-400">Continue →</span>
          </button>

          <button onclick="SupabaseService.promptCustomGoogleLogin('${role}')" class="w-full flex items-center justify-between p-3 border border-dashed sp-border hover:border-saffron-500 rounded-xl text-left transition-colors">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-full sp-card-muted sp-text-primary font-bold flex items-center justify-center text-xs">+</div>
              <div>
                <div class="text-xs font-bold sp-text-primary">Use Another Google Account</div>
                <div class="text-[11px] sp-text-muted">Enter your name, email & role (${role})</div>
              </div>
            </div>
            <span class="text-xs font-semibold sp-text-secondary">Custom →</span>
          </button>
        </div>

        <div class="flex justify-end">
          <button onclick="document.getElementById('googleAuthModal').remove()" class="text-xs sp-text-muted hover:sp-text-primary px-3 py-1.5">Close</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  },

  simulateGoogleLogin(role = 'student') {
    const modal = document.getElementById('googleAuthModal');
    if (modal) modal.remove();

    if (role === 'admin') {
      const user = APP_DATA.getUserByCredentials('admin@demo.test', 'admin123');
      AppState.login({
        ...user,
        name: "Admin User (Google Verified)",
        email: "admin@scholarpath.edu"
      });
      utils.toast("Signed in via Google account (Admin)", "success");
      AppState.navigate('admin-dashboard');
    } else if (role === 'faculty') {
      const user = APP_DATA.getUserByCredentials('faculty@demo.test', 'demo123');
      AppState.login({
        ...user,
        name: "Dr. Rekha Verma (Google Verified)",
        email: "dr.rekha.verma@college.edu"
      });
      utils.toast("Signed in via Google account (Faculty)", "success");
      AppState.navigate('faculty-dashboard');
    } else {
      const user = APP_DATA.getUserByCredentials('priya@demo.test', 'demo123');
      AppState.login({
        ...user,
        name: "Priya Sharma (Google Verified)",
        email: "priya.sharma@gmail.com"
      });
      utils.toast("Signed in via Google account (Student)", "success");
      AppState.navigate('student-dashboard');
    }
  },

  promptCustomGoogleLogin(defaultRole = 'student') {
    const modal = document.getElementById('googleAuthModal');
    if (modal) modal.remove();

    const name = prompt("Enter your Name for Google profile:", "Alex Taylor");
    if (!name) return;
    const email = prompt("Enter your Google email address:", (name.toLowerCase().replace(/\s+/g, '.') + "@gmail.com"));
    if (!email) return;

    const roleInput = prompt("Enter role to sign in as (student, faculty, or admin):", defaultRole);
    const roleClean = (roleInput || defaultRole).trim().toLowerCase();
    const role = ['student', 'faculty', 'admin'].includes(roleClean) ? roleClean : 'student';

    const customUser = {
      id: "google_" + Date.now(),
      role: role,
      name: name + " (Google Verified)",
      email: email,
      avatar: name.split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase(),
      course: role === 'student' ? "Undergraduate Program" : undefined,
      year: role === 'student' ? 2 : undefined,
      college: "Demo Engineering College",
      department: role === 'faculty' ? "Student Welfare" : role === 'admin' ? "Platform Administration" : undefined,
      designation: role === 'faculty' ? "Scholarship Coordinator" : role === 'admin' ? "Platform Administrator" : undefined,
      annualIncome: 150000,
      category: "OBC",
      state: "Maharashtra",
      attendance: 88,
      cgpa: 8.5,
      achievements: ["Google Account Authenticated"],
      disabilities: false,
      gender: "Not specified",
      documents: { incomeCert: true, marksheet: true, photo: true, bankPassbook: true },
      savedSchemes: ["s1", "s2"],
      reminderSchemes: ["s1"],
      notifications: [
        { id: "gn" + Date.now(), type: "system", title: `Signed in with Google (${role})`, message: `Welcome ${name}! Connected via Supabase auth as ${role}.`, date: new Date().toISOString().split('T')[0], read: false }
      ],
      applications: []
    };

    AppState.login(customUser);
    utils.toast(`Signed in as ${name} (${role}) via Google!`, "success");
    this.navigateByRole(role);
  },

  clearStoredAuthTokens() {
    try {
      Object.keys(localStorage).forEach(k => {
        if ((k.startsWith('sb-') && k.includes('auth-token')) || k === 'scholarpath_oauth_pending_role' || k.startsWith('scholarpath_google_role_')) {
          localStorage.removeItem(k);
        }
      });
    } catch (e) {
      console.warn("Unable to clear localStorage tokens:", e);
    }
  },

  async signOut() {
    this._signingOut = true;
    sessionStorage.removeItem('oauth_desired_role');
    sessionStorage.removeItem('currentUser');
    try {
      if (this.client) {
        await Promise.race([
          this.client.auth.signOut({ scope: 'local' }),
          new Promise(resolve => setTimeout(resolve, 1500))
        ]);
      }
    } catch (e) {
      console.warn("Supabase sign out:", e);
    } finally {
      this.clearStoredAuthTokens();
      AppState.logout();
      this._signingOut = false;
      utils.toast("Signed out", "info");
    }
  },

  // ------------------------------------------------------------
  // Database Synchronization & Persistence
  // ------------------------------------------------------------
  async syncDatabase() {
    if (!this.client) return;

    try {
      // 1. Try to fetch schemes from Supabase
      const { data: schemes, error: schemesError } = await this.client
        .from('schemes')
        .select('*');

      if (!schemesError && schemes && schemes.length > 0) {
        console.log(`✅ Loaded ${schemes.length} schemes directly from Supabase!`);
        // Merge or replace
        APP_DATA.schemes = schemes.map(s => ({
          id: s.id,
          name: s.name,
          shortSummary: s.short_summary || s.shortSummary,
          type: s.type,
          category: Array.isArray(s.category) ? s.category : [s.category],
          educationLevel: Array.isArray(s.education_level) ? s.education_level : [s.education_level],
          state: s.state,
          deadline: s.deadline,
          amount: s.amount,
          incomeLimit: s.income_limit || s.incomeLimit || null,
          eligibility: Array.isArray(s.eligibility) ? s.eligibility : [],
          documents: Array.isArray(s.documents) ? s.documents : [],
          officialLink: s.official_link || s.officialLink,
          source: s.source,
          sourceUrl: s.source_url || s.official_link || s.officialLink,
          isVerified: s.is_verified !== false,
          lastChecked: s.last_checked || s.lastChecked,
          updatedAt: s.updated_at || s.last_checked || null,
          tags: Array.isArray(s.tags) ? s.tags : []
        }));
      }

      // 2. Try to fetch feedback count
      const { count, error: countErr } = await this.client
        .from('feedback')
        .select('*', { count: 'exact', head: true });

      if (!countErr) {
        console.log("Supabase feedback entries:", count);
      }
    } catch (e) {
      console.log("Supabase live tables note: running with enriched in-memory catalog (schema ready).");
    }
  },

  // Insert feedback into Supabase
  async submitFeedback(feedbackItem) {
    if (this.client) {
      try {
        const { error } = await this.client.from('feedback').insert([{
          submitted_by: feedbackItem.submittedBy,
          task: feedbackItem.task,
          completion: feedbackItem.completion,
          clarity: feedbackItem.clarity,
          fairness: feedbackItem.fairness,
          confidence: Number(feedbackItem.confidence) || 5,
          nav_issues: feedbackItem.navIssues,
          other: feedbackItem.other
        }]);
        if (!error) {
          console.log("Feedback synced to Supabase feedback table.");
        }
      } catch (err) {
        console.warn("Supabase feedback insert:", err.message);
      }
    }
  },

  // Insert outdated report into Supabase
  async submitOutdatedReport(report) {
    if (this.client) {
      try {
        await this.client.from('outdated_reports').insert([{
          id: report.id,
          scheme_id: report.schemeId,
          reported_by: report.reportedBy,
          message: report.message,
          status: 'pending'
        }]);
      } catch (e) {
        console.warn("Supabase report insert:", e);
      }
    }
  },

  // Upsert profile into Supabase profiles table (non-blocking)
  async saveProfile(user) {
    if (!this.client || !user) return;
    try {
      await this.client.from('profiles').upsert([{
        id: String(user.id),
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        course: user.course || null,
        year: user.year || null,
        college: user.college || null,
        annual_income: user.annualIncome || null,
        category: user.category || null,
        state: user.state || null,
        attendance: user.attendance || null,
        cgpa: user.cgpa || null,
        gender: user.gender || null,
        department: user.department || null,
        designation: user.designation || null,
        ai_chat_consent: !!user.aiChatConsent
      }], { onConflict: 'email' });
    } catch (e) {
      console.warn("Supabase profile upsert note:", e);
    }
  },

  async getAccessToken() {
    if (!this.client) return null;
    try {
      const { data } = await this.client.auth.getSession();
      return data?.session?.access_token || null;
    } catch (e) {
      return null;
    }
  },

  async saveScheme(scheme) {
    if (!this.client || !scheme) return { ok: false, error: 'Supabase client unavailable' };
    try {
      const today = new Date().toISOString().split('T')[0];
      const payload = {
        id: scheme.id,
        name: scheme.name,
        short_summary: scheme.shortSummary,
        type: scheme.type || 'Government',
        category: Array.isArray(scheme.category) ? scheme.category : ['All'],
        education_level: Array.isArray(scheme.educationLevel) ? scheme.educationLevel : ['Undergraduate'],
        state: scheme.state || 'All India',
        deadline: scheme.deadline || null,
        amount: scheme.amount || '',
        income_limit: scheme.incomeLimit ? Number(scheme.incomeLimit) : null,
        eligibility: Array.isArray(scheme.eligibility) ? scheme.eligibility : [],
        documents: Array.isArray(scheme.documents) ? scheme.documents : [],
        official_link: scheme.officialLink,
        source: scheme.source,
        source_url: scheme.sourceUrl || scheme.officialLink,
        is_verified: scheme.isVerified !== false,
        last_checked: scheme.lastChecked || today,
        updated_at: new Date().toISOString(),
        tags: Array.isArray(scheme.tags) ? scheme.tags : []
      };
      const { error } = await this.client.from('schemes').upsert([payload], { onConflict: 'id' });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async deleteScheme(schemeId) {
    if (!this.client || !schemeId) return { ok: false, error: 'Supabase client unavailable' };
    try {
      const { error } = await this.client.from('schemes').delete().eq('id', schemeId);
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }
};
