// ============================================================
// DEMO DATA — Comprehensive State Scholarships & Prototype Data
// All content below is sample/demo data for testing purposes.
// Official applications must be submitted on the respective government portals.
// ============================================================

window.APP_DATA = {

  // Master list of all 28 States and 8 Union Territories in India
  allStates: [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
    "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
    "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal",
    "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
    "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
  ],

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
        { id: "n2", type: "deadline", title: "Deadline Reminder", message: "NSP Post-Matric Scholarship deadline is approaching on Dec 31, 2026.", date: "2026-11-24", read: true }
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
      annualIncome: 240000, category: "General", state: "Karnataka", attendance: 82,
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

  // ---- COMPREHENSIVE SCHEMES (ALL STATES + CENTRAL GOVERNMENT) ----
  schemes: [
    // --- CENTRAL GOVERNMENT SCHEMES ---
    {
      id: "s1",
      name: "National Scholarship Portal – Post-Matric Scholarship for SC Students",
      shortSummary: "Centrally sponsored scholarship for Scheduled Caste students pursuing post-matriculation courses across India.",
      type: "Central Government",
      category: ["SC"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "All India",
      deadline: "2026-12-31",
      amount: "Up to ₹3,500/month (maintenance) + 100% compulsory non-refundable fees",
      eligibility: [
        "Student must belong to Scheduled Caste (SC) category",
        "Total annual family income must not exceed ₹2,50,000 from all sources",
        "Enrolled in a recognized post-matric course (Degree/Diploma/PG)",
        "Minimum 50% marks in the qualifying examination"
      ],
      documents: [
        { name: "Income Certificate", required: true, purpose: "Income verification by competent revenue authority", key: "incomeCert" },
        { name: "Caste Certificate (SC)", required: true, purpose: "Valid digital SC certificate", key: "casteCert" },
        { name: "Previous Year Marksheet", required: true, purpose: "Academic performance proof", key: "marksheet" },
        { name: "Bank Passbook Copy", required: true, purpose: "Aadhaar-seeded bank account for DBT", key: "bankPassbook" },
        { name: "Passport Size Photograph", required: true, purpose: "Application identification", key: "photo" },
        { name: "Domicile Certificate", required: false, purpose: "State residency verification", key: "domicile" }
      ],
      officialLink: "https://scholarships.gov.in",
      source: "National Scholarship Portal (scholarships.gov.in)",
      lastChecked: "2026-11-20",
      tags: ["Central", "SC", "Post-Matric", "All India"]
    },
    {
      id: "s3",
      name: "AICTE Pragati Scholarship for Girl Students",
      shortSummary: "Flagship central initiative providing financial support to young women pursuing technical diploma and degree programs.",
      type: "Central Government",
      category: ["All"],
      educationLevel: ["Undergraduate", "Diploma"],
      state: "All India",
      deadline: "2026-12-15",
      amount: "₹50,000 per year towards tuition fees and incidentals",
      eligibility: [
        "Female students admitted to 1st year or 2nd year (lateral entry) of technical courses",
        "Institution must be AICTE-approved",
        "Family income must not exceed ₹8,00,000 per annum",
        "Maximum two girls per family are eligible"
      ],
      documents: [
        { name: "Income Certificate", required: true, purpose: "Proof of annual income ≤ ₹8 Lakhs", key: "incomeCert" },
        { name: "AICTE Course Admission Letter", required: true, purpose: "Verification of AICTE institute", key: "marksheet" },
        { name: "Previous Exam Marksheet", required: true, purpose: "Eligibility marks verification", key: "marksheet" },
        { name: "Bank Passbook Copy", required: true, purpose: "Personal bank account details", key: "bankPassbook" },
        { name: "Passport Photo", required: true, purpose: "Student photograph", key: "photo" }
      ],
      officialLink: "https://www.aicte-india.org/bureaus/ep/scholarship",
      source: "AICTE Portal (aicte-india.org)",
      lastChecked: "2026-11-15",
      tags: ["Central", "Girls", "Technical", "AICTE", "All India"]
    },
    {
      id: "s4",
      name: "Prime Minister's Scholarship Scheme (PMSS) – Central Armed Police Forces",
      shortSummary: "Scholarship for dependent wards and widows of central armed police and railway protection force personnel.",
      type: "Central Government",
      category: ["All"],
      educationLevel: ["Undergraduate"],
      state: "All India",
      deadline: "2026-12-31",
      amount: "₹3,000/month for girls, ₹2,500/month for boys",
      eligibility: [
        "Dependent wards and widows of deceased/ex-CAPF & Assam Rifles personnel",
        "Minimum 60% marks in 10+2 / Diploma / Graduation",
        "Pursuing professional/technical undergraduate courses (Engineering, Medical, etc.)"
      ],
      documents: [
        { name: "Service Certificate of Parent", required: true, purpose: "CAPF service verification", key: "incomeCert" },
        { name: "10+2 / Degree Marksheet", required: true, purpose: "60% threshold verification", key: "marksheet" },
        { name: "Bank Account Passbook", required: true, purpose: "Direct Benefit Transfer", key: "bankPassbook" },
        { name: "Passport Photograph", required: true, purpose: "Identification", key: "photo" }
      ],
      officialLink: "https://ksb.gov.in/pm-scholarship-scheme.htm",
      source: "Kendriya Sainik Board (ksb.gov.in)",
      lastChecked: "2026-11-10",
      tags: ["Central", "Defence", "PMSS", "All India"]
    },

    // --- STATE SCHOLARSHIPS (EVERY STATE IN INDIA) ---

    // 1. MAHARASHTRA
    {
      id: "s2",
      name: "Dr. Ambedkar Post-Matric Scholarship for OBC Students (Maharashtra)",
      shortSummary: "Maharashtra Government financial assistance for OBC students in post-matric recognized courses via MahaDBT.",
      type: "State Government",
      category: ["OBC"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Maharashtra",
      deadline: "2027-01-15",
      amount: "Full tuition & exam fee reimbursement + monthly maintenance allowance",
      eligibility: [
        "Maharashtra domicile certificate holder",
        "OBC category with Non-Creamy Layer (NCL) certificate",
        "Annual family income ≤ ₹8,00,000",
        "Enrolled in a recognized post-matric course"
      ],
      documents: [
        { name: "Income Certificate", required: true, purpose: "Revenue authority income certificate", key: "incomeCert" },
        { name: "Caste & Validity Certificate", required: true, purpose: "OBC caste and validity proof", key: "casteCert" },
        { name: "Domicile Certificate", required: true, purpose: "Proof of Maharashtra domicile", key: "domicile" },
        { name: "Previous Year Marksheet", required: true, purpose: "Marks verification", key: "marksheet" },
        { name: "Aadhaar Seeded Bank Passbook", required: true, purpose: "DBT transfer", key: "bankPassbook" },
        { name: "Passport Photo", required: true, purpose: "Photo ID", key: "photo" }
      ],
      officialLink: "https://mahadbt.maharashtra.gov.in",
      source: "MahaDBT Portal (mahadbt.maharashtra.gov.in)",
      lastChecked: "2026-11-22",
      tags: ["Maharashtra", "OBC", "MahaDBT", "State"]
    },
    {
      id: "s5",
      name: "Rajarshi Chhatrapati Shahu Maharaj Shikshan Shulkh Shishyavrutti (Maharashtra EBC)",
      shortSummary: "Tuition and exam fee reimbursement for students from Economically Backward Classes pursuing higher education.",
      type: "State Government",
      category: ["General", "All"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "Maharashtra",
      deadline: "2027-02-28",
      amount: "50% of tuition and exam fees in private aided/unaided institutes",
      eligibility: [
        "Domicile of Maharashtra state",
        "Annual family income up to ₹8,00,000",
        "Minimum 50% attendance in previous academic term",
        "Admitted through CAP (Centralized Admission Process)"
      ],
      documents: [
        { name: "Income Certificate", required: true, purpose: "Tahsildar issued income proof", key: "incomeCert" },
        { name: "Domicile Certificate", required: true, purpose: "Maharashtra residence proof", key: "domicile" },
        { name: "CAP Allotment Letter", required: true, purpose: "Verification of merit admission", key: "marksheet" },
        { name: "Bank Passbook", required: true, purpose: "Aadhaar linked account", key: "bankPassbook" }
      ],
      officialLink: "https://mahadbt.maharashtra.gov.in",
      source: "MahaDBT Portal (mahadbt.maharashtra.gov.in)",
      lastChecked: "2026-11-18",
      tags: ["Maharashtra", "EBC", "Higher Education"]
    },

    // 2. KARNATAKA
    {
      id: "st_ka1",
      name: "State Scholarship Portal (SSP) – Post-Matric Scholarship (Karnataka)",
      shortSummary: "Unified Karnataka portal scholarship for SC/ST/OBC and Minority students enrolled in post-matric studies.",
      type: "State Government",
      category: ["SC", "ST", "OBC"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Karnataka",
      deadline: "2027-01-31",
      amount: "Full fee concession + hostel maintenance charges up to ₹1,500/month",
      eligibility: [
        "Karnataka domicile resident",
        "SC/ST income ≤ ₹2.5 Lakhs; OBC/EBC income ≤ ₹1.0 Lakh to ₹2.5 Lakhs",
        "Valid Kutumba Family ID registration",
        "Enrolled in degree/diploma recognized by Karnataka Department of Collegiate Education"
      ],
      documents: [
        { name: "RD Number (Income & Caste)", required: true, purpose: "Kutumba/Revenue department digital RD", key: "incomeCert" },
        { name: "Karnataka Domicile / SSLC Marks Card", required: true, purpose: "Karnataka residency check", key: "domicile" },
        { name: "College Fee Receipt", required: true, purpose: "Fee reimbursement calculation", key: "marksheet" },
        { name: "Aadhaar Seeded Bank Account", required: true, purpose: "NPCI DBT linked account", key: "bankPassbook" }
      ],
      officialLink: "https://ssp.postmatric.karnataka.gov.in",
      source: "Karnataka SSP Portal (ssp.postmatric.karnataka.gov.in)",
      lastChecked: "2026-11-25",
      tags: ["Karnataka", "SSP", "Post-Matric", "State"]
    },

    // 3. TAMIL NADU
    {
      id: "st_tn1",
      name: "Pudhumai Penn Scheme (Moovalur Ramamirtham Ammaiyar Higher Education Assurance)",
      shortSummary: "Monthly financial aid of ₹1,000 for female students from government schools pursuing higher education.",
      type: "State Government",
      category: ["All"],
      educationLevel: ["Undergraduate", "Diploma"],
      state: "Tamil Nadu",
      deadline: "2027-02-15",
      amount: "₹1,000 per month deposited directly into student bank account",
      eligibility: [
        "Female student studied from Class 6 to 12 in Tamil Nadu Government schools",
        "Enrolled in undergraduate degree, diploma, or ITI course in Tamil Nadu",
        "No income ceiling for government school students"
      ],
      documents: [
        { name: "Govt School Study Certificate (Class 6-12)", required: true, purpose: "Verification by EMIS ID", key: "marksheet" },
        { name: "College Bonafide Certificate", required: true, purpose: "Current enrolment verification", key: "marksheet" },
        { name: "Aadhaar Card Copy", required: true, purpose: "Identity verification", key: "photo" },
        { name: "Bank Passbook Copy", required: true, purpose: "Direct monthly stipend deposit", key: "bankPassbook" }
      ],
      officialLink: "https://penkalvi.tn.gov.in",
      source: "Tamil Nadu Social Welfare Department",
      lastChecked: "2026-11-20",
      tags: ["Tamil Nadu", "Girls", "Higher Education"]
    },
    {
      id: "st_tn2",
      name: "Tamil Nadu Post-Matric Scholarship for SC/ST/SCC Students",
      shortSummary: "Tuition waiver and maintenance allowance for SC, ST, and converted Christian students in Tamil Nadu.",
      type: "State Government",
      category: ["SC", "ST"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "Tamil Nadu",
      deadline: "2027-01-20",
      amount: "Complete tuition fee waiver + up to ₹2,000/month allowance",
      eligibility: [
        "SC/ST/SCC resident of Tamil Nadu",
        "Family income ≤ ₹2,50,000 per annum",
        "Enrolled in approved higher secondary, collegiate, or professional courses"
      ],
      documents: [
        { name: "Community Certificate", required: true, purpose: "Tahsildar issued caste certificate", key: "casteCert" },
        { name: "Income Certificate", required: true, purpose: "Revenue income proof", key: "incomeCert" },
        { name: "Previous Marksheet", required: true, purpose: "Marks qualification", key: "marksheet" }
      ],
      officialLink: "https://escholarship.tn.gov.in",
      source: "TN Adi Dravidar and Tribal Welfare Dept",
      lastChecked: "2026-11-19",
      tags: ["Tamil Nadu", "SC", "ST"]
    },

    // 4. UTTAR PRADESH
    {
      id: "st_up1",
      name: "Uttar Pradesh Post-Matric Scholarship & Fee Reimbursement",
      shortSummary: "Comprehensive scholarship scheme for UP students across General, OBC, SC, ST, and Minority categories.",
      type: "State Government",
      category: ["General", "OBC", "SC", "ST"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Uttar Pradesh",
      deadline: "2026-12-25",
      amount: "Full non-refundable fee reimbursement + monthly maintenance",
      eligibility: [
        "Permanent resident of Uttar Pradesh",
        "Annual family income: General/OBC ≤ ₹2,00,000; SC/ST ≤ ₹2,50,000",
        "Enrolled in university or institute affiliated with UP state bodies"
      ],
      documents: [
        { name: "Income Certificate (Online Verified)", required: true, purpose: "UP eDistrict portal income verification", key: "incomeCert" },
        { name: "Caste Certificate", required: true, purpose: "UP eDistrict caste document", key: "casteCert" },
        { name: "Domicile / Niwas Praman Patra", required: true, purpose: "UP residency certificate", key: "domicile" },
        { name: "Fee Receipt & College Bonafide", required: true, purpose: "Fee reimbursement determination", key: "marksheet" }
      ],
      officialLink: "https://scholarship.up.gov.in",
      source: "UP Social Welfare Department (scholarship.up.gov.in)",
      lastChecked: "2026-11-24",
      tags: ["Uttar Pradesh", "Post-Matric", "Fee Reimbursement"]
    },

    // 5. WEST BENGAL
    {
      id: "st_wb1",
      name: "Swami Vivekananda Merit-cum-Means (SVMCM) Scholarship (West Bengal)",
      shortSummary: "Prestigious West Bengal state scholarship for meritorious students from economically weaker sections.",
      type: "State Government",
      category: ["All"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "West Bengal",
      deadline: "2027-01-31",
      amount: "₹1,000 to ₹5,000 per month depending on degree and course stream",
      eligibility: [
        "Domicile resident of West Bengal",
        "Minimum 60% marks in qualifying Board/University exam",
        "Annual family income not exceeding ₹2,50,000",
        "Enrolled in regular courses in colleges in West Bengal"
      ],
      documents: [
        { name: "Income Certificate (BDO/SDO issued)", required: true, purpose: "Income verification certificate", key: "incomeCert" },
        { name: "Previous Exam Marksheet", required: true, purpose: "Minimum 60% marks verification", key: "marksheet" },
        { name: "Domicile / Madhyamik Admit Card", required: true, purpose: "West Bengal residency proof", key: "domicile" },
        { name: "Bank Passbook (First Page)", required: true, purpose: "Account number & IFSC for transfer", key: "bankPassbook" }
      ],
      officialLink: "https://svmcm.wbhed.gov.in",
      source: "WB Higher Education Department (svmcm.wbhed.gov.in)",
      lastChecked: "2026-11-21",
      tags: ["West Bengal", "SVMCM", "Merit", "State"]
    },
    {
      id: "st_wb2",
      name: "Medhashree Scholarship for Other Backward Classes (West Bengal)",
      shortSummary: "West Bengal state assistance scheme for OBC students pursuing post-matric courses through Oasis portal.",
      type: "State Government",
      category: ["OBC"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "West Bengal",
      deadline: "2027-02-10",
      amount: "Up to ₹8,000 annually towards education expenses",
      eligibility: [
        "OBC student resident of West Bengal",
        "Annual family income ≤ ₹2,50,000",
        "Not receiving any other Central/State scholarship"
      ],
      documents: [
        { name: "Income Certificate", required: true, purpose: "Family income documentation", key: "incomeCert" },
        { name: "OBC Certificate", required: true, purpose: "Proof of OBC category", key: "casteCert" },
        { name: "Marksheet Copy", required: true, purpose: "Academic record", key: "marksheet" }
      ],
      officialLink: "https://oasis.gov.in",
      source: "Oasis Portal (oasis.gov.in)",
      lastChecked: "2026-11-15",
      tags: ["West Bengal", "OBC", "Oasis"]
    },

    // 6. ANDHRA PRADESH
    {
      id: "st_ap1",
      name: "Jagananna Vidya Deevena (RTF) – Andhra Pradesh",
      shortSummary: "Full fee reimbursement directly to the mother's account for students pursuing ITI, Polytechnic, Degree, and PG courses.",
      type: "State Government",
      category: ["SC", "ST", "BC", "EWS"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Andhra Pradesh",
      deadline: "2026-12-30",
      amount: "100% total college fee reimbursement credited in quarterly tranches",
      eligibility: [
        "Domicile of Andhra Pradesh state",
        "Total family income ≤ ₹2,50,000 per year (or rice card holder)",
        "Minimum 75% attendance in the current academic semester",
        "Family landholding ≤ 10 acres wetland or 25 acres dry land"
      ],
      documents: [
        { name: "Rice Card / Income Certificate", required: true, purpose: "Family economic status verification", key: "incomeCert" },
        { name: "Integrated Caste Certificate", required: true, purpose: "SC/ST/BC category verification", key: "casteCert" },
        { name: "Attendance Certificate (75%+)", required: true, purpose: "College attendance verification", key: "marksheet" },
        { name: "Mother's Aadhaar-linked Bank Passbook", required: true, purpose: "Disbursement to mother's account", key: "bankPassbook" }
      ],
      officialLink: "https://jaganannavidyadeevena.ap.gov.in",
      source: "AP Social Welfare & Higher Education Dept",
      lastChecked: "2026-11-23",
      tags: ["Andhra Pradesh", "Fee Reimbursement", "Vidya Deevena"]
    },

    // 7. TELANGANA
    {
      id: "st_ts1",
      name: "Telangana ePASS Post-Matric Scholarship Scheme",
      shortSummary: "Fee reimbursement and maintenance allowance for Telangana students studying intermediate to PG courses.",
      type: "State Government",
      category: ["SC", "ST", "BC", "EBC"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Telangana",
      deadline: "2027-01-25",
      amount: "Full tuition reimbursement + up to ₹20,000/year hostel mess charges",
      eligibility: [
        "Telangana state resident",
        "Family income ≤ ₹2,00,000 (urban) / ₹1,50,000 (rural) for SC/ST; ≤ ₹1,50,000 for BC/EBC",
        "Minimum 75% attendance in college"
      ],
      documents: [
        { name: "MeeSeva Income Certificate", required: true, purpose: "Digital MeeSeva income certificate", key: "incomeCert" },
        { name: "MeeSeva Caste Certificate", required: true, purpose: "Digital caste verification", key: "casteCert" },
        { name: "Bonafide & Attendance Certificate", required: true, purpose: "College bonafide", key: "marksheet" },
        { name: "Bank Passbook Copy", required: true, purpose: "Aadhaar seeded bank account", key: "bankPassbook" }
      ],
      officialLink: "https://telanganaepass.cgg.gov.in",
      source: "Telangana ePASS (telanganaepass.cgg.gov.in)",
      lastChecked: "2026-11-24",
      tags: ["Telangana", "ePASS", "State"]
    },

    // 8. GUJARAT
    {
      id: "st_gj1",
      name: "Mukhyamantri Yuva Swavalamban Yojana (MYSY) – Gujarat",
      shortSummary: "Financial scholarship for higher education to meritorious students of Gujarat regardless of category.",
      type: "State Government",
      category: ["All", "General", "OBC", "SC", "ST"],
      educationLevel: ["Undergraduate", "Diploma"],
      state: "Gujarat",
      deadline: "2027-01-10",
      amount: "Up to 50% tuition fees (maximum ₹2,00,000/year for medical, ₹50,000 for engineering)",
      eligibility: [
        "Permanent resident of Gujarat",
        "Secured 80+ percentile in 10th/12th exams",
        "Annual family income not exceeding ₹6,00,000"
      ],
      documents: [
        { name: "Income Certificate", required: true, purpose: "Income certificate by Mamlatdar/TDO", key: "incomeCert" },
        { name: "Class 10/12 Marksheet", required: true, purpose: "80 percentile verification", key: "marksheet" },
        { name: "Admission Fee Receipt", required: true, purpose: "Fee reimbursement calculation", key: "marksheet" },
        { name: "Bank Account Passbook", required: true, purpose: "DBT transfer", key: "bankPassbook" }
      ],
      officialLink: "https://mysy.guj.nic.in",
      source: "MYSY Portal (mysy.guj.nic.in)",
      lastChecked: "2026-11-19",
      tags: ["Gujarat", "MYSY", "Merit", "State"]
    },

    // 9. MADHYA PRADESH
    {
      id: "st_mp1",
      name: "Mukhyamantri Medhavi Vidyarthi Yojana (MMVY) – Madhya Pradesh",
      shortSummary: "Madhya Pradesh Government bears the complete fee of bright students admitted into medical, engineering, or law institutes.",
      type: "State Government",
      category: ["All"],
      educationLevel: ["Undergraduate"],
      state: "Madhya Pradesh",
      deadline: "2027-01-20",
      amount: "100% tuition and course fees paid directly to the institution",
      eligibility: [
        "MP domicile student",
        "70%+ marks in MP Board 12th exam OR 85%+ in CBSE/ICSE Board",
        "Family income under ₹6,00,000 per year",
        "Admitted through national competitive exams (JEE, NEET, CLAT, etc.)"
      ],
      documents: [
        { name: "MP Domicile Certificate", required: true, purpose: "Residency proof in MP", key: "domicile" },
        { name: "Income Certificate", required: true, purpose: "Annual income under ₹6 Lakhs", key: "incomeCert" },
        { name: "Class 12th Marksheet", required: true, purpose: "70%/85% threshold verification", key: "marksheet" },
        { name: "Competitive Exam Scorecard", required: true, purpose: "Entrance merit check", key: "marksheet" }
      ],
      officialLink: "https://scholarshipportal.mp.nic.in",
      source: "MP State Scholarship Portal 2.0",
      lastChecked: "2026-11-22",
      tags: ["Madhya Pradesh", "MMVY", "Merit"]
    },

    // 10. BIHAR
    {
      id: "st_br1",
      name: "Bihar Post-Matric Scholarship (BC/EBC/SC/ST) – PMS Online",
      shortSummary: "State scholarship covering institutional fees and allowance for backward class and Dalit students in Bihar.",
      type: "State Government",
      category: ["SC", "ST", "OBC"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Bihar",
      deadline: "2026-12-31",
      amount: "Tuition fee reimbursement up to ₹15,000/year plus maintenance stipend",
      eligibility: [
        "Permanent resident of Bihar",
        "Belongs to SC, ST, BC, or EBC categories",
        "Family income ≤ ₹3,00,000 per annum",
        "Course approved by State Government or Central regulatory bodies"
      ],
      documents: [
        { name: "Income Certificate (CO / SDO issued)", required: true, purpose: "Revenue income proof", key: "incomeCert" },
        { name: "Caste Certificate", required: true, purpose: "Digital caste verification", key: "casteCert" },
        { name: "Residential Certificate (Awasiya)", required: true, purpose: "Bihar residency check", key: "domicile" },
        { name: "College Bonafide & Fee Structure", required: true, purpose: "Fee reimbursement basis", key: "marksheet" }
      ],
      officialLink: "https://pmsonline.bih.nic.in",
      source: "Bihar PMS Online Portal (pmsonline.bih.nic.in)",
      lastChecked: "2026-11-23",
      tags: ["Bihar", "PMS", "State"]
    },

    // 11. KERALA
    {
      id: "st_kl1",
      name: "e-Grantz 3.0 Post-Matric Educational Assistance (Kerala)",
      shortSummary: "Complete educational scholarship covering tuition, exam fees, and boarding grants for SC/ST/OEC/OBC students.",
      type: "State Government",
      category: ["SC", "ST", "OBC"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Kerala",
      deadline: "2027-01-31",
      amount: "100% tuition fee waiver + up to ₹4,500/month pocket money and boarding grant",
      eligibility: [
        "Kerala state domicile",
        "SC/ST students: No income limit; OBC/OEC: Income up to ₹1,00,000 to ₹2,50,000",
        "Enrolled in degree or post-graduate courses recognized by Kerala universities"
      ],
      documents: [
        { name: "Caste Certificate", required: true, purpose: "Akshaya/e-District caste document", key: "casteCert" },
        { name: "Income Certificate", required: true, purpose: "Family income verification", key: "incomeCert" },
        { name: "Kerala Nativity/Domicile Certificate", required: true, purpose: "Residency check", key: "domicile" },
        { name: "Bank Passbook Copy", required: true, purpose: "Direct Benefit Transfer", key: "bankPassbook" }
      ],
      officialLink: "https://egrantz.kerala.gov.in",
      source: "Kerala SC/ST Development Dept (egrantz.kerala.gov.in)",
      lastChecked: "2026-11-20",
      tags: ["Kerala", "e-Grantz", "State"]
    },

    // 12. RAJASTHAN
    {
      id: "st_rj1",
      name: "Chief Minister Higher Education Scholarship (Rajasthan)",
      shortSummary: "Rajasthan Government assistance scheme for meritorious students from low-income families enrolled in colleges.",
      type: "State Government",
      category: ["All"],
      educationLevel: ["Undergraduate"],
      state: "Rajasthan",
      deadline: "2027-01-15",
      amount: "₹500 per month (₹5,000 per year) for a maximum of 5 years",
      eligibility: [
        "Bonafide resident of Rajasthan",
        "Minimum 60% marks in Class 12th Board examination",
        "Family income ≤ ₹2,50,000 per year",
        "Enrolled as regular student in recognized colleges in Rajasthan"
      ],
      documents: [
        { name: "Jan Aadhaar Card", required: true, purpose: "Rajasthan citizen registry identity", key: "domicile" },
        { name: "Class 12th Marksheet", required: true, purpose: "60% merit check", key: "marksheet" },
        { name: "Income Certificate", required: true, purpose: "Income verification", key: "incomeCert" }
      ],
      officialLink: "https://hte.rajasthan.gov.in",
      source: "Rajasthan Higher Technical Education (hte.rajasthan.gov.in)",
      lastChecked: "2026-11-18",
      tags: ["Rajasthan", "Merit", "State"]
    },

    // 13. ODISHA
    {
      id: "st_od1",
      name: "Odisha State Scholarship Portal – e-Medhabruti (Higher Education)",
      shortSummary: "Merit-based scholarship scheme for undergraduate and postgraduate students in general, technical, and professional courses.",
      type: "State Government",
      category: ["All"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "Odisha",
      deadline: "2026-12-31",
      amount: "₹10,000/year for Degree; ₹20,000/year for Technical & Professional courses",
      eligibility: [
        "Permanent resident of Odisha",
        "Minimum 60% marks in the qualifying Class 12 / Degree exam",
        "Annual family income not exceeding ₹6,00,000 from all sources"
      ],
      documents: [
        { name: "Resident Certificate", required: true, purpose: "Odisha domicile verification", key: "domicile" },
        { name: "Income Certificate", required: true, purpose: "Tahsildar income certificate", key: "incomeCert" },
        { name: "Previous Qualifying Marksheet", required: true, purpose: "60% threshold check", key: "marksheet" }
      ],
      officialLink: "https://scholarship.odisha.gov.in",
      source: "Odisha State Scholarship Portal (scholarship.odisha.gov.in)",
      lastChecked: "2026-11-21",
      tags: ["Odisha", "e-Medhabruti", "State"]
    },

    // 14. PUNJAB
    {
      id: "st_pb1",
      name: "Dr. B.R. Ambedkar Post-Matric SC Scholarship (Punjab)",
      shortSummary: "Fee reimbursement and maintenance scholarship for SC students studying in colleges and universities in Punjab.",
      type: "State Government",
      category: ["SC"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Punjab",
      deadline: "2027-01-20",
      amount: "100% compulsory non-refundable fees reimbursed + maintenance allowance",
      eligibility: [
        "Punjab domicile certificate holder",
        "Belongs to Scheduled Caste (SC) category",
        "Family income ≤ ₹2,50,000 per annum"
      ],
      documents: [
        { name: "Punjab Residence Certificate", required: true, purpose: "State domicile proof", key: "domicile" },
        { name: "SC Caste Certificate", required: true, purpose: "Caste verification", key: "casteCert" },
        { name: "Income Certificate", required: true, purpose: "Revenue authority income certificate", key: "incomeCert" }
      ],
      officialLink: "https://scholarships.punjab.gov.in",
      source: "Punjab State Scholarship Portal",
      lastChecked: "2026-11-19",
      tags: ["Punjab", "SC", "Post-Matric"]
    },

    // 15. HARYANA
    {
      id: "st_hr1",
      name: "Har-Chhatravratti Post-Matric Scholarship Scheme (Haryana)",
      shortSummary: "Centralized Haryana portal scholarship for SC/BC and meritorious students studying in higher education institutions.",
      type: "State Government",
      category: ["SC", "OBC"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "Haryana",
      deadline: "2027-01-15",
      amount: "Full fee concession + up to ₹1,200/month stipend",
      eligibility: [
        "Haryana Parivar Pehchan Patra (PPP) Family ID holder",
        "Annual family income verified through PPP ≤ ₹2,50,000",
        "Enrolled in recognized undergraduate or postgraduate college"
      ],
      documents: [
        { name: "Parivar Pehchan Patra (PPP)", required: true, purpose: "Haryana Family ID verification", key: "domicile" },
        { name: "Caste Certificate", required: true, purpose: "SC/BC certificate", key: "casteCert" },
        { name: "Aadhaar Card", required: true, purpose: "Identity and DBT", key: "bankPassbook" }
      ],
      officialLink: "https://harchhatravratti.highereduhry.ac.in",
      source: "Har-Chhatravratti Portal (highereduhry.ac.in)",
      lastChecked: "2026-11-22",
      tags: ["Haryana", "PPP", "State"]
    },

    // 16. ASSAM
    {
      id: "st_as1",
      name: "Pragyan Bharati Scheme (Assam)",
      shortSummary: "Free admission and textbook grant for college students across Assam from families with low annual income.",
      type: "State Government",
      category: ["All"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "Assam",
      deadline: "2026-12-28",
      amount: "Zero college admission fee + ₹1,000 to ₹2,000 textbook incentive",
      eligibility: [
        "Permanent resident of Assam",
        "Family income less than ₹2,00,000 per year",
        "Minimum 75% attendance in previous class"
      ],
      documents: [
        { name: "Income Certificate (Circle Officer issued)", required: true, purpose: "Income verification", key: "incomeCert" },
        { name: "Assam PRC (Permanent Resident Certificate)", required: true, purpose: "Domicile verification", key: "domicile" },
        { name: "Marksheet & College ID", required: true, purpose: "Course enrollment proof", key: "marksheet" }
      ],
      officialLink: "https://directorateofhighereducation.assam.gov.in",
      source: "Assam Directorate of Higher Education",
      lastChecked: "2026-11-17",
      tags: ["Assam", "Pragyan Bharati", "Free Admission"]
    },

    // 17. JHARKHAND
    {
      id: "st_jh1",
      name: "e-Kalyan Post-Matric Scholarship (Jharkhand)",
      shortSummary: "Financial scholarship for SC, ST, and BC students studying in college courses within and outside Jharkhand.",
      type: "State Government",
      category: ["SC", "ST", "OBC"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Jharkhand",
      deadline: "2027-01-30",
      amount: "Full institutional fee reimbursement + monthly boarding charges",
      eligibility: [
        "Jharkhand state domicile",
        "SC/ST income ≤ ₹2,50,000; BC category income ≤ ₹1,50,000",
        "Enrolled in post-matric courses in recognized institutions"
      ],
      documents: [
        { name: "Residential Certificate (Anchal/SDO level)", required: true, purpose: "Residency proof", key: "domicile" },
        { name: "Caste Certificate", required: true, purpose: "SC/ST/BC proof", key: "casteCert" },
        { name: "Income Certificate", required: true, purpose: "Valid income proof", key: "incomeCert" }
      ],
      officialLink: "https://ekalyan.cgg.gov.in",
      source: "Jharkhand e-Kalyan Portal (ekalyan.cgg.gov.in)",
      lastChecked: "2026-11-21",
      tags: ["Jharkhand", "e-Kalyan", "State"]
    },

    // 18. CHHATTISGARH
    {
      id: "st_cg1",
      name: "Chhattisgarh State Post-Matric Scholarship for SC/ST/OBC",
      shortSummary: "Tuition fee waiver and maintenance allowance for tribal, dalit, and backward students across Chhattisgarh.",
      type: "State Government",
      category: ["SC", "ST", "OBC"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Chhattisgarh",
      deadline: "2027-01-15",
      amount: "Full non-refundable fee reimbursement + annual maintenance stipend",
      eligibility: [
        "Permanent resident of Chhattisgarh",
        "Family income ≤ ₹2,50,000 for SC/ST; ≤ ₹1,00,000 for OBC",
        "Enrolled in recognized colleges and universities"
      ],
      documents: [
        { name: "Niwas Praman Patra", required: true, purpose: "Residency certificate", key: "domicile" },
        { name: "Caste Certificate", required: true, purpose: "Caste verification", key: "casteCert" },
        { name: "Aay Praman Patra", required: true, purpose: "Income proof", key: "incomeCert" }
      ],
      officialLink: "https://postmatric-scholarship.cg.nic.in",
      source: "CG Post-Matric Portal (cg.nic.in)",
      lastChecked: "2026-11-18",
      tags: ["Chhattisgarh", "Tribal", "Post-Matric"]
    },

    // 19. HIMACHAL PRADESH
    {
      id: "st_hp1",
      name: "Kalpana Chawla Chhatravriti Yojana (Himachal Pradesh)",
      shortSummary: "Merit scholarship for top female students of Himachal Pradesh pursuing collegiate and technical degrees.",
      type: "State Government",
      category: ["All"],
      educationLevel: ["Undergraduate", "Diploma"],
      state: "Himachal Pradesh",
      deadline: "2026-12-31",
      amount: "₹15,000 per annum throughout the duration of the degree course",
      eligibility: [
        "Bonafide female resident of Himachal Pradesh",
        "Top merit in 10+2 examinations conducted by HP Board of School Education",
        "Pursuing regular undergraduate, diploma, or professional course"
      ],
      documents: [
        { name: "Bonafide Himachali Certificate", required: true, purpose: "Residency verification", key: "domicile" },
        { name: "Class 12th Board Marksheet", required: true, purpose: "Merit check", key: "marksheet" },
        { name: "College Bonafide Certificate", required: true, purpose: "Enrollment check", key: "marksheet" }
      ],
      officialLink: "https://hpepass.cgg.gov.in",
      source: "HP ePASS Portal (hpepass.cgg.gov.in)",
      lastChecked: "2026-11-19",
      tags: ["Himachal Pradesh", "Girls", "Merit"]
    },

    // 20. UTTARAKHAND
    {
      id: "st_uk1",
      name: "Uttarakhand Post-Matric Scholarship for SC/ST/OBC Students",
      shortSummary: "State fee support and boarding assistance for backward class students in colleges and universities.",
      type: "State Government",
      category: ["SC", "ST", "OBC"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "Uttarakhand",
      deadline: "2027-01-20",
      amount: "Full tuition reimbursement + up to ₹1,500/month allowance",
      eligibility: [
        "Uttarakhand domicile certificate",
        "Family income ≤ ₹2,50,000 for SC/ST; ≤ ₹1,00,000 for OBC",
        "Studying in government or recognized private institutions"
      ],
      documents: [
        { name: "Uttarakhand Domicile Certificate", required: true, purpose: "Residency check", key: "domicile" },
        { name: "Caste Certificate", required: true, purpose: "SC/ST/OBC certificate", key: "casteCert" },
        { name: "Income Certificate", required: true, purpose: "Income proof", key: "incomeCert" }
      ],
      officialLink: "https://scholarships.gov.in",
      source: "NSP / Uttarakhand Social Welfare",
      lastChecked: "2026-11-20",
      tags: ["Uttarakhand", "Post-Matric", "State"]
    },

    // 21. GOA
    {
      id: "st_ga1",
      name: "Goa Government Bursary Scheme for Higher Education",
      shortSummary: "Financial grant for Goa students pursuing undergraduate and postgraduate studies across recognized streams.",
      type: "State Government",
      category: ["All"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "Goa",
      deadline: "2027-01-31",
      amount: "Up to ₹40,000 per year towards tuition and examination fees",
      eligibility: [
        "Resident of Goa for minimum 10 years",
        "Family income not exceeding ₹5,00,000 per year",
        "Minimum 50% marks in the previous qualifying examination"
      ],
      documents: [
        { name: "15-Year Residence / Domicile Certificate", required: true, purpose: "Goa residence verification", key: "domicile" },
        { name: "Income Certificate (Mamlatdar issued)", required: true, purpose: "Income verification", key: "incomeCert" },
        { name: "Previous Exam Marksheet", required: true, purpose: "Academic record", key: "marksheet" }
      ],
      officialLink: "https://dhe.goa.gov.in",
      source: "Directorate of Higher Education Goa",
      lastChecked: "2026-11-21",
      tags: ["Goa", "Bursary", "State"]
    },

    // 22. DELHI (NCT)
    {
      id: "st_dl1",
      name: "Jai Bhim Mukhyamantri Pratibha Vikas Yojana (Delhi)",
      shortSummary: "Full competitive coaching fee and ₹2,500/month stipend for Delhi SC/ST/OBC/EWS students.",
      type: "State Government",
      category: ["SC", "ST", "OBC", "General"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "Delhi",
      deadline: "2027-01-15",
      amount: "100% coaching fees up to ₹1,00,000 + ₹2,500 monthly stipend",
      eligibility: [
        "Resident of Delhi with valid voter ID / ration card",
        "SC, ST, OBC, or General-EWS category",
        "Annual family income ≤ ₹8,00,000",
        "Passed Class 10th and 12th from schools in Delhi"
      ],
      documents: [
        { name: "Delhi Domicile / Electricity Bill", required: true, purpose: "Delhi residency verification", key: "domicile" },
        { name: "Income Certificate (Tehsildar issued)", required: true, purpose: "Income proof", key: "incomeCert" },
        { name: "Caste / EWS Certificate", required: true, purpose: "Category verification", key: "casteCert" }
      ],
      officialLink: "https://edistrict.delhigovt.nic.in",
      source: "Delhi e-District Portal (delhigovt.nic.in)",
      lastChecked: "2026-11-23",
      tags: ["Delhi", "Jai Bhim", "Coaching", "Higher Ed"]
    },

    // 23. JAMMU & KASHMIR
    {
      id: "st_jk1",
      name: "Prime Minister's Special Scholarship Scheme (PMSSS) for J&K and Ladakh",
      shortSummary: "Central initiative providing full tuition waiver and ₹1.0 Lakh/year maintenance for students studying outside J&K.",
      type: "Central Government",
      category: ["All"],
      educationLevel: ["Undergraduate"],
      state: "Jammu and Kashmir",
      deadline: "2026-12-31",
      amount: "Full tuition fee up to ₹3.0 Lakhs + ₹1,00,000/year hostel & maintenance",
      eligibility: [
        "Domicile of Jammu & Kashmir or Ladakh UT",
        "Passed 10+2 from JKBOSE or CBSE schools located in J&K/Ladakh",
        "Family income ≤ ₹8,00,000 per annum",
        "Admitted to supernumerary quota seats through AICTE PMSSS counseling"
      ],
      documents: [
        { name: "J&K Domicile Certificate", required: true, purpose: "State/UT domicile certificate", key: "domicile" },
        { name: "Income Certificate (Tehsildar issued)", required: true, purpose: "Income verification", key: "incomeCert" },
        { name: "10th and 12th Marksheets", required: true, purpose: "JKBOSE/CBSE marks verification", key: "marksheet" },
        { name: "Aadhaar Card Copy", required: true, purpose: "UID verification", key: "bankPassbook" }
      ],
      officialLink: "https://www.aicte-india.org/bureaus/jk-cell",
      source: "AICTE J&K Cell (aicte-india.org)",
      lastChecked: "2026-11-20",
      tags: ["Jammu and Kashmir", "Ladakh", "PMSSS", "AICTE"]
    },

    // 24. TRIPURA
    {
      id: "st_tr1",
      name: "Tripura Post-Matric Scholarship for ST/SC/OBC Students",
      shortSummary: "Financial support covering maintenance costs and tuition fees for students belonging to reserved communities in Tripura.",
      type: "State Government",
      category: ["SC", "ST", "OBC"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Tripura",
      deadline: "2027-01-20",
      amount: "Tuition fee reimbursement + up to ₹1,200/month stipend",
      eligibility: [
        "Permanent resident of Tripura",
        "SC/ST income ≤ ₹2,50,000; OBC income ≤ ₹1,50,000",
        "Regular post-matric student in recognized college"
      ],
      documents: [
        { name: "Permanent Residence Certificate (PRTC)", required: true, purpose: "Tripura citizenship proof", key: "domicile" },
        { name: "Caste Certificate", required: true, purpose: "ST/SC/OBC status", key: "casteCert" },
        { name: "Income Certificate", required: true, purpose: "Revenue income proof", key: "incomeCert" }
      ],
      officialLink: "https://scholarships.gov.in",
      source: "NSP / Tripura Tribal Welfare Dept",
      lastChecked: "2026-11-18",
      tags: ["Tripura", "North East", "Post-Matric"]
    },

    // 25. MEGHALAYA
    {
      id: "st_ml1",
      name: "Meghalaya State Post-Matric Scholarship for Tribal Students",
      shortSummary: "State scholarship for Scheduled Tribe students of Meghalaya pursuing degree and professional education.",
      type: "State Government",
      category: ["ST"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "Meghalaya",
      deadline: "2027-01-25",
      amount: "Full compulsory course fee + maintenance grant",
      eligibility: [
        "Permanent resident of Meghalaya belonging to Khasi, Jaintia, or Garo ST community",
        "Annual family income ≤ ₹2,50,000",
        "Enrolled in university or affiliated college"
      ],
      documents: [
        { name: "ST Certificate (Khasi/Jaintia/Garo)", required: true, purpose: "Tribal certificate", key: "casteCert" },
        { name: "Income Certificate (DC/SDO issued)", required: true, purpose: "Income verification", key: "incomeCert" },
        { name: "Previous Exam Marksheet", required: true, purpose: "Marks qualification", key: "marksheet" }
      ],
      officialLink: "https://megeducation.gov.in",
      source: "Meghalaya Higher & Technical Education",
      lastChecked: "2026-11-19",
      tags: ["Meghalaya", "ST", "Tribal", "North East"]
    },

    // 26. MANIPUR
    {
      id: "st_mn1",
      name: "Manipur Post-Matric Scholarship for ST/SC/OBC",
      shortSummary: "State-assisted scholarship scheme providing fee concessions and living allowances for Manipur students.",
      type: "State Government",
      category: ["SC", "ST", "OBC"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Manipur",
      deadline: "2027-01-31",
      amount: "Course fees + up to ₹1,200 monthly allowance",
      eligibility: [
        "Domicile of Manipur",
        "Family income under ₹2,50,000 per annum",
        "Regular student in recognized university or college"
      ],
      documents: [
        { name: "Permanent Resident Certificate (PRC)", required: true, purpose: "Manipur domicile", key: "domicile" },
        { name: "Tribe / Caste Certificate", required: true, purpose: "Category verification", key: "casteCert" },
        { name: "Income Certificate", required: true, purpose: "Income validation", key: "incomeCert" }
      ],
      officialLink: "https://manipur.gov.in",
      source: "Manipur Directorate of Tribal Affairs",
      lastChecked: "2026-11-20",
      tags: ["Manipur", "North East", "Post-Matric"]
    },

    // 27. NAGALAND
    {
      id: "st_nl1",
      name: "Nagaland Post-Matric Scholarship for Scheduled Tribe Students",
      shortSummary: "Financial assistance provided by the Department of Higher Education Nagaland for indigenous tribal students.",
      type: "State Government",
      category: ["ST"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Nagaland",
      deadline: "2027-01-20",
      amount: "Full tuition reimbursement + hostel maintenance grant",
      eligibility: [
        "Indigenous inhabitant of Nagaland belonging to recognized Naga tribe",
        "Family income ≤ ₹2,50,000 per year",
        "Passed Class 12 / Degree exam from recognized board"
      ],
      documents: [
        { name: "Indigenous Inhabitant Certificate (IIC)", required: true, purpose: "Naga indigenous certification", key: "domicile" },
        { name: "Scheduled Tribe Certificate", required: true, purpose: "ST verification", key: "casteCert" },
        { name: "Income Certificate", required: true, purpose: "DC/ADC issued income certificate", key: "incomeCert" }
      ],
      officialLink: "https://highereducation.nagaland.gov.in",
      source: "Nagaland Higher Education Directorate",
      lastChecked: "2026-11-21",
      tags: ["Nagaland", "ST", "North East"]
    },

    // 28. MIZORAM
    {
      id: "st_mz1",
      name: "Mizoram Post-Matric Scholarship for Tribal Students",
      shortSummary: "Scholarship scheme run by Mizoram Scholarship Board to assist Mizo students in post-matric studies.",
      type: "State Government",
      category: ["ST"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "Mizoram",
      deadline: "2027-01-25",
      amount: "Course fees + living allowance up to ₹1,400/month",
      eligibility: [
        "Permanent resident of Mizoram and indigenous Mizo tribal student",
        "Family income under ₹2,50,000 per annum",
        "Enrolled in regular college course"
      ],
      documents: [
        { name: "Tribal Certificate", required: true, purpose: "Mizo tribal status proof", key: "casteCert" },
        { name: "Income Certificate", required: true, purpose: "Annual income validation", key: "incomeCert" },
        { name: "Marksheet", required: true, purpose: "Academic qualification", key: "marksheet" }
      ],
      officialLink: "https://scholarship.mizoram.gov.in",
      source: "Mizoram Scholarship Board",
      lastChecked: "2026-11-20",
      tags: ["Mizoram", "ST", "North East"]
    },

    // 29. ARUNACHAL PRADESH
    {
      id: "st_ar1",
      name: "Arunachal Pradesh APST Stipend Scheme",
      shortSummary: "Monthly stipend and book allowance for Arunachal Pradesh Scheduled Tribe (APST) students pursuing higher degrees.",
      type: "State Government",
      category: ["ST"],
      educationLevel: ["Undergraduate", "Postgraduate", "Diploma"],
      state: "Arunachal Pradesh",
      deadline: "2027-01-15",
      amount: "₹1,400 to ₹2,000 monthly stipend + annual book grant",
      eligibility: [
        "APST (Arunachal Pradesh Scheduled Tribe) certificate holder",
        "Pursuing regular recognized course in India",
        "Minimum 75% attendance in previous academic session"
      ],
      documents: [
        { name: "APST Certificate", required: true, purpose: "Arunachal tribal verification", key: "casteCert" },
        { name: "Domicile / PRC", required: true, purpose: "Permanent resident certificate", key: "domicile" },
        { name: "Marksheet Copy", required: true, purpose: "Previous examination records", key: "marksheet" }
      ],
      officialLink: "https://apdhte.nic.in",
      source: "Arunachal Pradesh Directorate of Higher Education",
      lastChecked: "2026-11-19",
      tags: ["Arunachal Pradesh", "APST", "North East"]
    },

    // 30. SIKKIM
    {
      id: "st_sk1",
      name: "Sikkim State Post-Matric Scholarship Scheme",
      shortSummary: "State scholarship covering tuition fees and hostel allowances for students of Sikkim studying across India.",
      type: "State Government",
      category: ["SC", "ST", "OBC"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "Sikkim",
      deadline: "2027-01-20",
      amount: "Full tuition reimbursement + up to ₹1,500/month stipend",
      eligibility: [
        "Sikkim Certificate of Identification (COI) / Domicile holder",
        "Family income ≤ ₹2,50,000 per annum",
        "Enrolled in recognized undergraduate or post-graduate program"
      ],
      documents: [
        { name: "Certificate of Identification (COI)", required: true, purpose: "Sikkim residency proof", key: "domicile" },
        { name: "Income Certificate", required: true, purpose: "BDO/Sub-Divisional Magistrate income proof", key: "incomeCert" },
        { name: "Caste Certificate", required: true, purpose: "Category verification", key: "casteCert" }
      ],
      officialLink: "https://sikkim.gov.in",
      source: "Sikkim Social Welfare Department",
      lastChecked: "2026-11-20",
      tags: ["Sikkim", "Post-Matric", "State"]
    },

    // 31. PUDUCHERRY
    {
      id: "st_py1",
      name: "Perunthalaivar Kamarajar Financial Assistance Scheme (Puducherry)",
      shortSummary: "Tuition fee support for students of Puducherry UT admitted through CENTAC to professional courses.",
      type: "State Government",
      category: ["All"],
      educationLevel: ["Undergraduate"],
      state: "Puducherry",
      deadline: "2027-01-31",
      amount: "Up to ₹25,000 for Engineering; ₹2,25,000 for Medical courses per year",
      eligibility: [
        "Resident of Union Territory of Puducherry for at least 5 years",
        "Admitted through CENTAC to professional colleges in Puducherry",
        "No income limit for government quota CENTAC seats"
      ],
      documents: [
        { name: "Puducherry Residence Certificate", required: true, purpose: "5-year residency proof", key: "domicile" },
        { name: "CENTAC Allotment Order", required: true, purpose: "Merit seat allocation proof", key: "marksheet" },
        { name: "College Fee Receipt", required: true, purpose: "Disbursement verification", key: "marksheet" }
      ],
      officialLink: "https://dhte.py.gov.in",
      source: "Puducherry Directorate of Higher Education",
      lastChecked: "2026-11-22",
      tags: ["Puducherry", "CENTAC", "Professional"]
    },

    // 32. CHANDIGARH
    {
      id: "st_ch1",
      name: "Chandigarh Administration Post-Matric Scholarship for SC/OBC",
      shortSummary: "Financial scholarship for SC and OBC students studying in Chandigarh colleges and universities.",
      type: "State Government",
      category: ["SC", "OBC"],
      educationLevel: ["Undergraduate", "Postgraduate"],
      state: "Chandigarh",
      deadline: "2027-01-15",
      amount: "Full non-refundable fees + monthly maintenance allowance",
      eligibility: [
        "Resident of UT of Chandigarh",
        "SC income ≤ ₹2,50,000; OBC income ≤ ₹1,50,000 per annum",
        "Enrolled in regular courses in colleges in Chandigarh"
      ],
      documents: [
        { name: "Chandigarh Residence Proof", required: true, purpose: "Residency check", key: "domicile" },
        { name: "Caste Certificate", required: true, purpose: "Caste validation", key: "casteCert" },
        { name: "Income Certificate", required: true, purpose: "Income verification", key: "incomeCert" }
      ],
      officialLink: "https://chdeducation.gov.in",
      source: "Chandigarh Education Department",
      lastChecked: "2026-11-20",
      tags: ["Chandigarh", "UT", "Post-Matric"]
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
      description: "Annual merit-based scholarship for top-performing students at Demo Engineering College. Criteria set and published by the Student Welfare Committee.",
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
    },
    {
      id: "cs2",
      name: "Demo College Need-Cum-Merit Support Grant 2026",
      college: "Demo Engineering College",
      createdBy: "u4",
      status: "published",
      description: "Financial assistance grant for undergraduate students demonstrating financial need alongside steady academic attendance and performance.",
      amount: "₹18,000 per semester",
      seats: 5,
      deadline: "2027-01-20",
      criteria: {
        cgpa: { label: "CGPA (Last Semester)", weight: 30 },
        income: { label: "Financial Need (Lower income = higher score)", weight: 45 },
        attendance: { label: "Attendance %", weight: 15 },
        achievements: { label: "Achievements / Extracurricular", weight: 10 }
      },
      applicants: [],
      auditTrail: [
        { action: "Scholarship Created", by: "Dr. Rekha Verma", date: "2026-11-15", detail: "Need-Cum-Merit Support Grant 2026 created" },
        { action: "Criteria Published", by: "Dr. Rekha Verma", date: "2026-11-16", detail: "Weights: CGPA 30%, Income 45%, Attendance 15%, Achievements 10%" }
      ]
    }
  ],

  // ---- NOTICES (College / Admin) ----
  notices: [
    {
      id: "nc1",
      title: "All-India NSP Portal Opens for 2026-27 Sessions",
      body: "The National Scholarship Portal has opened for fresh and renewal applications across all states. Students are advised to verify their Aadhaar bank seeding before applying.",
      source: "National Scholarship Portal (NSP)",
      date: "2026-11-20",
      type: "government",
      pinned: true
    },
    {
      id: "nc2",
      title: "MahaDBT Maharashtra — OBC & EBC Deadline Extended",
      body: "The deadline for Dr. Ambedkar OBC and EBC fee reimbursement on MahaDBT has been extended to January 15, 2027.",
      source: "MahaDBT / College Welfare Cell",
      date: "2026-11-18",
      type: "state",
      pinned: false
    },
    {
      id: "nc3",
      title: "Karnataka SSP e-Attestation Active",
      body: "Karnataka students must complete e-attestation of their marks cards and revenue RD documents before submitting SSP applications.",
      source: "SSP Karnataka / Collegiate Education",
      date: "2026-11-15",
      type: "state",
      pinned: false
    },
    {
      id: "nc4",
      title: "West Bengal SVMCM 2026 Portal Live",
      body: "Swami Vivekananda Merit-cum-Means applications are now open for all regular UG and PG students with 60%+ marks.",
      source: "WB Higher Education Department",
      date: "2026-11-12",
      type: "state",
      pinned: false
    }
  ],

  // ---- OUTDATED REPORTS ----
  outdatedReports: [
    {
      id: "or1", schemeId: "s4", reportedBy: "u3", date: "2026-11-18",
      message: "The deadline shown seems to have been updated on the official KSB portal. Please verify.",
      status: "pending"
    }
  ],

  // ---- FEEDBACK ----
  feedback: []
};

// Helper: get user by credentials
window.APP_DATA.getUserByCredentials = function(email, password) {
  return this.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password) || null;
};

// Helper: get user by id
window.APP_DATA.getUserById = function(id) {
  return this.users.find(u => u.id === id) || null;
};

// Helper: get scheme by id
window.APP_DATA.getSchemeById = function(id) {
  return this.schemes.find(s => s.id === id) || null;
};

// Helper: get schemes by state
window.APP_DATA.getSchemesByState = function(stateName) {
  if (!stateName || stateName === 'All India') return this.schemes;
  return this.schemes.filter(s => s.state === stateName || s.state === 'All India');
};

// Helper: days until deadline
window.APP_DATA.daysUntil = function(dateStr) {
  if (!dateStr) return 999;
  const d = new Date(dateStr);
  const now = new Date();
  now.setHours(0,0,0,0);
  d.setHours(0,0,0,0);
  return Math.ceil((d - now) / (1000 * 60 * 60 * 24));
};

// Helper: save/load college scholarships in localStorage so student applications & faculty updates persist
window.APP_DATA.saveCollegeScholarships = function() {
  try {
    localStorage.setItem('scholarpath_college_scholarships_v1', JSON.stringify(this.collegeScholarships));
  } catch (e) {}
};

window.APP_DATA.loadCollegeScholarships = function() {
  try {
    const raw = localStorage.getItem('scholarpath_college_scholarships_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        this.collegeScholarships = parsed;
      }
    }
  } catch (e) {}
};

window.APP_DATA.loadCollegeScholarships();

console.log(`✅ Loaded ${window.APP_DATA.schemes.length} scholarships across all Indian states and Union Territories.`);
