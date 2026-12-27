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

### Option 2 — Local Development Server (AI Backend + Google OAuth)

```bash
# Clone the repository
git clone https://github.com/Abhishek-4727/scholarship-platform.git
cd scholarship-platform

# Create local environment file from example (do NOT commit .env)
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_actual_key

# Run local static + serverless /api/chat server on port 8080 (Node.js 18+)
node dev-server.js

# Open in browser:
# http://localhost:8080
```

> **Note:** Use `http://localhost:8080` rather than `file://` if testing Google Sign-In or Sathi AI locally, as OAuth redirects and `/api/chat` require HTTP/HTTPS origins. If you do not need live AI responses, `python -m http.server 8080` still runs the full prototype UI and Sathi displays matching scholarship cards in fallback mode.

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
├── api/
│   ├── _sathi-core.js          # Server-side Supabase retrieval, deterministic eligibility & safety guards
│   └── chat.js                 # Vercel Serverless /api/chat endpoint (Google Gemini + rate limiting)
├── dev-server.js               # Local Node.js dev server serving static files + /api/chat
├── .env.example                # Environment variable template (never commit real keys)
├── vercel.json                 # Vercel serverless function & security header configuration
├── index.html                  # App entry point, Tailwind theme config & script loader
├── supabase-schema.sql         # Supabase SQL schema, migrations & strict RLS policies
├── supabase-seed.sql           # Idempotent SQL seed for all 38 schemes + college scholarships
├── .nojekyll                   # Static asset serving flag
├── .github/workflows/deploy.yml# Optional GitHub Pages workflow
├── css/
│   └── style.css               # Warm light & dark mode CSS tokens, cards, chips, buttons
├── js/
│   ├── data.js                 # 38 schemes across Central Govt & all 36 Indian States/UTs
│   ├── core.js                 # AppState router, shared eligibility engine, ThemeManager, icons
│   ├── supabase.js             # Supabase client, Google OAuth, admin CRUD sync & profile consent
│   ├── shell.js                # Role-separated navigation shell (sidebar + mobile bottom bar)
│   ├── pages-public.js         # Landing page, 4-step preview, Google & demo role sign-in
│   ├── pages-student.js        # Discovery dashboard, chips, directory, eligibility, checklist
│   ├── pages-faculty.js        # Criteria setup, ranked applicant review, written selection/rejection reasons
│   ├── pages-admin.js          # Admin overview, scheme editor/Supabase sync, users, reports, audit
│   ├── sathi.js                # Floating Sathi AI widget (consent, typing indicator, interactive cards)
│   └── handlers.js             # Search/chip filters, save/reminder toggles, faculty & admin actions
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

### 2. SQL Schema & Seed (`supabase-schema.sql` + `supabase-seed.sql`)
1. Open your Supabase **SQL Editor → New Query**, paste **`supabase-schema.sql`**, and click **Run** (creates/upgrades `schemes`, `college_scholarships`, `student_applications`, `profiles`, `outdated_reports`, `feedback`, full-text search indexes, and role-scoped RLS policies).
2. Open a new query, paste **`supabase-seed.sql`**, and click **Run** to populate all 38 Central/State schemes and 2 college scholarships so Sathi AI queries live Supabase records dynamically.

### 3. Sathi AI & Environment Variables (Gemini API Key)

#### How to obtain a Google Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com/apikey) and sign in with your Google account.
2. Click **Create API Key** and select or create a Google Cloud project.
3. Copy the generated key (never paste it into frontend JS or commit it to GitHub).

#### Configure Environment Variables on Vercel
1. Open your Vercel project → **Settings → Environment Variables**.
2. Add the following variables for Production (and Preview/Development if desired):

| Variable | Value | Required |
|----------|-------|----------|
| `GEMINI_API_KEY` | Your Google AI Studio API key | **Yes** (server-side secret) |
| `AI_PROVIDER` | `gemini` (default; extensible to `openai_compatible`) | Optional |
| `GEMINI_MODEL` | `gemini-flash-lite-latest` | Optional |
| `SUPABASE_URL` | `https://irsarlqrivvgjnyszuqw.supabase.co` | Recommended |
| `SUPABASE_ANON_KEY` | `sb_publishable_yBH5GdD4kSQFmXOZeSEGUA_QLkvT1Pp` | Recommended |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only service role key (optional) | Optional |

3. Redeploy in Vercel after adding `GEMINI_API_KEY`.

### 4. Google OAuth & Redirect URLs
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
2. Vercel automatically deploys static assets plus serverless functions in `api/*.js` (`api/chat.js`) configured by `vercel.json`.
3. Add `GEMINI_API_KEY` in **Project Settings → Environment Variables** before using live AI responses in production.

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
