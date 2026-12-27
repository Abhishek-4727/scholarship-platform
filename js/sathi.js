// ============================================================
// SATHI — Built-in Role-Aware Navigation & Scholarship Assistant
// Mounted in #sathi-root outside #app so chat persists across renders.
// ============================================================

window.SathiBot = {
  isOpen: false,
  messages: [],
  _lastRole: null,
  _lastPage: null,
  _storageKey: 'scholarpath_sathi_messages_v1',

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

  _loadHistory() {
    try {
      const raw = sessionStorage.getItem(this._storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) this.messages = parsed.slice(-30);
      }
    } catch (e) {
      this.messages = [];
    }
  },

  _saveHistory() {
    try {
      sessionStorage.setItem(this._storageKey, JSON.stringify(this.messages.slice(-30)));
    } catch (e) {}
  },

  _makeWelcomeMessage() {
    const role = this._role();
    const first = this._firstName();
    if (role === 'student') {
      return {
        id: 'm_welcome_' + Date.now(),
        sender: 'sathi',
        text: `Hi ${first}! I'm **Sathi**, your ScholarPath assistant.\n\nAsk me about central or state scholarships (e.g. "scholarships in Karnataka", "AICTE Pragati documents"), how to apply for college scholarships, or tell me which page you want to open.`,
        actions: [
          { label: 'Explore Schemes', page: 'schemes' },
          { label: 'Check Eligibility', page: 'eligibility' },
          { label: 'College Apply', page: 'college-apply' }
        ]
      };
    }
    if (role === 'faculty') {
      return {
        id: 'm_welcome_' + Date.now(),
        sender: 'sathi',
        text: `Hello ${first}! I'm **Sathi**.\n\nI can take you to scholarship criteria setup, ranked applicants, audit logs, or explain how written selection & rejection reasons work.`,
        actions: [
          { label: 'Ranked Applicants', page: 'faculty-applicants' },
          { label: 'Criteria & Setup', page: 'faculty-scholarship-setup' },
          { label: 'My Profile', page: 'faculty-profile' }
        ]
      };
    }
    if (role === 'admin') {
      return {
        id: 'm_welcome_' + Date.now(),
        sender: 'sathi',
        text: `Hello ${first}! I'm **Sathi**.\n\nNeed to jump to scheme management, outdated info reports, role assignments, or the platform audit trail? Just ask.`,
        actions: [
          { label: 'Manage Schemes', page: 'admin-schemes' },
          { label: 'Outdated Reports', page: 'admin-reports' },
          { label: 'Audit Log', page: 'admin-audit' }
        ]
      };
    }
    return {
      id: 'm_welcome_' + Date.now(),
      sender: 'sathi',
      text: `Hi! I'm **Sathi**, your ScholarPath guide.\n\nAsk me about scholarships across India, how ScholarPath works, or jump straight to Student, Faculty, or Admin sign-in.`,
      actions: [
        { label: 'Go to Sign In', page: 'login' },
        { label: 'Learn How It Works', query: 'How does ScholarPath work?' }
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

  close() {
    if (this.isOpen) {
      this.isOpen = false;
      this.render();
    }
  },

  clear() {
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
    if (page === 'scheme-search') {
      const role = this._role();
      if (role !== 'student') {
        AppState.navigate('login', { role: 'student' });
        utils.toast('Sign in as Student to search the full scheme directory.', 'info');
      } else {
        AppState.dashboardQuery = params.q || '';
        AppState.dashboardChip = params.chip || 'all';
        AppState.navigate('student-dashboard');
      }
      if (window.innerWidth < 640) this.close();
      return;
    }

    const role = this._role();
    const allowed = this._allowedPagesForRole(role);
    if (!allowed.has(page)) {
      if (role === 'public') {
        AppState.navigate('login', params.role ? { role: params.role } : {});
        utils.toast('Please sign in first to open that screen.', 'info');
      } else {
        utils.toast(`That screen is only available for a different role (current: ${role}).`, 'error');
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
    const inp = document.getElementById('sathiInput');
    if (inp) inp.value = text;
    this.send(text);
  },

  send(overrideText) {
    const inp = document.getElementById('sathiInput');
    const raw = typeof overrideText === 'string' ? overrideText : (inp ? inp.value : '');
    const query = raw.trim();
    if (!query) return;

    if (inp) inp.value = '';
    this.messages.push({ id: 'u_' + Date.now(), sender: 'user', text: query });

    const reply = this.answer(query);
    this.messages.push({ id: 's_' + (Date.now() + 1), sender: 'sathi', ...reply });
    this._saveHistory();
    this.render();
    this._scrollToBottom();
  },

  _quickSuggestions() {
    const role = this._role();
    const page = (window.AppState && AppState.currentPage) || 'landing';
    if (role === 'student') {
      const list = [
        { label: 'How to apply for college scholarship?', query: 'How do I apply for a college scholarship?' },
        { label: 'Scholarships in my state', query: `Scholarships in ${(AppState.currentUser && AppState.currentUser.state) || 'Karnataka'}` },
        { label: 'What documents are needed?', query: 'What documents do I need?' },
        { label: 'Edit my profile', query: 'How do I edit my profile?' }
      ];
      if (page === 'scheme-detail' && AppState.pageParams && AppState.pageParams.id) {
        list.unshift({ label: 'Docs for this scheme', query: 'What documents are needed for this scheme?' });
      }
      return list.slice(0, 4);
    }
    if (role === 'faculty') {
      return [
        { label: 'Where do I give a rejection reason?', query: 'How do I reject an application with a reason?' },
        { label: 'Open Ranked Applicants', query: 'Open ranked applicants' },
        { label: 'Edit faculty profile', query: 'How do I edit my profile?' },
        { label: 'Criteria & weights', query: 'Open criteria setup' }
      ];
    }
    if (role === 'admin') {
      return [
        { label: 'Review outdated reports', query: 'Open outdated reports' },
        { label: 'Manage schemes', query: 'Open manage schemes' },
        { label: 'View audit log', query: 'Open audit log' },
        { label: 'How does ScholarPath work?', query: 'How does ScholarPath work?' }
      ];
    }
    return [
      { label: 'How does ScholarPath work?', query: 'How does ScholarPath work?' },
      { label: 'Karnataka scholarships', query: 'Scholarships in Karnataka' },
      { label: 'How to sign in with Google?', query: 'How do I sign in with Google?' },
      { label: 'Apply for college scholarship', query: 'How do I apply for a college scholarship?' }
    ];
  },

  _findMentionedState(q) {
    const aliases = {
      'up': 'Uttar Pradesh',
      'mp': 'Madhya Pradesh',
      'ap': 'Andhra Pradesh',
      'tn': 'Tamil Nadu',
      'wb': 'West Bengal',
      'mh': 'Maharashtra',
      'ka': 'Karnataka',
      'kl': 'Kerala',
      'rj': 'Rajasthan',
      'gj': 'Gujarat',
      'hp': 'Himachal Pradesh',
      'jk': 'Jammu & Kashmir',
      'j&k': 'Jammu & Kashmir',
      'uk': 'Uttarakhand',
      'dl': 'Delhi'
    };
    const tokens = q.toLowerCase().replace(/[^a-z0-9&\s]/g, ' ').split(/\s+/).filter(Boolean);
    for (const st of (APP_DATA.allStates || [])) {
      if (q.toLowerCase().includes(st.toLowerCase())) return st;
    }
    for (const t of tokens) {
      if (aliases[t]) return aliases[t];
    }
    return null;
  },

  _findMatchingSchemes(q) {
    const lower = q.toLowerCase();
    const mentionedState = this._findMentionedState(q);
    const stop = new Set([
      'the', 'is', 'are', 'in', 'for', 'of', 'to', 'a', 'an', 'and', 'or', 'on', 'at', 'me', 'my', 'i',
      'scholarship', 'scholarships', 'scheme', 'schemes', 'tell', 'show', 'find', 'what', 'which', 'about',
      'how', 'can', 'do', 'does', 'need', 'needed', 'documents', 'document', 'eligible', 'eligibility',
      'apply', 'this', 'portal', 'all', 'please', 'give', 'list', 'best', 'any', 'from'
    ]);
    const words = lower.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length >= 2 && !stop.has(w));

    const scored = (APP_DATA.schemes || []).map(s => {
      let score = 0;
      const hay = [
        s.name, s.shortSummary, s.state, s.type, s.source,
        ...(s.category || []), ...(s.educationLevel || []), ...(s.tags || [])
      ].join(' ').toLowerCase();

      if (mentionedState) {
        if (s.state.toLowerCase() === mentionedState.toLowerCase()) score += 12;
        else if (s.state === 'All India') score += 3;
      }

      if (lower.includes('pragati') && s.name.toLowerCase().includes('pragati')) score += 15;
      if (lower.includes('saksham') && s.name.toLowerCase().includes('saksham')) score += 15;
      if (lower.includes('inspire') && s.name.toLowerCase().includes('inspire')) score += 15;
      if (lower.includes('mahadbt') && hay.includes('mahadbt')) score += 14;
      if ((lower.includes('svmcm') || lower.includes('vivekananda')) && hay.includes('vivekananda')) score += 14;
      if (lower.includes('epass') && hay.includes('epass')) score += 14;
      if (lower.includes('ssp') && hay.includes('ssp')) score += 12;
      if (lower.includes('nsp') && hay.includes('nsp')) score += 10;
      if ((lower.includes('girl') || lower.includes('women') || lower.includes('female')) && hay.includes('girl')) score += 9;
      if ((lower.includes('sc') || lower.includes('scheduled caste')) && (s.category || []).includes('SC')) score += 7;
      if ((lower.includes('st') || lower.includes('scheduled tribe')) && (s.category || []).includes('ST')) score += 7;
      if (lower.includes('obc') && (s.category || []).includes('OBC')) score += 7;
      if ((lower.includes('ews') || lower.includes('general')) && ((s.category || []).includes('EWS') || (s.category || []).includes('General'))) score += 6;
      if ((lower.includes('closing') || lower.includes('soon') || lower.includes('deadline')) && APP_DATA.daysUntil(s.deadline) >= 0 && APP_DATA.daysUntil(s.deadline) <= 30) score += 8;

      for (const w of words) {
        if (s.name.toLowerCase().includes(w)) score += 6;
        else if (hay.includes(w)) score += 3;
      }
      return { scheme: s, score };
    }).filter(x => x.score >= (mentionedState ? 4 : 6));

    scored.sort((a, b) => b.score - a.score || APP_DATA.daysUntil(a.scheme.deadline) - APP_DATA.daysUntil(b.scheme.deadline));
    return { mentionedState, matches: scored.slice(0, 3).map(x => x.scheme), totalMatches: scored.length };
  },

  answer(query) {
    const q = query.trim();
    const lower = q.toLowerCase();
    const role = this._role();
    const page = (window.AppState && AppState.currentPage) || 'landing';

    // 1. Theme switch
    if (/(dark mode|light mode|theme|night mode|switch.*mode|toggle.*mode)/.test(lower)) {
      const current = ThemeManager.get();
      return {
        text: `You are currently using **${current === 'dark' ? 'Dark' : 'Warm Light'}** mode.\n\nUse the button below or the Sun/Moon toggle in the top header anytime.`,
        actions: [
          { label: `Switch to ${current === 'dark' ? 'Warm Light' : 'Dark'} Mode`, page: 'theme-toggle' }
        ]
      };
    }

    // 2. Context-aware question while viewing a specific scheme
    if ((page === 'scheme-detail' || page === 'college-apply') && /(this scheme|this scholarship|current scheme|docs for this|documents for this)/.test(lower)) {
      const id = AppState.pageParams && AppState.pageParams.id;
      if (page === 'scheme-detail' && id) {
        const s = APP_DATA.getSchemeById(id);
        if (s) {
          const docs = (s.documents || []).map(d => `• ${d.name} (${d.required ? 'Required' : 'Optional'})`).join('\n');
          return {
            text: `**${s.name}** (${s.state})\nAmount: ${s.amount} · Deadline: ${utils.formatDate(s.deadline)}\n\nDocuments needed:\n${docs || 'See scheme details page.'}`,
            actions: [
              { label: 'Check Eligibility', page: 'eligibility', params: { schemeId: s.id } },
              { label: 'Open Doc Checklist', page: 'doc-checklist' },
              { label: 'Official Portal ↗', href: s.officialLink }
            ]
          };
        }
      }
      if (page === 'college-apply') {
        const cs = APP_DATA.collegeScholarships.find(c => c.id === id) || APP_DATA.collegeScholarships[0];
        if (cs) {
          return {
            text: `**${cs.name}** (${cs.college})\nAmount: ${cs.amount} · Seats: ${cs.seats} · Deadline: ${utils.formatDate(cs.deadline)}\n\nGive consent at the bottom of the form and click **Submit College Scholarship Application**. Faculty review your GPA, income, attendance, and achievements using published weights.`,
            actions: [
              { label: 'My Applications', page: 'my-applications' },
              { label: 'Update My Profile', page: 'student-profile' }
            ]
          };
        }
      }
    }

    // 3. Rejection / selection reason explanation
    if (/(reject|rejection|decline|declined|written reason|override|why.*not selected)/.test(lower)) {
      if (role === 'faculty') {
        return {
          text: `To reject or select an applicant fairly:\n1. Open **Ranked Applicants** (or **Review Materials**).\n2. Click **Decline** (available for both newly applied and shortlisted applicants) or **Select Student**.\n3. Enter a written reason (at least 20 characters).\n\nThat reason is saved to the applicant card, recorded in the scholarship's **Audit Trail**, and sent to the student's **Notifications** & **My Applications** screen.`,
          actions: [
            { label: 'Open Ranked Applicants', page: 'faculty-applicants' },
            { label: 'View Audit Trail', page: 'faculty-audit' }
          ]
        };
      }
      return {
        text: `If faculty select or decline a **College Scholarship** application, they must enter a **written reason** (minimum 20 characters).\n\nYou can read the exact decision reason on **My Applications** and in **Updates / Notifications**, and every change is logged in the college audit trail.`,
        actions: role === 'student'
          ? [{ label: 'My Applications', page: 'my-applications' }, { label: 'View Updates', page: 'notifications' }]
          : [{ label: 'Sign In to Check', page: 'login' }]
      };
    }

    // 4. College scholarship apply help
    if (/(college scholarship|campus grant|apply.*college|college apply)/.test(lower)) {
      if (role === 'student') {
        const list = APP_DATA.collegeScholarships.filter(c => c.status === 'published');
        const lines = list.map(c => `• **${c.name}** — ${c.amount} (${c.seats} seats, due ${utils.formatDate(c.deadline)})`).join('\n');
        return {
          text: `Unlike government schemes (which submit on external portals), **College Scholarships** can be applied for right here:\n\n${lines}\n\nMake sure your CGPA, income, attendance & documents are up to date in your Profile, give consent, and submit.`,
          actions: [
            { label: 'Apply for College Scholarship', page: 'college-apply' },
            { label: 'Check/Edit My Profile', page: 'student-profile' },
            { label: 'My Applications', page: 'my-applications' }
          ]
        };
      }
      if (role === 'faculty') {
        return {
          text: `You can create a new college scholarship and publish weighted criteria (CGPA, Income, Attendance, Achievements) before reviewing applicants.`,
          actions: [
            { label: 'Create / Edit Criteria', page: 'faculty-scholarship-setup' },
            { label: 'Review Applicants', page: 'faculty-applicants' }
          ]
        };
      }
      return {
        text: `Students can apply directly to college-managed scholarships inside ScholarPath from their Student Dashboard or **My Applications** once signed in.`,
        actions: [{ label: 'Student Sign In', page: 'login', params: { role: 'student' } }]
      };
    }

    // 5. Google login / sign-in / auth help
    if (/(google|sign in|signin|login|log in|account|sign out|logout)/.test(lower)) {
      if (role === 'public') {
        return {
          text: `All three roles (**Student**, **Faculty**, and **Admin**) can sign in using **Google OAuth** (via Supabase Auth) or one-click **Demo Sign-In**.\n\nPick your role tab on the Sign-In screen first, then click **Continue with Google** or **Demo**.`,
          actions: [
            { label: 'Open Sign In', page: 'login' }
          ]
        };
      }
      return {
        text: `You are currently signed in as **${role}** (${(AppState.currentUser && AppState.currentUser.name) || ''}).\n\nYou can edit your profile anytime or use **Sign out** in the top-right header to switch roles.`,
        actions: [
          { label: 'My Profile', page: role === 'student' ? 'student-profile' : role === 'faculty' ? 'faculty-profile' : 'admin-profile' }
        ]
      };
    }

    // 6. Platform explainer ("how does this website work", "official", "privacy", "consent")
    if (/(how.*work|about.*site|about.*webpage|what is scholarpath|official|demo|privacy|consent|trust|submit)/.test(lower)) {
      const roleButtons = role === 'student'
        ? [{ label: 'Discover Dashboard', page: 'student-dashboard' }, { label: 'Check Eligibility', page: 'eligibility' }, { label: 'Share Feedback', page: 'feedback' }]
        : role === 'faculty'
        ? [{ label: 'Faculty Dashboard', page: 'faculty-dashboard' }, { label: 'Criteria Setup', page: 'faculty-scholarship-setup' }]
        : role === 'admin'
        ? [{ label: 'Admin Overview', page: 'admin-dashboard' }, { label: 'Manage Schemes', page: 'admin-schemes' }]
        : [{ label: 'Sign In to Explore', page: 'login' }];
      return {
        text: `**How ScholarPath works:**\n• **4-step Student Flow:** Discover schemes → Check likely eligibility (guidance only) → Prepare document checklist → Open the **official government portal** to apply.\n• **College Scholarships:** Faculty publish transparent weights first; students apply inside the app only with explicit consent; every selection or rejection requires a written reason.\n• **Demo Notice:** Sample schemes and student data are for prototype demonstration — final eligibility decisions belong to the official scheme authority.`,
        actions: roleButtons
      };
    }

    // 7. Profile & Edit Profile navigation
    if (/(profile|edit.*detail|cgpa|income|edit.*name|update.*info)/.test(lower)) {
      if (role === 'public') {
        return {
          text: `Sign in first to view and edit your profile (Students can update CGPA, income, state, category, and attendance; Faculty can update department & designation).`,
          actions: [{ label: 'Sign In', page: 'login' }]
        };
      }
      const pPage = role === 'student' ? 'student-profile' : role === 'faculty' ? 'faculty-profile' : 'admin-profile';
      return {
        text: `You can view and edit your **${role}** profile details directly on your Profile page (changes save locally for this session/account).`,
        actions: [{ label: 'Open My Profile', page: pPage }]
      };
    }

    // 8. Role-specific webpage navigation intents
    const navMatch = this._matchNavigationIntent(lower, role);
    if (navMatch) return navMatch;

    // 9. Document queries (general or scheme-specific)
    if (/(document|documents|doc|certificate|marksheet|aadhaar|bonafide|upload|checklist)/.test(lower)) {
      const { matches } = this._findMatchingSchemes(q);
      if (matches.length > 0) {
        const s = matches[0];
        const docs = (s.documents || []).map(d => `• ${d.name} (${d.required ? 'Required' : 'Optional'})`).join('\n');
        return {
          text: `Documents commonly needed for **${s.name}**:\n${docs}\n\nNote: Always confirm final document requirements on the official portal.`,
          actions: role === 'student'
            ? [{ label: 'Open Doc Checklist', page: 'doc-checklist' }, { label: 'View Scheme Details', page: 'scheme-detail', params: { id: s.id } }, { label: 'Official Portal ↗', href: s.officialLink }]
            : [{ label: 'Official Portal ↗', href: s.officialLink }, { label: 'Student Sign In', page: 'login', params: { role: 'student' } }]
        };
      }
      return {
        text: `Most Indian scholarships ask for:\n• **Aadhaar / ID Proof**\n• **Previous Academic Marksheet**\n• **Family Income Certificate** (for need/means schemes)\n• **Bonafide / Admission Proof**\n• **Bank Passbook (Aadhaar-seeded)**\n• **Caste / Disability Certificate** (if applicable)\n\nUse the Document Checklist to track readiness and simulated uploads.`,
        actions: role === 'student'
          ? [{ label: 'Open Document Checklist', page: 'doc-checklist' }, { label: 'Browse All Schemes', page: 'schemes' }]
          : [{ label: 'Student Sign In', page: 'login', params: { role: 'student' } }]
      };
    }

    // 10. Scholarship knowledge search (states, categories, keywords, deadlines)
    const { mentionedState, matches, totalMatches } = this._findMatchingSchemes(q);
    if (matches.length > 0) {
      const lines = matches.map(s => {
        const dLabel = APP_DATA.daysUntil(s.deadline) >= 0 ? `${utils.formatDate(s.deadline)} (${APP_DATA.daysUntil(s.deadline)}d left)` : utils.formatDate(s.deadline);
        return `• **${s.name}** (${s.state})\n  ${s.amount} · Deadline: ${dLabel}\n  Key eligibility: ${(s.eligibility && s.eligibility[0]) || s.shortSummary}`;
      }).join('\n\n');

      const actions = [];
      if (role === 'student') {
        matches.slice(0, 2).forEach(s => {
          actions.push({ label: `Details: ${s.name.slice(0, 22)}${s.name.length > 22 ? '…' : ''}`, page: 'scheme-detail', params: { id: s.id } });
        });
        actions.push({ label: mentionedState ? `Search "${mentionedState}" in App` : 'Open All Schemes', page: mentionedState ? 'scheme-search' : 'schemes', params: mentionedState ? { q: mentionedState } : {} });
      } else {
        matches.slice(0, 2).forEach(s => {
          actions.push({ label: `Portal: ${s.source.slice(0, 20)} ↗`, href: s.officialLink });
        });
        if (role === 'public') actions.push({ label: 'Sign In as Student', page: 'login', params: { role: 'student' } });
      }

      const intro = mentionedState
        ? `Found **${totalMatches}** matching scheme${totalMatches === 1 ? '' : 's'} for **${mentionedState}** (plus Central All-India options):`
        : `Top matching scholarship${matches.length > 1 ? 's' : ''} in ScholarPath:`;

      return {
        text: `${intro}\n\n${lines}\n\n*Guidance only — verify final eligibility on the official portal.*`,
        actions
      };
    }

    // 11. Greeting
    if (/^(hi|hello|hey|namaste|sathi|help|menu|start|stuck)\b/.test(lower)) {
      return this._makeWelcomeMessage();
    }

    // 12. Fallback
    return {
      text: `I didn't find an exact match for "${q}", but I can help you with:\n• **Scholarship search:** try a state (e.g. *"Maharashtra scholarships"*), category (*"OBC"*, *"Girls"*), or name (*"AICTE Pragati"*, *"INSPIRE"*)\n• **Navigation:** say *"open eligibility"*, *"saved schemes"*, *"document checklist"*, *"edit profile"*, or *"my applications"*\n• **Rules & Help:** ask *"how to apply for college scholarship"* or *"why is a rejection reason required?"*`,
      actions: this._fallbackActions(role)
    };
  },

  _matchNavigationIntent(lower, role) {
    const wantsNav = /(go to|open|take me|show|navigate|where is|find|visit|launch)/.test(lower) || lower.split(/\s+/).length <= 4;
    if (!wantsNav) return null;

    if (/(eligibility|eligible|match check|questionnaire)/.test(lower)) {
      if (role === 'student') {
        return {
          text: `Opening the **Eligibility Checker** helps compare your CGPA, income, state, and category against schemes (guidance only).`,
          actions: [{ label: 'Open Eligibility Checker', page: 'eligibility' }]
        };
      }
    }
    if (/(saved|bookmark|reminder)/.test(lower)) {
      if (role === 'student') {
        return {
          text: `View your bookmarked scholarships and toggle opt-in deadline reminders on **Saved & Reminders**.`,
          actions: [{ label: 'Open Saved & Reminders', page: 'saved-schemes' }]
        };
      }
    }
    if (/(my application|application status|track application)/.test(lower)) {
      if (role === 'student') {
        return {
          text: `Track your College Scholarship statuses (including faculty reasons) and Government preparation progress on **My Applications**.`,
          actions: [{ label: 'Open My Applications', page: 'my-applications' }]
        };
      }
    }
    if (/(directory|all scheme|browse scheme|search scheme)/.test(lower)) {
      if (role === 'student') {
        return {
          text: `Browse all ${(APP_DATA.schemes || []).length} Central & State scholarships with filters in the **Full Directory**.`,
          actions: [{ label: 'Open Scheme Directory', page: 'schemes' }]
        };
      }
      if (role === 'admin') {
        return {
          text: `Manage scheme listings, official links, and last-checked dates in **Manage Schemes**.`,
          actions: [{ label: 'Open Manage Schemes', page: 'admin-schemes' }]
        };
      }
    }
    if (/(notification|alert|notice|update)/.test(lower)) {
      if (role === 'student' || role === 'faculty') {
        return {
          text: `Check your application alerts and verified scholarship notices in **Updates / Alerts**.`,
          actions: [{ label: 'Open Notifications', page: 'notifications' }]
        };
      }
    }
    if (/(feedback|survey|google form|test notes|rate)/.test(lower)) {
      if (role !== 'public') {
        return {
          text: `You can share prototype testing feedback or open the external Google Form survey on the **Feedback** page.`,
          actions: [{ label: 'Open Feedback Page', page: 'feedback' }]
        };
      }
    }
    if (/(criteria|weight|setup scholarship|create scholarship)/.test(lower) && role === 'faculty') {
      return {
        text: `Configure scholarship weights (CGPA, Income, Attendance, Achievements) or create a new college scholarship here:`,
        actions: [{ label: 'Open Criteria & Setup', page: 'faculty-scholarship-setup' }]
      };
    }
    if (/(applicant|ranked|shortlist|review student)/.test(lower) && role === 'faculty') {
      return {
        text: `Review ranked applicants, inspect consented documents, and shortlist, select, or decline with a written reason:`,
        actions: [{ label: 'Open Ranked Applicants', page: 'faculty-applicants' }]
      };
    }
    if (/(outdated|report|broken link)/.test(lower)) {
      if (role === 'admin') {
        return {
          text: `Review and resolve user-reported outdated scholarship details in **Outdated Reports**.`,
          actions: [{ label: 'Open Reports', page: 'admin-reports' }]
        };
      }
      if (role === 'student') {
        return {
          text: `To flag outdated info on a scheme, open that scheme's Details page and click **Report outdated info**.`,
          actions: [{ label: 'Browse Schemes', page: 'schemes' }]
        };
      }
    }
    if (/(manage user|users|roles|faculty access)/.test(lower) && role === 'admin') {
      return {
        text: `Manage user accounts and role permissions on the **Users** screen.`,
        actions: [{ label: 'Open Users & Roles', page: 'admin-users' }]
      };
    }
    if (/(audit|log|trail)/.test(lower)) {
      if (role === 'faculty') {
        return {
          text: `Inspect faculty selection, decline, and weight-change records in the **Audit Trail**.`,
          actions: [{ label: 'Open Faculty Audit Trail', page: 'faculty-audit' }]
        };
      }
      if (role === 'admin') {
        return {
          text: `View platform-wide governance actions in the **Admin Audit Log**.`,
          actions: [{ label: 'Open Audit Log', page: 'admin-audit' }]
        };
      }
    }
    if (/(dashboard|home|overview|discover)/.test(lower)) {
      const target = role === 'student' ? 'student-dashboard' : role === 'faculty' ? 'faculty-dashboard' : role === 'admin' ? 'admin-dashboard' : 'landing';
      return {
        text: `Here is a shortcut back to your main **${role === 'public' ? 'Landing' : role}** dashboard:`,
        actions: [{ label: 'Go to Dashboard', page: target }]
      };
    }
    return null;
  },

  _fallbackActions(role) {
    if (role === 'student') {
      return [
        { label: 'Discover Dashboard', page: 'student-dashboard' },
        { label: 'All Schemes', page: 'schemes' },
        { label: 'Check Eligibility', page: 'eligibility' },
        { label: 'College Apply', page: 'college-apply' }
      ];
    }
    if (role === 'faculty') {
      return [
        { label: 'Faculty Dashboard', page: 'faculty-dashboard' },
        { label: 'Ranked Applicants', page: 'faculty-applicants' },
        { label: 'Criteria & Setup', page: 'faculty-scholarship-setup' }
      ];
    }
    if (role === 'admin') {
      return [
        { label: 'Admin Overview', page: 'admin-dashboard' },
        { label: 'Manage Schemes', page: 'admin-schemes' },
        { label: 'Outdated Reports', page: 'admin-reports' }
      ];
    }
    return [
      { label: 'Go to Sign In', page: 'login' },
      { label: 'Landing Page', page: 'landing' }
    ];
  },

  _formatText(text) {
    const escaped = utils.escapeHtml(text || '');
    // Bold **...** and italic *...* then newlines
    return escaped
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>');
  },

  render() {
    const root = this._ensureRoot();
    const role = this._role();
    const suggestions = this._quickSuggestions();
    const roleLabel = role === 'public' ? 'Guest' : role.charAt(0).toUpperCase() + role.slice(1);

    root.innerHTML = `
      <!-- Floating Ask Sathi Trigger -->
      <button
        id="sathiToggleBtn"
        type="button"
        onclick="SathiBot.toggle()"
        aria-expanded="${this.isOpen}"
        aria-controls="sathiPanel"
        aria-label="Open Sathi scholarship and navigation assistant"
        class="fixed bottom-20 md:bottom-5 right-4 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-navy-800 hover:bg-navy-900 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-navy-950 font-bold text-xs sm:text-sm shadow-xl border border-navy-700 dark:border-amber-400 transition-transform active:scale-95 cursor-pointer"
      >
        <span class="w-6 h-6 rounded-full bg-amber-400 dark:bg-navy-900 text-navy-950 dark:text-amber-300 flex items-center justify-center font-extrabold text-[11px]">S</span>
        <span>${this.isOpen ? 'Close Sathi' : 'Ask Sathi'}</span>
      </button>

      ${this.isOpen ? `
      <div
        id="sathiPanel"
        role="dialog"
        aria-label="Sathi Assistant"
        class="fixed bottom-36 md:bottom-20 right-3 sm:right-4 left-3 sm:left-auto sm:w-[390px] max-h-[72vh] sp-card shadow-2xl z-40 flex flex-col overflow-hidden border sp-border"
      >
        <!-- Header -->
        <div class="px-4 py-3 bg-navy-800 dark:bg-navy-950 text-white flex items-center justify-between gap-2 border-b border-navy-700 flex-shrink-0">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 rounded-full bg-amber-400 text-navy-950 flex items-center justify-center font-extrabold text-sm flex-shrink-0">S</div>
            <div class="min-w-0">
              <div class="font-extrabold text-sm leading-tight flex items-center gap-1.5">
                <span>Sathi</span>
                <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/15 text-amber-300">${roleLabel} Guide</span>
              </div>
              <div class="text-[11px] text-slate-300 truncate">Navigation, scholarships & platform help</div>
            </div>
          </div>
          <div class="flex items-center gap-1">
            <button type="button" onclick="SathiBot.clear()" title="Reset chat"
              class="text-[11px] font-semibold px-2 py-1 rounded-md text-slate-200 hover:bg-white/10 cursor-pointer">Clear</button>
            <button type="button" onclick="SathiBot.close()" aria-label="Close Sathi"
              class="p-1 rounded-md text-slate-200 hover:bg-white/10 cursor-pointer">${icons.x}</button>
          </div>
        </div>

        <!-- Messages -->
        <div id="sathiMessages" class="flex-1 overflow-y-auto p-3.5 space-y-3 sp-body" style="min-height: 220px;">
          ${this.messages.map(m => {
            const isUser = m.sender === 'user';
            return `
              <div class="flex ${isUser ? 'justify-end' : 'justify-start'}">
                <div class="${isUser
                  ? 'max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2.5 bg-navy-800 dark:bg-amber-500 text-white dark:text-navy-950 text-xs sm:text-[13px] font-medium'
                  : 'max-w-[92%] rounded-2xl rounded-bl-sm px-3.5 py-2.5 sp-card text-xs sm:text-[13px] sp-text-primary leading-relaxed'
                }">
                  <div>${this._formatText(m.text)}</div>
                  ${Array.isArray(m.actions) && m.actions.length > 0 ? `
                    <div class="mt-2.5 flex flex-wrap gap-1.5">
                      ${m.actions.map(act => {
                        if (act.href) {
                          return `<a href="${utils.escapeHtml(act.href)}" target="_blank" rel="noopener noreferrer"
                            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-forest-50 text-forest-700 border border-forest-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700 hover:opacity-90">${utils.escapeHtml(act.label)}</a>`;
                        }
                        if (act.query) {
                          return `<button type="button" data-q="${utils.escapeHtml(act.query)}" onclick="SathiBot.askQuick(this.dataset.q)"
                            class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-saffron-50 text-saffron-700 border border-saffron-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700 hover:opacity-90 cursor-pointer">${utils.escapeHtml(act.label)}</button>`;
                        }
                        const pArg = utils.escapeHtml(JSON.stringify(act.params || {}));
                        return `<button type="button" data-page="${utils.escapeHtml(act.page)}" data-params="${pArg}" onclick="SathiBot.go(this.dataset.page, JSON.parse(this.dataset.params || '{}'))"
                          class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-navy-50 text-navy-800 border border-navy-200 dark:bg-navy-800 dark:text-amber-300 dark:border-navy-600 hover:opacity-90 cursor-pointer">${utils.escapeHtml(act.label)} →</button>`;
                      }).join('')}
                    </div>
                  ` : ''}
                </div>
              </div>`;
          }).join('')}
        </div>

        <!-- Quick Prompts -->
        <div class="px-3 py-2 border-t sp-divider bg-white/60 dark:bg-navy-900/60 flex gap-1.5 overflow-x-auto no-scrollbar flex-shrink-0">
          ${suggestions.map(s => {
            return `<button type="button" data-q="${utils.escapeHtml(s.query)}" onclick="SathiBot.askQuick(this.dataset.q)"
              class="flex-shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full border sp-border sp-card sp-text-secondary hover:border-saffron-500 cursor-pointer">${utils.escapeHtml(s.label)}</button>`;
          }).join('')}
        </div>

        <!-- Input Form -->
        <form onsubmit="event.preventDefault(); SathiBot.send();" class="p-2.5 border-t sp-divider sp-card flex items-center gap-2 rounded-none flex-shrink-0">
          <input
            id="sathiInput"
            type="text"
            placeholder="Ask Sathi about schemes, steps, or pages…"
            autocomplete="off"
            aria-label="Ask Sathi a question"
            class="form-input text-xs py-2 flex-1"
          />
          <button type="submit" class="btn-primary text-xs px-3.5 py-2 flex-shrink-0">Send</button>
        </form>
      </div>
      ` : ''}
    `;
  }
};
