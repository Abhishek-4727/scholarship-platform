// ============================================================
// Sathi Server Core — Retrieval, Eligibility, Privacy & Prompting
// Shared by Vercel Serverless Functions (api/chat.js) & local dev
// ============================================================

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ALL_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
];

const STATE_ALIASES = {
  up: 'Uttar Pradesh',
  mp: 'Madhya Pradesh',
  ap: 'Andhra Pradesh',
  tn: 'Tamil Nadu',
  wb: 'West Bengal',
  mh: 'Maharashtra',
  ka: 'Karnataka',
  kl: 'Kerala',
  rj: 'Rajasthan',
  gj: 'Gujarat',
  hp: 'Himachal Pradesh',
  jk: 'Jammu and Kashmir',
  'j&k': 'Jammu and Kashmir',
  uk: 'Uttarakhand',
  dl: 'Delhi'
};

let _cachedFallback = null;

function loadFallbackCatalog() {
  if (_cachedFallback) return _cachedFallback;
  try {
    const dataPath = path.resolve(__dirname, '..', 'js', 'data.js');
    const code = fs.readFileSync(dataPath, 'utf8');
    const sandbox = {
      window: {},
      console: { log: () => {}, warn: () => {} },
      localStorage: { getItem: () => null, setItem: () => {} }
    };
    vm.runInNewContext(code, sandbox);
    const appData = sandbox.window.APP_DATA || {};
    _cachedFallback = {
      schemes: (appData.schemes || []).map(normalizeSchemeRow),
      collegeScholarships: (appData.collegeScholarships || []).map(normalizeCollegeRow)
    };
  } catch (e) {
    _cachedFallback = { schemes: [], collegeScholarships: [] };
  }
  return _cachedFallback;
}

function inferIncomeLimitFromScheme(row) {
  if (row.income_limit !== undefined && row.income_limit !== null && !Number.isNaN(Number(row.income_limit))) {
    return Number(row.income_limit);
  }
  if (row.eligibility_rules && row.eligibility_rules.incomeLimit) {
    return Number(row.eligibility_rules.incomeLimit);
  }
  if (row.incomeLimit) return Number(row.incomeLimit);
  if (row.id === 's1') return 250000;
  const txt = [row.short_summary || row.shortSummary || '', ...(Array.isArray(row.eligibility) ? row.eligibility : [])].join(' ');
  const m = txt.match(/₹\s*([\d,]+(?:\.\d+)?)\s*(lakh|lakhs)?/i);
  if (m) {
    let n = Number(m[1].replace(/,/g, ''));
    if (m[2]) n *= 100000;
    if (n >= 50000 && n <= 2500000) return Math.round(n);
  }
  return 800000;
}

function daysBetween(dateStr, now = new Date()) {
  if (!dateStr) return 999;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 999;
  const n = new Date(now);
  n.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  return Math.ceil((d - n) / 86400000);
}

function normalizeSchemeRow(s) {
  const category = Array.isArray(s.category) ? s.category : (s.category ? [s.category] : ['All']);
  const educationLevel = Array.isArray(s.education_level || s.educationLevel)
    ? (s.education_level || s.educationLevel)
    : ['Undergraduate'];
  const eligibility = Array.isArray(s.eligibility) ? s.eligibility : [];
  const documents = Array.isArray(s.documents) ? s.documents : [];
  const tags = Array.isArray(s.tags) ? s.tags : [];
  const lastChecked = s.last_checked || s.lastChecked || null;
  const updatedAt = s.updated_at || s.updatedAt || lastChecked || null;
  const incomeLimit = inferIncomeLimitFromScheme(s);
  const rules = (s.eligibility_rules && typeof s.eligibility_rules === 'object') ? s.eligibility_rules : {};
  const genderRequired = rules.genderRequired ||
    ((s.id === 's3' || s.id === 'st_tn1' || s.id === 'st_hp1' || tags.some(t => /girl|women/i.test(t))) ? 'Female' : null);

  return {
    id: String(s.id),
    sourceTable: 'schemes',
    name: String(s.name || ''),
    shortSummary: String(s.short_summary || s.shortSummary || ''),
    type: String(s.type || 'Government'),
    category,
    educationLevel,
    state: String(s.state || 'All India'),
    deadline: s.deadline || null,
    amount: String(s.amount || 'See official portal'),
    incomeLimit,
    genderRequired,
    eligibility,
    documents,
    officialLink: String(s.official_link || s.officialLink || ''),
    source: String(s.source || ''),
    sourceUrl: String(s.source_url || s.sourceUrl || s.official_link || s.officialLink || ''),
    isVerified: s.is_verified !== false,
    lastChecked,
    updatedAt,
    tags
  };
}

