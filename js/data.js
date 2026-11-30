// ============================================================
// DEMO DATA — All content below is sample/demo data only.
// No real student identifiers. No real scholarship details guaranteed.
// ============================================================

window.APP_DATA = {

  // ---- DEMO USERS ----
  users: [
    {
      id: "u1", role: "student", name: "Priya Sharma", email: "priya@demo.test", password: "demo123",
      avatar: "PS", course: "B.Tech Computer Science", year: 2, college: "Demo Engineering College",
      annualIncome: 180000, category: "OBC", state: "Maharashtra", attendance: 88,
      cgpa: 8.4, achievements: ["State-level Science Olympiad Runner-up", "NSS Volunteer 2 years"],
      disabilities: false, gender: "Female", aadhar: "XXXX-XXXX-DEMO",
      documents: { incomeCert: true, casteCert: true, marksheet: true, photo: true, bankPassbook: true, domicile: false },
      savedSchemes: ["s1", "s3"], reminderSchemes: ["s1"],
      notifications: [
        { id: "n1", type: "selection", title: "Shortlisted!", message: "You have been shortlisted for Demo College Merit Scholarship 2025. Check the faculty dashboard for details.", date: "2026-11-25", read: false },
        { id: "n2", type: "deadline", title: "Deadline Reminder", message: "NSP Post-Matric Scholarship deadline is in 7 days (Dec 31, 2026).", date: "2026-11-24", read: true }
      ],
      applications: [
        { schemeId: "s1", status: "shortlisted", college: "Demo Engineering College", applied: "2026-11-10" },
        { schemeId: "s3", status: "preparing", applied: null }
      ]
    },
    {
      id: "u2", role: "student", name: "Arjun Mehta", email: "arjun@demo.test", password: "demo123",
      avatar: "AM", course: "B.Sc Physics", year: 3, college: "Demo Engineering College",
      annualIncome: 95000, category: "SC", state: "Maharashtra", attendance: 91,
      cgpa: 7.8, achievements: ["College Debate Champion"],
      disabilities: false, gender: "Male", aadhar: "XXXX-XXXX-DEMO",
      documents: { incomeCert: true, casteCert: true, marksheet: true, photo: true, bankPassbook: false, domicile: true },
      savedSchemes: ["s2"], reminderSchemes: [],
      notifications: [],
      applications: [
        { schemeId: "s2", status: "selected", college: "Demo Engineering College", applied: "2026-11-05" }
      ]
    },
    {
      id: "u3", role: "student", name: "Fatima Khan", email: "fatima@demo.test", password: "demo123",
      avatar: "FK", course: "B.Com", year: 1, college: "Demo Commerce College",
      annualIncome: 240000, category: "General", state: "Maharashtra", attendance: 82,
      cgpa: 7.2, achievements: [],
      disabilities: false, gender: "Female", aadhar: "XXXX-XXXX-DEMO",
      documents: { incomeCert: false, casteCert: false, marksheet: true, photo: true, bankPassbook: false, domicile: false },
      savedSchemes: [], reminderSchemes: [],
      notifications: [],
      applications: []
    },
    {
      id: "u4", role: "faculty", name: "Dr. Rekha Verma", email: "faculty@demo.test", password: "demo123",
      avatar: "RV", college: "Demo Engineering College", department: "Student Welfare", designation: "Scholarship Coordinator",
      notifications: [
        { id: "fn1", type: "system", title: "New Applicant", message: "Priya Sharma has submitted documents for Demo Merit Scholarship.", date: "2026-11-11", read: false }
      ]
    },
    {
      id: "u5", role: "admin", name: "Admin User", email: "admin@demo.test", password: "admin123",
      avatar: "AD", notifications: []
    }
  ],

  // ---- DEMO SCHEMES ----
  schemes: [
    {
      id: "s1",
      name: "National Scholarship Portal – Post-Matric Scholarship (SC Students)",
      shortSummary: "Central government scholarship for SC students pursuing post-matriculation education. Covers tuition, maintenance, and other charges.",
      type: "Central Government",
      category: ["SC"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "All India",
      deadline: "2026-12-31",
      amount: "Up to ₹3,500/month (maintenance) + tuition fee reimbursement",
      eligibility: [
        "Scheduled Caste student",
        "Annual family income ≤ ₹2,50,000",
        "Enrolled in a recognized post-matric course",
        "Minimum 50% marks in previous exam (varies by state)"
      ],
      documents: [
        { name: "Income Certificate", required: true, purpose: "Proves family income below threshold", key: "incomeCert" },
        { name: "Caste Certificate (SC)", required: true, purpose: "Proof of SC category", key: "casteCert" },
        { name: "Previous Marksheet", required: true, purpose: "Academic eligibility verification", key: "marksheet" },
        { name: "Passport Photo", required: true, purpose: "Identity on application form", key: "photo" },
        { name: "Bank Passbook / Cancelled Cheque", required: true, purpose: "Direct benefit transfer to your account", key: "bankPassbook" },
        { name: "Domicile Certificate", required: false, purpose: "May be required by your state portal — check your state NSP rules", key: "domicile" }
      ],
      officialLink: "https://scholarships.gov.in",
      source: "NSP (scholarships.gov.in)",
      lastChecked: "2026-11-01",
      tags: ["SC", "Central", "Post-Matric"]
    },
    {
      id: "s2",
      name: "Dr. Ambedkar Post-Matric Scholarship for OBC Students (Maharashtra)",
      shortSummary: "Maharashtra state scholarship for OBC students in post-matric courses. Provides maintenance and tuition fee support.",
      type: "State Government",
      category: ["OBC"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "Maharashtra",
      deadline: "2027-01-15",
      amount: "Up to ₹2,500/month + tuition fee (varies by course)",
      eligibility: [
        "OBC student from Maharashtra",
        "Annual family income ≤ ₹8,00,000 (from all sources)",
        "Enrolled in a recognized post-matric course",
        "Domicile of Maharashtra"
      ],
      documents: [
        { name: "Income Certificate", required: true, purpose: "Family income proof from competent authority", key: "incomeCert" },
        { name: "Caste Certificate (OBC)", required: true, purpose: "Proof of OBC category (non-creamy layer)", key: "casteCert" },
        { name: "Previous Marksheet", required: true, purpose: "Academic record for the previous year", key: "marksheet" },
        { name: "Passport Photo", required: true, purpose: "Required for application form", key: "photo" },
        { name: "Bank Passbook / Cancelled Cheque", required: true, purpose: "DBT disbursement", key: "bankPassbook" },
        { name: "Domicile Certificate", required: true, purpose: "Maharashtra domicile proof", key: "domicile" }
      ],
      officialLink: "https://mahadbt.maharashtra.gov.in",
      source: "MahaDBT Portal (mahadbt.maharashtra.gov.in)",
      lastChecked: "2026-11-05",
      tags: ["OBC", "Maharashtra", "State"]
    },
    {
      id: "s3",
      name: "AICTE Pragati Scholarship for Girls (Technical Education)",
      shortSummary: "AICTE scholarship for girl students enrolled in AICTE-approved technical institutions. Supports access to technical education for women.",
      type: "Central Government",
      category: ["All"],
      educationLevel: ["Undergraduate", "Diploma"],
      state: "All India",
      deadline: "2026-12-15",
      amount: "₹50,000 per year (tuition fee or ₹30,000 whichever is less + incidentals)",
      eligibility: [
        "Female student",
        "Enrolled in AICTE-approved technical course (B.Tech/B.E./B.Arch/B.Planning or Diploma)",
        "Annual family income ≤ ₹8,00,000",
        "One scholarship per family",
        "Must have cleared previous academic year"
      ],
      documents: [
        { name: "Income Certificate", required: true, purpose: "Annual family income proof", key: "incomeCert" },
        { name: "Previous Marksheet", required: true, purpose: "Academic eligibility verification", key: "marksheet" },
        { name: "Passport Photo", required: true, purpose: "Required for application", key: "photo" },
        { name: "Bank Passbook / Cancelled Cheque", required: true, purpose: "Direct benefit transfer", key: "bankPassbook" },
        { name: "Caste Certificate (if applicable)", required: false, purpose: "For category-specific processing", key: "casteCert" },
        { name: "Domicile Certificate", required: false, purpose: "May be required by institution", key: "domicile" }
      ],
      officialLink: "https://www.aicte-india.org/bureaus/ep/scholarship",
      source: "AICTE (aicte-india.org)",
      lastChecked: "2026-10-28",
      tags: ["Girls", "Technical", "AICTE", "Central"]
    },
    {
      id: "s4",
      name: "Prime Minister's Scholarship Scheme (PMSS) – Central Armed Police Forces & Railway",
      shortSummary: "Scholarship for dependent wards and widows of CAPF/RPF/RPSF personnel for professional/technical courses. Run by MHA/Railway Board.",
      type: "Central Government",
      category: ["All"],
      educationLevel: ["Undergraduate"],
      state: "All India",
      deadline: "2026-11-30",
      amount: "₹3,000/month (girls), ₹2,500/month (boys) for 1st-year; renewable",
      eligibility: [
        "Ward/widow of CAPF, RPF, or RPSF personnel",
        "60% or above in qualifying examination",
        "Enrolled in 1st year of a professional/technical course",
        "Annual family income ≤ ₹6,00,000"
      ],
      documents: [
        { name: "Service Certificate of Parent/Guardian", required: true, purpose: "Proof of CAPF/RPF/RPSF affiliation", key: "incomeCert" },
        { name: "Previous Marksheet", required: true, purpose: "60% threshold verification", key: "marksheet" },
        { name: "Passport Photo", required: true, purpose: "Application identification", key: "photo" },
        { name: "Bank Passbook / Cancelled Cheque", required: true, purpose: "DBT account details", key: "bankPassbook" },
        { name: "Domicile Certificate", required: false, purpose: "Some cases may require this", key: "domicile" }
      ],
      officialLink: "https://ksb.gov.in/pm-scholarship-scheme.htm",
      source: "KSB (ksb.gov.in)",
      lastChecked: "2026-10-15",
      tags: ["CAPF", "Defence", "Central", "Technical"]
    },
    {
      id: "s5",
      name: "Swami Vivekanand Merit-cum-Means Scholarship (Maharashtra)",
      shortSummary: "Merit-based scholarship for students from economically weaker sections in Maharashtra pursuing professional courses.",
      type: "State Government",
      category: ["All"],
      educationLevel: ["Undergraduate"],
      state: "Maharashtra",
      deadline: "2027-02-28",
      amount: "Up to ₹1,80,000 per year (depending on course and institute type)",
      eligibility: [
        "Maharashtra domicile",
        "Annual family income ≤ ₹8,00,000",
        "Minimum 60% in qualifying exam",
        "Enrolled in professional UG course (Medical, Engineering, Law, etc.)",
        "Not receiving any other state scholarship"
      ],
      documents: [
        { name: "Income Certificate", required: true, purpose: "Family income from competent authority", key: "incomeCert" },
        { name: "Previous Marksheet", required: true, purpose: "60% academic threshold", key: "marksheet" },
        { name: "Passport Photo", required: true, purpose: "Application form", key: "photo" },
        { name: "Bank Passbook / Cancelled Cheque", required: true, purpose: "DBT disbursement", key: "bankPassbook" },
        { name: "Domicile Certificate", required: true, purpose: "Maharashtra domicile proof", key: "domicile" },
        { name: "Caste Certificate (if applicable)", required: false, purpose: "If applying under category quota", key: "casteCert" }
      ],
      officialLink: "https://mahadbt.maharashtra.gov.in",
      source: "MahaDBT Portal (mahadbt.maharashtra.gov.in)",
      lastChecked: "2026-11-10",
      tags: ["Merit", "Maharashtra", "State", "Professional"]
    }
  ],

  // ---- COLLEGE SCHOLARSHIPS (Faculty-managed) ----
  collegeScholarships: [
    {
      id: "cs1",
      name: "Demo College Merit Scholarship 2025",
      college: "Demo Engineering College",
      createdBy: "u4",
      status: "published",
      description: "Annual merit-based scholarship for top-performing students at Demo Engineering College. Criteria set by the Student Welfare Committee.",
      amount: "₹25,000 per year",
      seats: 3,
      deadline: "2026-12-15",
      criteria: {
        cgpa: { label: "CGPA (Last Semester)", weight: 40 },
        income: { label: "Financial Need (Lower income = higher score)", weight: 30 },
        attendance: { label: "Attendance %", weight: 20 },
        achievements: { label: "Achievements / Extracurricular", weight: 10 }
      },
      applicants: [
        {
          studentId: "u1", name: "Priya Sharma", cgpa: 8.4, income: 180000, attendance: 88,
          achievements: 2, scores: { cgpa: 36, income: 27, attendance: 18, achievements: 8 },
          total: 89, status: "shortlisted", reason: "", consentGiven: true,
          applied: "2026-11-10"
        },
        {
          studentId: "u2", name: "Arjun Mehta", cgpa: 7.8, income: 95000, attendance: 91,
          achievements: 1, scores: { cgpa: 31, income: 29, attendance: 18, achievements: 4 },
          total: 82, status: "selected", reason: "Selected on merit. CGPA 7.8 meets threshold, highest financial need among qualified applicants.", consentGiven: true,
          applied: "2026-11-05"
        }
      ],
      auditTrail: [
        { action: "Scholarship Created", by: "Dr. Rekha Verma", date: "2026-10-20", detail: "College Merit Scholarship 2025 created with criteria" },
        { action: "Criteria Published", by: "Dr. Rekha Verma", date: "2026-10-21", detail: "Weights: CGPA 40%, Income 30%, Attendance 20%, Achievements 10%" },
        { action: "Applicant Shortlisted", by: "Dr. Rekha Verma", date: "2026-11-25", detail: "Priya Sharma shortlisted. Score: 89/100" },
        { action: "Applicant Selected", by: "Dr. Rekha Verma", date: "2026-11-26", detail: "Arjun Mehta selected. Reason: Highest financial need among qualified applicants." }
      ]
    }
  ],

  // ---- NOTICES (College / Admin) ----
  notices: [
    {
      id: "nc1",
      title: "NSP 2026-27 Portal Opens December 1st",
      body: "The National Scholarship Portal for session 2026-27 will open for fresh/renewal applications from December 1, 2026. Students are advised to keep all documents ready.",
      source: "NSP / College Student Welfare Cell",
      date: "2026-11-20",
      type: "government",
      pinned: true
    },
    {
      id: "nc2",
      title: "MahaDBT OBC Scholarship — Extended Deadline",
      body: "The deadline for Dr. Ambedkar OBC Post-Matric Scholarship on MahaDBT portal has been extended to January 15, 2027. Students who have not yet applied should do so immediately.",
      source: "MahaDBT / College Admin",
      date: "2026-11-15",
      type: "state",
      pinned: false
    },
    {
      id: "nc3",
      title: "AICTE Pragati Scholarship — Last Date December 15",
      body: "Girl students in AICTE-approved technical courses must submit the AICTE Pragati Scholarship application before December 15, 2026. Ensure AICTE approval of your course before applying.",
      source: "AICTE / College",
      date: "2026-11-12",
      type: "government",
      pinned: false
    }
  ],

  // ---- OUTDATED REPORTS ----
  outdatedReports: [
    {
      id: "or1", schemeId: "s4", reportedBy: "u3", date: "2026-11-18",
      message: "The deadline shown seems to have passed. Please verify.",
      status: "pending"
    }
  ],

  // ---- FEEDBACK ----
  feedback: []
};

// Helper: get user by email/password
window.APP_DATA.getUserByCredentials = function(email, password) {
  return this.users.find(u => u.email === email && u.password === password) || null;
};

// Helper: get user by id
window.APP_DATA.getUserById = function(id) {
  return this.users.find(u => u.id === id) || null;
};

// Helper: get scheme by id
window.APP_DATA.getSchemeById = function(id) {
  return this.schemes.find(s => s.id === id) || null;
};

// Helper: days until deadline
window.APP_DATA.daysUntil = function(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  now.setHours(0,0,0,0);
  d.setHours(0,0,0,0);
  return Math.ceil((d - now) / (1000 * 60 * 60 * 24));
};

console.log("✅ Demo data loaded. All content is sample/demo data only.");
