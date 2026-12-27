// ============================================================
// SATHI — AI-Powered Scholarship & Navigation Assistant
// Connects to /api/chat (Google Gemini + live Supabase retrieval)
// Mounted in #sathi-root outside #app so chat persists across renders.
// ============================================================

window.SathiBot = {
  isOpen: false,
  isExpanded: false,
  isLoading: false,
  messages: [],
  _lastRole: null,
  _lastPage: null,
  _lastFailedQuery: null,
  _abortController: null,
  _storageKey: 'scholarpath_sathi_ai_v2',

  init() {
    this._ensureRoot();
    this._loadHistory();
    if (this.messages.length === 0) {
      this.messages.push(this._makeWelcomeMessage());
      this._saveHistory();
    }
    this.render();
  },

  _ensureRoot() {
    let root = document.getElementById('sathi-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'sathi-root';
      document.body.appendChild(root);
    }
    return root;
  },

  _role() {
    return (window.AppState && AppState.currentUser && AppState.currentUser.role) || 'public';
  },

  _firstName() {
    const u = window.AppState && AppState.currentUser;
    return u && u.name ? u.name.split(' ')[0] : 'there';
  },

  _hasConsent() {
    const u = window.AppState && AppState.currentUser;
    return Boolean(u && u.role === 'student' && u.aiChatConsent === true);
  },

  setConsent(checked) {
    const u = window.AppState && AppState.currentUser;
    if (!u || u.role !== 'student') return;
    const val = Boolean(checked);
    u.aiChatConsent = val;
    if (typeof getMutableCurrentUser === 'function') {
      const dataUser = getMutableCurrentUser();
      if (dataUser) dataUser.aiChatConsent = val;
    }
    if (typeof AppState.saveProfileOverride === 'function') {
      AppState.saveProfileOverride(u);
    }
    if (window.SupabaseService && typeof window.SupabaseService.saveProfile === 'function') {
      window.SupabaseService.saveProfile(u);
    }
    this.render();
    utils.toast(
      val
        ? 'Consent enabled: Sathi can use your State, Course, CGPA & Income for eligibility guidance.'
        : 'Consent turned off: Sathi will not read your saved student profile.',
      'info'
    );
  },

  _loadHistory() {
    try {
      const raw = sessionStorage.getItem(this._storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) this.messages = parsed.slice(-24);
      }
    } catch (e) {
      this.messages = [];
    }
  },

  _saveHistory() {
    try {
      sessionStorage.setItem(this._storageKey, JSON.stringify(this.messages.slice(-24)));
    } catch (e) {}
  },

  _makeWelcomeMessage() {
    const role = this._role();
    const first = this._firstName();
    if (role === 'student') {
      return {
        id: 'm_welcome_' + Date.now(),
        sender: 'sathi',
        text: `Hi ${first}! I'm **Sathi**, your ScholarPath AI assistant.\n\nAsk me in English, ಕನ್ನಡ, or हिन्दी about scholarships, eligibility, required documents, deadlines, or compare two schemes. Enable profile consent above for personalized eligibility checks.`,
        followUps: [
          'What scholarships are available for engineering students in Karnataka?',
          'Am I eligible for a government scholarship with a family income of ₹2 lakh?',
          'Which documents do I need for Karnataka SSP?'
        ],
        navActions: [
          { label: 'All Schemes', page: 'schemes' },
          { label: 'Eligibility Check', page: 'eligibility' },
          { label: 'College Apply', page: 'college-apply' }
        ]
      };
    }
    if (role === 'faculty') {
      return {
        id: 'm_welcome_' + Date.now(),
        sender: 'sathi',
        text: `Hello ${first}! I'm **Sathi**, ScholarPath's AI assistant.\n\nI can answer questions about listed government schemes, help verify scheme deadlines/documents, or take you to Faculty Criteria Setup, Ranked Applicants, and Audit Trails.`,
        followUps: [
          'Which documents do I need for Karnataka SSP?',
          'How do written selection and rejection reasons work?'
        ],
        navActions: [
          { label: 'Ranked Applicants', page: 'faculty-applicants' },
          { label: 'Criteria & Setup', page: 'faculty-scholarship-setup' },
          { label: 'Audit Trail', page: 'faculty-audit' }
        ]
      };
    }
    if (role === 'admin') {
      return {
        id: 'm_welcome_' + Date.now(),
        sender: 'sathi',
        text: `Hello ${first}! I'm **Sathi**, ScholarPath's AI assistant.\n\nAsk me about live scheme records stored in Supabase, or jump straight to Scheme Management, Outdated Reports, User Roles, or Audit Logs.`,
        followUps: [
          'Show scholarships in Karnataka',
          'Which schemes are closing soon?'
        ],
        navActions: [
          { label: 'Manage Schemes', page: 'admin-schemes' },
          { label: 'Outdated Reports', page: 'admin-reports' },
          { label: 'Audit Log', page: 'admin-audit' }
        ]
      };
    }
    return {
      id: 'm_welcome_' + Date.now(),
      sender: 'sathi',
      text: `Hi! I'm **Sathi**, your AI scholarship guide for ScholarPath.\n\nAsk me about scholarships across India, income limits, deadlines, or required documents (in English, ಕನ್ನಡ, or हिन्दी), or sign in for personalized eligibility guidance.`,
      followUps: [
        'What scholarships are available for engineering students in Karnataka?',
        'Am I eligible for a government scholarship with a family income of ₹2 lakh?',
        'Show me scholarships for undergraduate students'
      ],
      navActions: [
        { label: 'Go to Sign In', page: 'login' }
      ]
    };
  },

  syncContext() {
    const role = this._role();
    const page = (window.AppState && AppState.currentPage) || 'landing';
    if (role !== this._lastRole || page !== this._lastPage) {
      this._lastRole = role;
      this._lastPage = page;
      this.render();
    }
  },

  toggle(force) {
    this.isOpen = typeof force === 'boolean' ? force : !this.isOpen;
    this.render();
    if (this.isOpen) {
      setTimeout(() => {
        this._scrollToBottom();
        const inp = document.getElementById('sathiInput');
        if (inp) inp.focus();
      }, 40);
    }
  },

  toggleExpand() {
    this.isExpanded = !this.isExpanded;
    this.render();
    setTimeout(() => this._scrollToBottom(), 40);
  },

  close() {
    if (this.isOpen) {
      this.isOpen = false;
      this.render();
    }
  },

  clear() {
    if (this._abortController) {
      try { this._abortController.abort(); } catch (e) {}
    }
    this.isLoading = false;
    this._lastFailedQuery = null;
    this.messages = [this._makeWelcomeMessage()];
    this._saveHistory();
    this.render();
    this._scrollToBottom();
  },

  _scrollToBottom() {
    const box = document.getElementById('sathiMessages');
    if (box) box.scrollTop = box.scrollHeight;
  },

  _allowedPagesForRole(role) {
    if (role === 'student') {
      return new Set([
        'student-dashboard', 'schemes', 'scheme-detail', 'eligibility',
        'doc-checklist', 'saved-schemes', 'college-apply', 'my-applications',
        'notifications', 'student-profile', 'feedback'
      ]);
    }
    if (role === 'faculty') {
      return new Set([
        'faculty-dashboard', 'faculty-scholarship-setup', 'faculty-applicants',
        'faculty-applicant-review', 'notifications', 'faculty-profile', 'faculty-audit', 'feedback'
      ]);
    }
    if (role === 'admin') {
      return new Set([
        'admin-dashboard', 'admin-schemes', 'admin-users',
        'admin-reports', 'admin-audit', 'admin-profile', 'feedback'
      ]);
    }
    return new Set(['landing', 'login']);
  },

  go(page, params = {}) {
    if (page === 'theme-toggle') {
      ThemeManager.toggle();
      this.render();
      return;
    }

    const role = this._role();
    const allowed = this._allowedPagesForRole(role);
    if (!allowed.has(page)) {
      if (role === 'public') {
        AppState.navigate('login', params.role ? { role: params.role } : {});
        utils.toast('Please sign in as a Student to open interactive eligibility & document tools.', 'info');
      } else {
        utils.toast(`That screen is restricted to another role (current role: ${role}).`, 'error');
        return;
      }
    } else {
      AppState.navigate(page, params || {});
    }

    if (window.innerWidth < 640) {
      this.close();
    }
  },

  askQuick(text) {
    if (this.isLoading) return;
    const inp = document.getElementById('sathiInput');
    if (inp) inp.value = text;
    this.send(text);
  },

  retryLast() {
    if (this.isLoading || !this._lastFailedQuery) return;
    const q = this._lastFailedQuery;
    this._lastFailedQuery = null;
    this.send(q, true);
  },

  // Quick local check for explicit UI-navigation commands ("open ranked applicants", "switch to dark mode", etc.)
  _tryDirectNavCommand(query) {
    const lower = query.toLowerCase().trim();
    const role = this._role();

    if (/^(switch to |turn on |enable )?(dark|light) mode$/.test(lower)) {
      const curr = ThemeManager.get();
      return {
        text: `You are currently using **${curr === 'dark' ? 'Dark' : 'Warm Light'}** mode.`,
        navActions: [{ label: `Switch to ${curr === 'dark' ? 'Warm Light' : 'Dark'} Mode`, page: 'theme-toggle' }]
      };
    }

    const navPhrases = [
      { re: /^(open|go to|show|take me to)\s+(ranked\s+)?applicants$/i, roles: ['faculty'], page: 'faculty-applicants', label: 'Ranked Applicants', text: 'Opening **Ranked Applicants** for your college scholarships:' },
      { re: /^(open|go to|show|take me to)\s+(criteria|criteria setup|scholarship setup)$/i, roles: ['faculty'], page: 'faculty-scholarship-setup', label: 'Criteria & Setup', text: 'Opening **Criteria & Scholarship Setup**:' },
      { re: /^(open|go to|show|take me to)\s+(outdated\s+)?reports$/i, roles: ['admin'], page: 'admin-reports', label: 'Open Reports', text: 'Opening **Outdated Info Reports**:' },
      { re: /^(open|go to|show|take me to)\s+(manage\s+)?schemes$/i, roles: ['admin'], page: 'admin-schemes', label: 'Manage Schemes', text: 'Opening **Scheme Management**:' },
      { re: /^(open|go to|show|take me to)\s+audit\s*(log|trail)?$/i, roles: ['admin', 'faculty'], page: role === 'admin' ? 'admin-audit' : 'faculty-audit', label: 'Open Audit Trail', text: 'Opening the **Audit Trail**:' },
      { re: /^(open|go to|show|take me to|edit)\s+(my\s+)?profile$/i, roles: ['student', 'faculty', 'admin'], page: role === 'student' ? 'student-profile' : role === 'faculty' ? 'faculty-profile' : 'admin-profile', label: 'Open My Profile', text: 'Opening your **Profile** page where you can view or edit your details:' },
      { re: /^(open|go to|show|take me to)\s+(my\s+)?applications$/i, roles: ['student'], page: 'my-applications', label: 'My Applications', text: 'Opening **My Applications**:' },
      { re: /^(open|go to|show|take me to)\s+saved(\s+schemes)?$/i, roles: ['student'], page: 'saved-schemes', label: 'Saved & Reminders', text: 'Opening **Saved Schemes & Reminders**:' },
      { re: /^(open|go to|show|take me to)\s+(feedback|survey)$/i, roles: ['student', 'faculty', 'admin'], page: 'feedback', label: 'Open Feedback Page', text: 'Opening the **User Testing Feedback** page:' }
    ];

    for (const item of navPhrases) {
      if (item.re.test(lower) && item.roles.includes(role)) {
        return {
          text: item.text,
          navActions: [{ label: item.label, page: item.page }]
        };
      }
    }
    return null;
  },

  _buildSafeStudentPayload() {
    const u = window.AppState && AppState.currentUser;
    if (!u || u.role !== 'student' || u.aiChatConsent !== true) return null;
    // Strictly send ONLY non-sensitive eligibility attributes — never uploaded docs, aadhar, or passwords
    return {
      consentGiven: true,
      state: u.state || '',
      category: u.category || '',
      course: u.course || '',
      gender: u.gender || '',
      cgpa: u.cgpa,
      annualIncome: u.annualIncome
    };
  },

  _buildApiHistory() {
    return this.messages
      .filter(m => !m.id.startsWith('m_welcome_'))
      .slice(-8)
      .map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        text: String(m.text || '').slice(0, 400),
        schemeIds: Array.isArray(m.cards) ? m.cards.map(c => c.id) : []
      }));
  },

  async send(overrideText, isRetry = false) {
    if (this.isLoading) return;
    const inp = document.getElementById('sathiInput');
    const raw = typeof overrideText === 'string' ? overrideText : (inp ? inp.value : '');
    const query = raw.trim();
    if (!query) return;

    if (query.length > 1000) {
      utils.toast('Please shorten your question to under 1000 characters.', 'error');
      return;
    }

    if (inp) inp.value = '';
    if (!isRetry) {
      this.messages.push({ id: 'u_' + Date.now(), sender: 'user', text: query });
    }

    // Handle explicit local UI page commands cleanly without unnecessary AI round-trip
    const directNav = this._tryDirectNavCommand(query);
    if (directNav) {
      this.messages.push({ id: 's_' + (Date.now() + 1), sender: 'sathi', ...directNav });
      this._saveHistory();
      this.render();
      this._scrollToBottom();
      return;
    }

    const historyForApi = this._buildApiHistory();
    this.isLoading = true;
    this._saveHistory();
    this.render();
    this._scrollToBottom();

    const ctrl = new AbortController();
    this._abortController = ctrl;
    const timer = setTimeout(() => ctrl.abort(), 22000);

    try {
      const role = this._role();
      const page = (window.AppState && AppState.currentPage) || 'landing';
      const activeSchemeId = (page === 'scheme-detail' || page === 'college-apply' || page === 'eligibility' || page === 'doc-checklist')
        ? (AppState.pageParams && AppState.pageParams.id) || null
        : null;

      const headers = { 'Content-Type': 'application/json' };
      if (window.SupabaseService && typeof window.SupabaseService.getAccessToken === 'function') {
        const token = await window.SupabaseService.getAccessToken();
        if (token) headers.Authorization = `Bearer ${token}`;
      }

      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers,
        signal: ctrl.signal,
        body: JSON.stringify({
          message: query,
          history: historyForApi,
          role,
          activeSchemeId,
          studentProfile: this._buildSafeStudentPayload()
        })
      });

      const data = await resp.json().catch(() => null);

      if (!resp.ok || !data || data.ok === false) {
        this._lastFailedQuery = query;
        const errMsg = (data && data.message) || `Assistant request failed (HTTP ${resp.status}).`;
        this.messages.push({
          id: 's_err_' + Date.now(),
          sender: 'sathi',
          isError: true,
          errorCode: (data && data.errorCode) || 'REQUEST_FAILED',
          text: errMsg,
          cards: (data && Array.isArray(data.cards)) ? data.cards : [],
          dataSource: data && data.dataSource,
          dbNote: data && data.dbNote
        });
      } else {
        this._lastFailedQuery = null;
        this.messages.push({
          id: 's_' + Date.now(),
          sender: 'sathi',
          text: data.reply || 'Here is what I found:',
          cards: Array.isArray(data.cards) ? data.cards : [],
          followUps: Array.isArray(data.suggestedFollowUps) ? data.suggestedFollowUps : [],
          dataSource: data.dataSource,
          dbNote: data.dbNote
        });
      }
    } catch (err) {
      this._lastFailedQuery = query;
      const isTimeout = err && err.name === 'AbortError';
      this.messages.push({
        id: 's_err_' + Date.now(),
        sender: 'sathi',
        isError: true,
        text: isTimeout
          ? 'The request timed out after 22 seconds. Please try again.'
          : 'Could not reach the Sathi AI backend. If running locally, start the server with `node dev-server.js` or deploy to Vercel.',
        cards: []
      });
    } finally {
      clearTimeout(timer);
      this._abortController = null;
      this.isLoading = false;
      this._saveHistory();
      this.render();
      this._scrollToBottom();
    }
  },

  _quickSuggestions() {
    const role = this._role();
    const page = (window.AppState && AppState.currentPage) || 'landing';
    if (role === 'student') {
      const list = [
        { label: 'Engineering in Karnataka', query: 'What scholarships are available for engineering students in Karnataka?' },
        { label: 'Eligible with ₹2L income?', query: 'Am I eligible for a government scholarship with a family income of ₹2 lakh?' },
        { label: 'Docs for Karnataka SSP', query: 'Which documents do I need for Karnataka SSP?' },
        { label: 'UG Scholarships', query: 'Show me scholarships for undergraduate students.' }
      ];
      if ((page === 'scheme-detail' || page === 'college-apply') && AppState.pageParams && AppState.pageParams.id) {
        list.unshift({ label: 'Deadline for this scheme', query: 'What is the deadline for this scholarship and how do I apply?' });
      }
      return list.slice(0, 4);
    }
    if (role === 'faculty') {
      return [
        { label: 'Karnataka SSP documents', query: 'Which documents do I need for Karnataka SSP?' },
        { label: 'Ranked Applicants', query: 'Open ranked applicants' },
        { label: 'Criteria & Setup', query: 'Open criteria setup' }
      ];
    }
    if (role === 'admin') {
      return [
        { label: 'Engineering in Karnataka', query: 'What scholarships are available for engineering students in Karnataka?' },
        { label: 'Outdated Reports', query: 'Open outdated reports' },
        { label: 'Manage Schemes', query: 'Open manage schemes' }
      ];
    }
    return [
      { label: 'Engineering in Karnataka', query: 'What scholarships are available for engineering students in Karnataka?' },
      { label: 'Eligible with ₹2L income?', query: 'Am I eligible for a government scholarship with a family income of ₹2 lakh?' },
      { label: 'Docs for Karnataka SSP', query: 'Which documents do I need for Karnataka SSP?' },
      { label: 'UG Scholarships', query: 'Show me scholarships for undergraduate students.' }
    ];
  },

  _formatText(text) {
    const escaped = utils.escapeHtml(text || '');
    return escaped
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>');
  },

  _renderScholarshipCard(card) {
    const isCollege = card.sourceTable === 'college_scholarships';
    const hasOutdated = Array.isArray(card.outdatedWarnings) && card.outdatedWarnings.length > 0;
    const elig = card.eligibilityResult;
    const docCount = Array.isArray(card.documents) ? card.documents.length : 0;

    return `
      <div class="mt-2.5 p-3 rounded-xl sp-card border sp-border text-left shadow-sm">
        <div class="flex items-start justify-between gap-2 mb-1">
          <div class="font-bold text-xs sp-text-primary leading-snug">${utils.escapeHtml(card.name)}</div>
          ${card.deadline ? utils.deadlineBadge(card.deadline) : ''}
        </div>

        <div class="flex flex-wrap items-center gap-1.5 mb-2">
          <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-navy-50 text-navy-800 border border-navy-200 dark:bg-navy-800 dark:text-amber-300 dark:border-navy-600">${utils.escapeHtml(card.state)}</span>
          <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full sp-card-muted sp-text-secondary">${utils.escapeHtml(card.type)}</span>
          ${hasOutdated
            ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700">⚠ Verify status</span>`
            : `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-forest-50 text-forest-700 border border-forest-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">✓ Verified record</span>`
          }
        </div>

        <div class="text-[11px] sp-text-secondary space-y-0.5 mb-2">
          ${card.amount ? `<div><strong>Benefit:</strong> ${utils.escapeHtml(card.amount)}</div>` : ''}
          ${card.deadline ? `<div><strong>Deadline:</strong> ${utils.formatDate(card.deadline)}</div>` : ''}
          ${card.incomeLimit ? `<div><strong>Income ceiling:</strong> ₹${Number(card.incomeLimit).toLocaleString('en-IN')}/yr</div>` : ''}
          <div><strong>Source:</strong> ${utils.escapeHtml(card.source || 'Official Portal')}${card.lastChecked ? ` · Checked ${utils.formatDate(card.lastChecked)}` : ''}</div>
        </div>

        ${hasOutdated ? `
          <div class="mb-2 p-2 rounded-lg bg-saffron-50 dark:bg-amber-950/40 border border-saffron-200 dark:border-amber-800 text-[10px] text-saffron-700 dark:text-amber-300">
            <strong>Notice:</strong> ${utils.escapeHtml(card.outdatedWarnings.join('; '))}
          </div>
        ` : ''}

        ${elig ? `
          <div class="mb-2 p-2 rounded-lg sp-card-muted border sp-border">
            <div class="flex items-center justify-between gap-2 mb-1">
              ${utils.eligibilityBadge(elig.overallState)}
              <span class="text-[10px] sp-text-muted">Guidance only</span>
            </div>
            <ul class="space-y-0.5 text-[10px] sp-text-secondary">
              ${(elig.checks || []).slice(0, 4).map(c => `
                <li>${c.result === 'match' ? '✓' : c.result === 'nomatch' ? '✕' : '!'} <strong>${utils.escapeHtml(c.criterion)}:</strong> ${utils.escapeHtml(c.note)}</li>
              `).join('')}
            </ul>
          </div>
        ` : ''}

        ${docCount > 0 ? `
          <div class="text-[10px] sp-text-muted mb-2">
            <strong>Documents (${docCount}):</strong> ${card.documents.slice(0, 4).map(d => utils.escapeHtml(d.name)).join(', ')}${docCount > 4 ? ` +${docCount - 4} more` : ''}
          </div>
        ` : ''}

        <!-- Interactive Card Actions -->
        <div class="flex flex-wrap gap-1.5 pt-2 border-t sp-divider">
          <button type="button" data-page="${isCollege ? 'college-apply' : 'scheme-detail'}" data-id="${utils.escapeHtml(card.id)}"
            onclick="SathiBot.go(this.dataset.page, { id: this.dataset.id })"
            class="px-2 py-1 rounded-lg text-[10px] font-semibold bg-navy-800 text-white dark:bg-amber-500 dark:text-navy-950 hover:opacity-90 cursor-pointer">
            View scholarship
          </button>
          ${!isCollege ? `
            <button type="button" data-id="${utils.escapeHtml(card.id)}"
              onclick="SathiBot.go('eligibility', { id: this.dataset.id })"
              class="px-2 py-1 rounded-lg text-[10px] font-semibold bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700 hover:opacity-90 cursor-pointer">
              Check eligibility
            </button>
            <button type="button" data-id="${utils.escapeHtml(card.id)}"
              onclick="SathiBot.go('doc-checklist', { id: this.dataset.id })"
              class="px-2 py-1 rounded-lg text-[10px] font-semibold sp-card border sp-border sp-text-secondary hover:border-saffron-500 cursor-pointer">
              View documents
            </button>
          ` : ''}
          ${card.officialLink ? `
            <a href="${utils.escapeHtml(card.officialLink)}" target="_blank" rel="noopener noreferrer"
              class="px-2 py-1 rounded-lg text-[10px] font-semibold bg-forest-600 text-white dark:bg-emerald-500 dark:text-navy-950 hover:opacity-90 inline-flex items-center gap-0.5">
              Open official application ↗
            </a>
          ` : ''}
        </div>
      </div>
    `;
  },

  render() {
    const root = this._ensureRoot();
    const role = this._role();
    const suggestions = this._quickSuggestions();
    const roleLabel = role === 'public' ? 'Guest' : role.charAt(0).toUpperCase() + role.slice(1);
    const hasConsent = this._hasConsent();

    const panelSizeClass = this.isExpanded
      ? 'sm:w-[540px] max-h-[82vh]'
      : 'sm:w-[410px] max-h-[75vh]';

    root.innerHTML = `
      <!-- Floating Ask Sathi Trigger -->
      <button
        id="sathiToggleBtn"
        type="button"
        onclick="SathiBot.toggle()"
        aria-expanded="${this.isOpen}"
        aria-controls="sathiPanel"
        aria-label="${this.isOpen ? 'Close Sathi scholarship assistant' : 'Open Sathi AI scholarship assistant'}"
        class="fixed bottom-20 md:bottom-5 right-4 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-forest-600 hover:bg-forest-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-navy-950 font-bold text-xs sm:text-sm shadow-xl border border-forest-700 dark:border-emerald-400 transition-transform active:scale-95 cursor-pointer"
      >
        <img src="assets/sathi-logo.png" alt="Sathi logo" class="w-6 h-6 rounded-full object-contain bg-white/90 p-0.5 flex-shrink-0" />
        <span>${this.isOpen ? 'Close Sathi' : 'Ask Sathi'}</span>
      </button>

      ${this.isOpen ? `
      <div
        id="sathiPanel"
        role="dialog"
        aria-modal="false"
        aria-label="Sathi AI Scholarship Assistant"
        class="fixed bottom-36 md:bottom-20 right-3 sm:right-4 left-3 sm:left-auto ${panelSizeClass} sp-card shadow-2xl z-40 flex flex-col overflow-hidden border sp-border"
      >
        <!-- Header -->
        <div class="px-4 py-3 bg-navy-900 dark:bg-navy-950 text-white flex items-center justify-between gap-2 border-b border-navy-800 flex-shrink-0">
          <div class="flex items-center gap-2.5 min-w-0">
            <img src="assets/sathi-logo.png" alt="Sathi avatar" class="w-8 h-8 rounded-full object-contain bg-white/95 p-0.5 flex-shrink-0 shadow-sm" />
            <div class="min-w-0">
              <div class="font-extrabold text-sm leading-tight flex items-center gap-1.5 flex-wrap">
                <span>Sathi</span>
                <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">ScholarPath AI</span>
                <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/10 text-amber-300">${roleLabel}</span>
              </div>
              <div class="text-[11px] text-slate-300 truncate">Live scholarship guidance & navigation</div>
            </div>
          </div>
          <div class="flex items-center gap-1 flex-shrink-0">
            <button type="button" onclick="SathiBot.toggleExpand()" title="${this.isExpanded ? 'Compact size' : 'Expand window'}"
              class="hidden sm:inline-block text-[11px] font-semibold px-2 py-1 rounded-md text-slate-200 hover:bg-white/10 cursor-pointer">
              ${this.isExpanded ? 'Compact' : 'Expand'}
            </button>
            <button type="button" onclick="SathiBot.clear()" title="Start new conversation"
              class="text-[11px] font-semibold px-2 py-1 rounded-md text-slate-200 hover:bg-white/10 cursor-pointer">+ New</button>
            <button type="button" onclick="SathiBot.close()" aria-label="Close Sathi"
              class="p-1 rounded-md text-slate-200 hover:bg-white/10 cursor-pointer">${icons.x}</button>
          </div>
        </div>

        <!-- Student Profile Consent Strip -->
        ${role === 'student' ? `
          <label class="px-3.5 py-2 border-b sp-divider bg-forest-50/70 dark:bg-emerald-950/30 flex items-start gap-2 cursor-pointer text-[11px] sp-text-secondary flex-shrink-0">
            <input id="sathiConsentCheckbox" type="checkbox" ${hasConsent ? 'checked' : ''} onchange="SathiBot.setConsent(this.checked)"
              class="mt-0.5 accent-emerald-600 w-3.5 h-3.5 flex-shrink-0" />
            <span>
              <strong class="sp-text-primary">Profile consent:</strong> Let Sathi check eligibility using my State, Course, CGPA & Income.
              <span class="sp-text-muted">(Uploaded docs & IDs stay private.)</span>
            </span>
          </label>
        ` : ''}

        <!-- Messages -->
        <div id="sathiMessages" aria-live="polite" class="flex-1 overflow-y-auto p-3.5 space-y-3 sp-body" style="min-height: 230px;">
          ${this.messages.map(m => {
            const isUser = m.sender === 'user';
            return `
              <div class="flex ${isUser ? 'justify-end' : 'justify-start'}">
                <div class="${isUser
                  ? 'max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2.5 bg-navy-800 dark:bg-amber-500 text-white dark:text-navy-950 text-xs sm:text-[13px] font-medium'
                  : 'max-w-[96%] rounded-2xl rounded-bl-sm px-3.5 py-2.5 sp-card text-xs sm:text-[13px] sp-text-primary leading-relaxed'
                }">
                  <div class="${m.isError ? 'text-red-700 dark:text-red-300 font-medium' : ''}">${this._formatText(m.text)}</div>

                  ${m.isError && this._lastFailedQuery ? `
                    <div class="mt-2">
                      <button type="button" onclick="SathiBot.retryLast()" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-navy-800 text-white dark:bg-amber-500 dark:text-navy-950 cursor-pointer">
                        ↻ Retry request
                      </button>
                    </div>
                  ` : ''}

                  ${m.dbNote ? `
                    <div class="mt-1.5 text-[10px] sp-text-muted italic">${utils.escapeHtml(m.dbNote)}</div>
                  ` : ''}

                  ${Array.isArray(m.cards) && m.cards.length > 0 ? m.cards.map(c => this._renderScholarshipCard(c)).join('') : ''}

                  ${Array.isArray(m.navActions) && m.navActions.length > 0 ? `
                    <div class="mt-2.5 flex flex-wrap gap-1.5">
                      ${m.navActions.map(act => {
                        const pArg = utils.escapeHtml(JSON.stringify(act.params || {}));
                        return `<button type="button" data-page="${utils.escapeHtml(act.page)}" data-params="${pArg}" onclick="SathiBot.go(this.dataset.page, JSON.parse(this.dataset.params || '{}'))"
                          class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-navy-50 text-navy-800 border border-navy-200 dark:bg-navy-800 dark:text-amber-300 dark:border-navy-600 hover:opacity-90 cursor-pointer">${utils.escapeHtml(act.label)} →</button>`;
                      }).join('')}
                    </div>
                  ` : ''}

                  ${Array.isArray(m.followUps) && m.followUps.length > 0 ? `
                    <div class="mt-2.5 flex flex-wrap gap-1.5">
                      ${m.followUps.map(fu => `
                        <button type="button" data-q="${utils.escapeHtml(fu)}" onclick="SathiBot.askQuick(this.dataset.q)"
                          class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-forest-50 text-forest-700 border border-forest-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700 hover:opacity-90 text-left cursor-pointer">
                          ${utils.escapeHtml(fu)}
                        </button>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>
              </div>`;
          }).join('')}

          ${this.isLoading ? `
            <div id="sathiTyping" class="flex justify-start">
              <div class="rounded-2xl rounded-bl-sm px-3.5 py-2.5 sp-card text-xs sp-text-secondary flex items-center gap-2">
                <span class="sathi-dots" aria-hidden="true"><span></span><span></span><span></span></span>
                <span>Sathi is checking scholarships…</span>
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Quick Suggested Prompts -->
        <div class="px-3 py-2 border-t sp-divider bg-white/70 dark:bg-navy-900/60 flex gap-1.5 overflow-x-auto no-scrollbar flex-shrink-0">
          ${suggestions.map(s => `
            <button type="button" data-q="${utils.escapeHtml(s.query)}" onclick="SathiBot.askQuick(this.dataset.q)" ${this.isLoading ? 'disabled' : ''}
              class="flex-shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full border sp-border sp-card sp-text-secondary hover:border-emerald-500 disabled:opacity-50 cursor-pointer">
              ${utils.escapeHtml(s.label)}
            </button>
          `).join('')}
        </div>

        <!-- Input Form -->
        <form onsubmit="event.preventDefault(); SathiBot.send();" class="p-2.5 border-t sp-divider sp-card flex items-center gap-2 rounded-none flex-shrink-0">
          <input
            id="sathiInput"
            type="text"
            maxlength="1000"
            placeholder="Ask Sathi about schemes, eligibility, docs…"
            autocomplete="off"
            aria-label="Ask Sathi a scholarship question"
            ${this.isLoading ? 'disabled' : ''}
            class="form-input text-xs py-2 flex-1"
          />
          <button type="submit" ${this.isLoading ? 'disabled' : ''}
            class="btn-forest text-xs px-3.5 py-2 flex-shrink-0 disabled:opacity-50">
            ${this.isLoading ? 'Sending…' : 'Send'}
          </button>
        </form>
      </div>
      ` : ''}
    `;
  }
};