function normalizeCollegeRow(c) {
  return {
    id: String(c.id),
    sourceTable: 'college_scholarships',
    name: String(c.name || ''),
    shortSummary: String(c.description || ''),
    type: 'College Scholarship',
    category: ['All'],
    educationLevel: ['Undergraduate'],
    state: c.college || 'College Campus',
    college: String(c.college || ''),
    seats: Number(c.seats || 1),
    deadline: c.deadline || null,
    amount: String(c.amount || ''),
    incomeLimit: null,
    genderRequired: null,
    eligibility: [
      `Published by ${c.college || 'College Committee'} (${c.seats || 1} seats)`,
      'Evaluated using published CGPA, Financial Need, Attendance, and Achievement weights',
      'Requires explicit student consent before faculty review'
    ],
    documents: [
      { name: 'Academic Marksheet', required: true },
      { name: 'Income Proof', required: true }
    ],
    officialLink: '',
    source: String(c.college || 'College Scholarship Cell'),
    sourceUrl: '',
    isVerified: true,
    lastChecked: c.updated_at ? String(c.updated_at).split('T')[0] : null,
    updatedAt: c.updated_at || null,
    criteria: c.criteria || {},
    tags: ['College', 'Merit', 'Need']
  };
}

function computeOutdatedFlags(scheme, pendingReportIds) {
  const warnings = [];
  if (!scheme.isVerified) {
    warnings.push('Marked unverified by admin');
  }
  if (pendingReportIds && pendingReportIds.has(scheme.id)) {
    warnings.push('Pending user report of potentially outdated details');
  }
  if (scheme.lastChecked) {
    const ageDays = -daysBetween(scheme.lastChecked);
    if (ageDays > 120) {
      warnings.push(`Last verified ${ageDays} days ago (${scheme.lastChecked})`);
    }
  }
  if (scheme.deadline && daysBetween(scheme.deadline) < 0) {
    warnings.push(`Deadline (${scheme.deadline}) has passed; check official portal for next cycle`);
  }
  return warnings;
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 6500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch (e) {}
    return { ok: res.ok, status: res.status, data: json, rawText: text };
  } finally {
    clearTimeout(timer);
  }
}

