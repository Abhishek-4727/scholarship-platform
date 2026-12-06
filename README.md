# ScholarPath — Student Scheme & Scholarship Platform

> **⚠️ PROTOTYPE / DEMO** — This is a Design Thinking Lab (DTL) project prototype built for user testing and demonstration. All scheme data, student profiles, and eligibility results are **sample demo content only**. This is not an official government service and does not submit real applications.

**Live Deployment (Vercel):** [https://scholarship-platform-bice.vercel.app](https://scholarship-platform-bice.vercel.app)  
**GitHub Repository:** [https://github.com/Abhishek-4727/scholarship-platform](https://github.com/Abhishek-4727/scholarship-platform)

---

## Overview

ScholarPath is a mobile-first web prototype with a warm light / deep navy dark mode UI that helps:

- **Students** follow a clear **Discover → Check eligibility → Prepare documents → Apply** journey across **38 government schemes** covering **all 28 Indian States & 8 Union Territories**, check non-official likely eligibility, track document readiness, and reach official application portals.
- **Faculty / Scholarship Coordinators** manage college scholarship selection fairly and transparently with published criteria, weighted score breakdowns, written selection reasons, and an audit trail.
- **Admins** manage scheme listings, official links, last-checked dates, outdated-information reports, college notices, and platform audit logs.

Built for the **Design Thinking Lab** project using HTML5, Tailwind CSS (CDN), custom CSS design tokens, Vanilla ES6+ JavaScript, and **Supabase Auth & Database** — no build step required.

---

## Quick Start

### Option 1 — Live Web App
Open the deployed site directly: [https://scholarship-platform-bice.vercel.app](https://scholarship-platform-bice.vercel.app)

### Option 2 — Local HTTP Server (Recommended for Local OAuth Testing)

```bash
# Clone the repository
git clone https://github.com/Abhishek-4727/scholarship-platform.git
cd scholarship-platform

# Serve locally on port 8080 (Python 3)
python -m http.server 8080

# Open in browser:
# http://localhost:8080
```

> **Note:** Use `http://localhost:8080` rather than `file://` if testing Google Sign-In locally, as OAuth redirects require HTTP/HTTPS origins.

---

## Sign-In Options & Demo Accounts

- **Google Sign-In:** Live OAuth powered by Supabase Auth (`Continue with Google` on the landing and login pages).
- **Demo Role Accounts (Sample Data Only):**

| Role | Email | Password |
|------|-------|----------|
| Student (Priya Sharma) | `priya@demo.test` | `demo123` |
| Student (Arjun Mehta) | `arjun@demo.test` | `demo123` |
| Student (Fatima Khan) | `fatima@demo.test` | `demo123` |
| Faculty / Coordinator | `faculty@demo.test` | `demo123` |
| Admin | `admin@demo.test` | `admin123` |

All demo accounts use fictional names and test email addresses.

---

## Project Structure

```text
scholarship-platform/
├── index.html                  # App entry point, Tailwind theme config & script loader
├── supabase-schema.sql         # Supabase SQL schema for tables & Row Level Security (RLS)
├── .nojekyll                   # Static asset serving flag
├── .github/workflows/deploy.yml# Optional GitHub Pages workflow
├── css/
│   └── style.css               # Warm light & dark mode CSS tokens, cards, chips, buttons
├── js/
│   ├── data.js                 # 38 schemes across Central Govt & all 36 Indian States/UTs
│   ├── core.js                 # AppState router, ThemeManager (light/dark), icons, badges
│   ├── supabase.js             # Supabase client, Google OAuth, callback & sign-out handling
│   ├── shell.js                # Role-separated navigation shell (sidebar + mobile bottom bar)
│   ├── pages-public.js         # Landing page, 4-step preview, Google & demo role sign-in
│   ├── pages-student.js        # Discovery dashboard, chips, directory, eligibility, checklist
│   ├── pages-faculty.js        # Criteria setup, ranked applicant review, written-reason modal
│   ├── pages-admin.js          # Admin overview, schemes, users, reports, audit, feedback form
│   └── handlers.js             # Search/chip filters, save/reminder toggles, faculty & feedback actions
├── assets/                     # Static assets directory
├── README.md
└── .gitignore
```

---

## Features by Role

### Student
- **Discovery Dashboard:** Visible **Discover → Check eligibility → Prepare documents → Apply** progress path, live scholarship search, quick filter chips (`All`, `My State`, `Closing Soon`, `Central Govt`, `State Govt`, `SC`, `OBC`, `ST`, `Saved`), KPI summary cards, and verified notices.
- **Scholarship Directory & Cards:** Search and filter by category, education level, and all 36 States & UTs; cards include deadline status badges, save bookmark, opt-in reminder bell, key criteria, official source, and last-checked date.
- **Guided Eligibility Check:** Short profile-based check returning **Likely match**, **Check these criteria**, or **May not match** with per-criterion explanations and a clear guidance-only disclaimer.
- **Document Checklist & Apply Guide:** Scheme-specific required/optional document list, readiness progress bar, simulated upload demo, privacy/consent disclosure, and external handoff to official government portals.
- **Saved Schemes, Reminders & Notifications:** Bookmark schemes, toggle opt-in deadline reminders, track preparation status, and view college selection updates.
- **Profile & Consent:** View student details and sharing consent preferences.

### Faculty / Scholarship Coordinator
- **Criteria & Weights Setup:** Create college scholarships and publish weighted criteria (CGPA, financial need, attendance, achievements) before reviewing applicants.
- **Explainable Ranked Applicant Review:** View ranked applicants with per-criterion score bars, consent indicators, and submitted document status.
- **Selection & Audit Trail:** Shortlist, decline, or select students with a **mandatory written reason** recorded in the audit log and sent as an in-app demo notification. Cannot edit student profiles.

### Admin
- **Platform Overview & Supabase Status:** Manage scheme listings, official links, source labels, last-checked dates, college notices, and demo user roles.
- **Outdated Information Reports:** Review and triage student-submitted flags for outdated scheme info.
- **Audit Trail:** View all recorded selection and criteria actions across scholarships.

---

## UI & Accessibility Highlights

- **Warm Light & Dark Mode Toggle:** Accessible theme switch (`Light` / `Dark`) in the header persisted via `localStorage` (`scholarpath_theme`), pairing a warm alabaster background (`#FAF7F2`) and deep navy typography (`#0F1E36`) with saffron (`#D97706`) and forest green (`#15803D`) accents in light mode, and a high-contrast deep navy palette (`#0B1324`) in dark mode.
- **Mobile-First Responsive Layout:** Desktop sidebar navigation + mobile bottom navigation bar with safe-area support.
- **Accessibility:** Keyboard-friendly controls, visible focus rings, `aria-live` route announcements, and plain-language disclaimers.

---

## Supabase & Google OAuth Setup

### 1. Client Configuration
The frontend connects using the Supabase project URL and **publishable** key in `js/supabase.js` (no `service_role` or secret keys are ever stored in client code):
- **Project URL:** `https://irsarlqrivvgjnyszuqw.supabase.co`
- **Key Type:** Publishable (`sb_publishable_...`)

### 2. SQL Schema (`supabase-schema.sql`)
Run `supabase-schema.sql` in your Supabase **SQL Editor** to provision tables (`schemes`, `college_scholarships`, `student_applications`, `profiles`, `outdated_reports`, `feedback`) with Row Level Security (RLS) policies.

### 3. Google OAuth & Redirect URLs
In **Google Cloud Console** (Web OAuth 2.0 Client ID):
- **Authorized JavaScript origins:**
  - `https://scholarship-platform-bice.vercel.app`
  - `http://localhost:8080`
- **Authorized redirect URIs:**
  - `https://irsarlqrivvgjnyszuqw.supabase.co/auth/v1/callback`

In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL:** `https://scholarship-platform-bice.vercel.app`
- **Redirect URLs:**
  - `https://scholarship-platform-bice.vercel.app/`
  - `https://scholarship-platform-bice.vercel.app/*`
  - `http://localhost:8080/`
  - `http://localhost:8080/*`

---

## Deployment (Vercel)

1. Import `Abhishek-4727/scholarship-platform` in Vercel (**Framework Preset:** `Other`, Root `./`, no build command).
2. Deployments update automatically on push to `main`.
3. No Vercel environment secrets are required for this static prototype.

**Live URL:** [https://scholarship-platform-bice.vercel.app](https://scholarship-platform-bice.vercel.app)

---

## User Testing Scenarios & Limitations

### Suggested Test Tasks
- **Students:** Find a relevant scheme, check likely eligibility, identify required documents, locate the official application link, and save or set a deadline reminder.
- **Faculty:** Review published criteria weights, inspect ranked applicants, shortlist an applicant, and select a student with a written reason.
- **Feedback:** Use the **Testing Feedback Form** in the sidebar. Findings are prototype feedback, not proof of live service validation.

### What This Prototype Does NOT Do
- ❌ Does **not** submit applications to government portals
- ❌ Does **not** store real personal identifiers or uploaded documents
- ❌ Does **not** send real email/SMS reminders
- ❌ Does **not** make official eligibility determinations

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Markup | HTML5 |
| Styling | Tailwind CSS (CDN, `darkMode: 'class'`) + CSS variables (`css/style.css`) |
| Logic | Vanilla JavaScript (ES6+) |
| Auth & DB | Supabase (`@supabase/supabase-js@2` CDN) + Google OAuth |
| Fonts | Plus Jakarta Sans & Inter (Google Fonts CDN) |
| Hosting | Vercel (static root deployment) |

---

*ScholarPath DTL Prototype · Not an official government service · All content is sample demo data*