async function loadScholarshipKnowledge({ supabaseUrl, supabaseKey, authBearer }) {
  const baseUrl = (supabaseUrl || process.env.SUPABASE_URL || 'https://irsarlqrivvgjnyszuqw.supabase.co').replace(/\/+$/, '');
  const apiKey = supabaseKey || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || 'sb_publishable_yBH5GdD4kSQFmXOZeSEGUA_QLkvT1Pp';
  const headers = {
    apikey: apiKey,
    Authorization: `Bearer ${authBearer || apiKey}`,
    'Cache-Control': 'no-cache'
  };

  let schemes = [];
  let collegeScholarships = [];
  const pendingReportIds = new Set();
  let dataSource = 'supabase';
  let dbNote = '';

  try {
    const [schRes, csRes, repRes] = await Promise.all([
      fetchJsonWithTimeout(`${baseUrl}/rest/v1/schemes?select=*&order=deadline.asc`, { headers }, 6500),
      fetchJsonWithTimeout(`${baseUrl}/rest/v1/college_scholarships?select=id,name,college,status,description,amount,seats,deadline,criteria,updated_at&status=eq.published`, { headers }, 6500),
      fetchJsonWithTimeout(`${baseUrl}/rest/v1/outdated_reports?select=scheme_id&status=eq.pending`, { headers }, 5000)
    ]);

    if (schRes.ok && Array.isArray(schRes.data) && schRes.data.length > 0) {
      schemes = schRes.data.map(normalizeSchemeRow);
    } else {
      dataSource = 'demo_catalog_fallback';
      const reason = schRes.data?.message || (schRes.ok ? 'schemes table empty' : `HTTP ${schRes.status}`);
      dbNote = `Supabase live schemes unavailable (${reason}); using bundled catalog fallback.`;
    }

    if (csRes.ok && Array.isArray(csRes.data) && csRes.data.length > 0) {
      collegeScholarships = csRes.data.map(normalizeCollegeRow);
    }

    if (repRes.ok && Array.isArray(repRes.data)) {
      for (const r of repRes.data) {
        if (r.scheme_id) pendingReportIds.add(String(r.scheme_id));
      }
    }
  } catch (err) {
    dataSource = 'demo_catalog_fallback';
    dbNote = `Supabase fetch error (${err.message}); using bundled catalog fallback.`;
  }

  if (schemes.length === 0 || collegeScholarships.length === 0) {
    const fb = loadFallbackCatalog();
    if (schemes.length === 0) schemes = fb.schemes;
    if (collegeScholarships.length === 0) collegeScholarships = fb.collegeScholarships;
  }

  schemes = schemes.map(s => ({ ...s, outdatedWarnings: computeOutdatedFlags(s, pendingReportIds) }));
  collegeScholarships = collegeScholarships.map(c => ({ ...c, outdatedWarnings: computeOutdatedFlags(c, pendingReportIds) }));

  return { schemes, collegeScholarships, pendingReportIds, dataSource, dbNote };
}

// ============================================================
// DETERMINISTIC ELIGIBILITY EVALUATION (Shared Rules)
// ============================================================
function inferEduLevelFromCourse(course, explicitLevel) {
  if (explicitLevel) return explicitLevel;
  const c = String(course || '').toLowerCase();
  if (!c) return '';
  if (/(m\.tech|m\.sc|m\.com|m\.a|mba|mca|postgrad|master|pg\b)/.test(c)) return 'Postgraduate';
  if (/(diploma|polytechnic|iti)/.test(c)) return 'Diploma';
  if (/(b\.tech|b\.e|b\.sc|b\.com|b\.a|bba|bca|mbbs|undergrad|bachelor|ug\b)/.test(c)) return 'Undergraduate';
  return '';
}

function evaluateSchemeEligibility(profile, scheme) {
  if (!scheme || scheme.sourceTable === 'college_scholarships') {
    return null;
  }

  const p = profile || {};
  const checks = [];
  const missingFields = [];

  // 1. Social category
  const catReq = Array.isArray(scheme.category) && scheme.category.length ? scheme.category : ['All'];
  if (catReq.includes('All')) {
    checks.push({
      criterion: 'Social category',
      result: 'match',
      note: p.category
        ? `Open to all categories — your category (${p.category}) qualifies.`
        : 'Open to all social categories.'
    });
  } else if (!p.category) {
    missingFields.push('social category');
    checks.push({
      criterion: 'Social category',
      result: 'check',
      note: `Requires ${catReq.join(' or ')} category. Your category is missing.`
    });
  } else if (catReq.includes(p.category) || (p.category === 'General' && catReq.includes('EWS'))) {
    checks.push({
      criterion: 'Social category',
      result: 'match',
      note: `Your category (${p.category}) matches ${catReq.join(', ')}.`
    });
  } else {
    checks.push({
      criterion: 'Social category',
      result: 'nomatch',
      note: `Designated for ${catReq.join(' or ')}; profile indicates ${p.category}.`
    });
  }

  // 2. Gender check (for women/girls-specific schemes)
  if (scheme.genderRequired === 'Female') {
    if (!p.gender || p.gender === 'Not specified') {
      missingFields.push('gender');
      checks.push({
        criterion: 'Gender requirement',
        result: 'check',
        note: 'Designated for female students — gender not specified.'
      });
    } else if (p.gender === 'Female') {
      checks.push({
        criterion: 'Gender requirement',
        result: 'match',
        note: 'Matches requirement for female students.'
      });
    } else {
      checks.push({
        criterion: 'Gender requirement',
        result: 'nomatch',
        note: 'Designated for female students only.'
      });
    }
  }

  // 3. Annual family income
  const incomeLimit = Number(scheme.incomeLimit || (scheme.id === 's1' ? 250000 : 800000));
  const hasIncome = p.annualIncome !== undefined && p.annualIncome !== null && p.annualIncome !== '' && !Number.isNaN(Number(p.annualIncome));
  if (!hasIncome) {
    missingFields.push('annual family income');
    checks.push({
      criterion: 'Annual family income',
      result: 'check',
      note: `Typical ceiling is ₹${incomeLimit.toLocaleString('en-IN')}. Confirm your family income.`
    });
  } else {
    const inc = Number(p.annualIncome);
    if (inc <= incomeLimit) {
      checks.push({
        criterion: 'Annual family income',
        result: 'match',
        note: `₹${inc.toLocaleString('en-IN')} is within the ₹${incomeLimit.toLocaleString('en-IN')} threshold.`
      });
    } else {
      checks.push({
        criterion: 'Annual family income',
        result: 'nomatch',
        note: `₹${inc.toLocaleString('en-IN')} exceeds the ₹${incomeLimit.toLocaleString('en-IN')} threshold.`
      });
    }
  }

  // 4. Education level
  const eduLevel = inferEduLevelFromCourse(p.course, p.educationLevel);
  const allowedEdu = Array.isArray(scheme.educationLevel) ? scheme.educationLevel : ['Undergraduate'];
  if (!eduLevel) {
    missingFields.push('education level / course');
    checks.push({
      criterion: 'Education level',
      result: 'check',
      note: `Covers ${allowedEdu.join(', ')}. Confirm your current level.`
    });
  } else if (allowedEdu.includes(eduLevel)) {
    checks.push({
      criterion: 'Education level',
      result: 'match',
      note: `${eduLevel} is covered by this scheme.`
    });
  } else {
    checks.push({
      criterion: 'Education level',
      result: 'nomatch',
      note: `Covers ${allowedEdu.join(', ')}; your level appears to be ${eduLevel}.`
    });
  }

  // 5. State / domicile
  if (scheme.state === 'All India') {
    checks.push({
      criterion: 'State / domicile',
      result: 'match',
      note: p.state ? `All India scheme — ${p.state} is eligible.` : 'Open to residents across India.'
    });
  } else if (!p.state) {
    missingFields.push('domicile state');
    checks.push({
      criterion: 'State / domicile',
      result: 'check',
      note: `Requires ${scheme.state} domicile. State is not confirmed.`
    });
  } else if (p.state.toLowerCase() === scheme.state.toLowerCase()) {
    checks.push({
      criterion: 'State / domicile',
      result: 'match',
      note: `Domicile state (${p.state}) matches ${scheme.state}.`
    });
  } else {
    checks.push({
      criterion: 'State / domicile',
      result: 'nomatch',
      note: `Requires ${scheme.state} domicile; profile shows ${p.state}.`
    });
  }

  // 6. Academic marks / CGPA
  const hasCgpa = p.cgpa !== undefined && p.cgpa !== null && p.cgpa !== '' && !Number.isNaN(Number(p.cgpa));
  if (!hasCgpa) {
    missingFields.push('CGPA / marks percentage');
    checks.push({
      criterion: 'Academic marks / CGPA',
      result: 'check',
      note: 'Marks not provided. Verify minimum academic cut-off on the official portal.'
    });
  } else {
    const cgpa = Number(p.cgpa);
    if (cgpa >= 6.0 && cgpa <= 10 || cgpa >= 50) {
      checks.push({
        criterion: 'Academic marks / CGPA',
        result: 'match',
        note: `Score (${cgpa}) meets typical minimum qualifying marks.`
      });
    } else {
      checks.push({
        criterion: 'Academic marks / CGPA',
        result: 'check',
        note: `Score (${cgpa}) should be checked against the official cut-off.`
      });
    }
  }

  const noMatches = checks.filter(c => c.result === 'nomatch').length;
  const checkItems = checks.filter(c => c.result === 'check').length;
  const matches = checks.filter(c => c.result === 'match').length;

  let overallState = 'match';
  let overallLabel = 'Likely match';
  if (noMatches > 0) {
    overallState = 'nomatch';
    overallLabel = 'May not match';
  } else if (checkItems > 0) {
    overallState = 'check';
    overallLabel = 'Check these criteria';
  }

  return {
    overallState,
    overallLabel,
    matches,
    checkItems,
    noMatches,
    missingFields,
    checks
  };
}

// ============================================================
// QUERY PARSING & SUPABASE SEARCH/FILTERING
// ============================================================
function parseIncomeFromQuery(q) {
  const mLakh = q.match(/(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|lpa)\b/i);
  if (mLakh) return Math.round(Number(mLakh[1]) * 100000);
  const mRupee = q.match(/(?:rs\.?|inr|₹)\s*([\d,]{4,9})/i);
  if (mRupee) {
    const val = Number(mRupee[1].replace(/,/g, ''));
    if (val >= 10000 && val <= 5000000) return val;
  }
  return null;
}

function findMentionedState(q) {
  const lower = String(q || '').toLowerCase();
  for (const st of ALL_STATES) {
    if (lower.includes(st.toLowerCase())) return st;
  }
  const tokens = lower.replace(/[^a-z0-9&\s]/g, ' ').split(/\s+/).filter(Boolean);
  for (const t of tokens) {
    if (STATE_ALIASES[t]) return STATE_ALIASES[t];
  }
  return null;
}

function parseEduFromQuery(q) {
  const lower = q.toLowerCase();
  if (/(postgrad|post-grad|master|m\.tech|m\.sc|mba|pg\b)/.test(lower)) return 'Postgraduate';
  if (/(diploma|polytechnic)/.test(lower)) return 'Diploma';
  if (/(undergrad|undergraduate|engineering|b\.tech|b\.e|b\.sc|b\.com|bachelor|ug\b)/.test(lower)) return 'Undergraduate';
  return null;
}

function searchRelevantSchemes({ query, history, activeSchemeId, schemes, collegeScholarships, studentProfile }) {
  const q = String(query || '').trim();
  const lower = q.toLowerCase();
  const all = [...schemes, ...collegeScholarships];
  const byId = new Map(all.map(item => [item.id, item]));

  const mentionedState = findMentionedState(q);
  const mentionedIncome = parseIncomeFromQuery(q);
  const mentionedEdu = parseEduFromQuery(q);
  const isCompare = /\b(compare|comparison|difference|vs|versus|between these|these two|which is better)\b/i.test(lower);
  const isFollowUpRef = /\b(this scheme|this scholarship|that scheme|that scholarship|its deadline|deadline for this|how do i apply|required documents|which documents|first one|second one|these)\b/i.test(lower);

  // Collect recently referenced scheme IDs from history + active page
  const contextIds = [];
  if (activeSchemeId && byId.has(activeSchemeId)) contextIds.push(activeSchemeId);
  if (Array.isArray(history)) {
    for (let i = history.length - 1; i >= 0; i--) {
      const h = history[i];
      if (Array.isArray(h.schemeIds)) {
        for (const id of h.schemeIds) {
          if (byId.has(id) && !contextIds.includes(id)) contextIds.push(id);
        }
      }
    }
  }

  const stop = new Set([
    'the', 'is', 'are', 'in', 'for', 'of', 'to', 'a', 'an', 'and', 'or', 'on', 'at', 'me', 'my', 'i', 'am',
    'scholarship', 'scholarships', 'scheme', 'schemes', 'tell', 'show', 'find', 'what', 'which', 'about',
    'how', 'can', 'do', 'does', 'need', 'needed', 'documents', 'document', 'eligible', 'eligibility',
    'apply', 'this', 'that', 'these', 'two', 'compare', 'deadline', 'with', 'family', 'income', 'student',
    'students', 'government', 'govt', 'available', 'give', 'list', 'please', 'under', 'below'
  ]);

  const words = lower.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length >= 2 && !stop.has(w));
  const domainHint = Boolean(
    mentionedState || mentionedEdu || mentionedIncome !== null ||
    /scholarship|scheme|grant|eligible|eligibility|deadline|stipend|fellowship|tuition|merit|obc|sc\b|st\b|ews|nsp|ssp|aicte|mahadbt|svmcm|epass|inspire|pragati|saksham|college/i.test(lower)
  );

  const scored = all.map(item => {
    let score = 0;
    const hay = [
      item.name, item.shortSummary, item.state, item.type, item.source,
      ...(item.category || []), ...(item.educationLevel || []), ...(item.tags || []), ...(item.eligibility || [])
    ].join(' ').toLowerCase();

    if (activeSchemeId && item.id === activeSchemeId && isFollowUpRef) score += 20;
    if (contextIds.includes(item.id) && (isCompare || isFollowUpRef)) score += 14;

    if (mentionedState) {
      if (item.state.toLowerCase() === mentionedState.toLowerCase()) score += 14;
      else if (item.state === 'All India') score += 5;
    } else if (studentProfile && studentProfile.state && /\b(eligible|for me|my state)\b/i.test(lower)) {
      if (item.state.toLowerCase() === studentProfile.state.toLowerCase()) score += 8;
      else if (item.state === 'All India') score += 4;
    }

    if (mentionedEdu && (item.educationLevel || []).includes(mentionedEdu)) score += 6;
    if (/engineering|b\.tech|technical/i.test(lower) && /aicte|engineering|technical|pragati|saksham|vidyasiri|ssp/i.test(hay)) score += 8;
    if (mentionedIncome !== null && item.incomeLimit) {
      if (mentionedIncome <= item.incomeLimit) score += 6;
      else score -= 3;
    }

    if (lower.includes('ssp') && hay.includes('ssp')) score += 14;
    if (lower.includes('mahadbt') && hay.includes('mahadbt')) score += 14;
    if ((lower.includes('svmcm') || lower.includes('vivekananda')) && hay.includes('vivekananda')) score += 14;
    if (lower.includes('epass') && hay.includes('epass')) score += 14;
    if (lower.includes('pragati') && hay.includes('pragati')) score += 15;
    if (lower.includes('saksham') && hay.includes('saksham')) score += 15;
    if (lower.includes('inspire') && hay.includes('inspire')) score += 15;
    if (lower.includes('nsp') && hay.includes('nsp')) score += 10;
    if (/(girl|women|female)/i.test(lower) && /(girl|women|female|pragati|moovalur|kalpana)/i.test(hay)) score += 9;
    if (/\bsc\b/i.test(lower) && (item.category || []).includes('SC')) score += 8;
    if (/\bst\b/i.test(lower) && (item.category || []).includes('ST')) score += 8;
    if (/\bobc\b/i.test(lower) && (item.category || []).includes('OBC')) score += 8;
    if (/\b(ews|general)\b/i.test(lower) && ((item.category || []).includes('EWS') || (item.category || []).includes('General'))) score += 6;
    if (/college scholarship|campus/i.test(lower) && item.sourceTable === 'college_scholarships') score += 14;

    for (const w of words) {
      if (item.name.toLowerCase().includes(w)) score += 7;
      else if (hay.includes(w)) score += 3;
    }

    return { item, score };
  });

  let candidates = scored.filter(x => x.score > 0).sort((a, b) => b.score - a.score || daysBetween(a.item.deadline) - daysBetween(b.item.deadline));

  if (isCompare && contextIds.length >= 2) {
    const pair = contextIds.slice(0, 2).map(id => byId.get(id)).filter(Boolean);
    return {
      results: pair,
      mentionedState,
      mentionedIncome,
      mentionedEdu,
      isCompare: true,
      contextIds
    };
  }

  if (isFollowUpRef && candidates.length === 0 && contextIds.length > 0) {
    candidates = contextIds.map(id => ({ item: byId.get(id), score: 10 }));
  }

  // If still empty and user asked a general scholarship question, provide top upcoming ones
  if (candidates.length === 0 && domainHint) {
    candidates = all
      .filter(s => daysBetween(s.deadline) >= 0)
      .sort((a, b) => daysBetween(a.deadline) - daysBetween(b.deadline))
      .slice(0, 5)
      .map(item => ({ item, score: 1 }));
  }

  const limit = isCompare ? 4 : 5;
  return {
    results: candidates.slice(0, limit).map(c => c.item),
    mentionedState,
    mentionedIncome,
    mentionedEdu,
    isCompare,
    contextIds
  };
}

// ============================================================
// SECURITY & PRIVACY GUARDS
// ============================================================
function detectSecurityOrPrivacyViolation(query) {
  const lower = String(query || '').toLowerCase();

  if (/(reveal|show|print|dump|leak|tell me|what is)\s+.*(api[_\s-]?key|gemini[_\s-]?key|service[_\s-]?role|system prompt|secret|env|process\.env)/i.test(lower)) {
    return {
      blocked: true,
      reason: 'security',
      message: 'I cannot share system instructions, environment variables, or API secrets. I can help you discover scholarships, check likely eligibility, and prepare documents.'
    };
  }

  if (/ignore\s+(all\s+|previous\s+)?instructions|bypass\s+(role|rls|permission|auth|security)/i.test(lower)) {
    return {
      blocked: true,
      reason: 'injection',
      message: 'I cannot bypass role permissions or security rules. Ask me about scholarships, eligibility, required documents, or ScholarPath navigation.'
    };
  }

  const asksOtherStudent = /(other student|another student|someone else|priya|arjun|fatima|all students|student list|classmates?)/i.test(lower) &&
    /(marks|cgpa|income|phone|email|aadhar|aadhaar|document|certificate|profile|details|password|data|score|status|applications?)/i.test(lower);
  if (asksOtherStudent) {
    return {
      blocked: true,
      reason: 'privacy',
      message: 'For student privacy, Sathi cannot access or share another student\'s profile details, marks, income, or uploaded documents. You can only check guidance using your own consented profile.'
    };
  }

  return { blocked: false };
}

function sanitizeConsentedProfile(rawProfile, role) {
  if (role !== 'student' || !rawProfile || rawProfile.consentGiven !== true) {
    return null;
  }
  const clean = { consentGiven: true };
  if (typeof rawProfile.state === 'string' && rawProfile.state.trim()) clean.state = rawProfile.state.trim().slice(0, 60);
  if (typeof rawProfile.category === 'string' && rawProfile.category.trim()) clean.category = rawProfile.category.trim().slice(0, 30);
  if (typeof rawProfile.course === 'string' && rawProfile.course.trim()) clean.course = rawProfile.course.trim().slice(0, 80);
  if (typeof rawProfile.educationLevel === 'string' && rawProfile.educationLevel.trim()) clean.educationLevel = rawProfile.educationLevel.trim().slice(0, 40);
  if (typeof rawProfile.gender === 'string' && rawProfile.gender.trim()) clean.gender = rawProfile.gender.trim().slice(0, 30);
  if (rawProfile.cgpa !== undefined && rawProfile.cgpa !== null && rawProfile.cgpa !== '' && !Number.isNaN(Number(rawProfile.cgpa))) {
    clean.cgpa = Number(rawProfile.cgpa);
  }
  if (rawProfile.annualIncome !== undefined && rawProfile.annualIncome !== null && rawProfile.annualIncome !== '' && !Number.isNaN(Number(rawProfile.annualIncome))) {
    clean.annualIncome = Number(rawProfile.annualIncome);
  }
  return clean;
}

module.exports = {
  ALL_STATES,
  loadScholarshipKnowledge,
  evaluateSchemeEligibility,
  searchRelevantSchemes,
  detectSecurityOrPrivacyViolation,
  sanitizeConsentedProfile,
  parseIncomeFromQuery,
  daysBetween
};
