# ScholarPath — Student Scheme & Scholarship Platform

> **⚠️ PROTOTYPE / DEMO** — This is a Design Thinking Lab (DTL) project prototype built for user testing and demonstration. All scheme data, student profiles, and eligibility results are **sample demo content only**. This is not an official government service and does not submit real applications.

---

## Overview

ScholarPath is a mobile-first web prototype that helps:

- **Students** discover government scholarships, check likely eligibility (guidance only), prepare documents, and reach official application portals
- **Faculty / Scholarship Coordinators** manage college scholarship selection fairly and transparently with published criteria, weighted scoring, and an audit trail
- **Admins** manage demo scheme listings, users, college notices, and platform settings

Built for the **Design Thinking Lab** project using plain HTML, CSS, and vanilla JavaScript — no build step required. Open `index.html` in any modern browser.

---

## Quick Start

### Option 1 — Open directly (simplest)

```bash
# Clone or download the repository
git clone https://github.com/YOUR_USERNAME/scholarship-platform.git
cd scholarship-platform

# Open in your browser
start index.html        # Windows
open index.html         # macOS
xdg-open index.html    # Linux
```

No installation, no build step, no server required.

### Option 2 — Local HTTP server (recommended for full feature parity)

If you want to serve it properly (some browsers restrict local `file://` access):

```bash
# Python 3
python -m http.server 8080

# Node.js (if installed)
npx serve .

# Then open:
# http://localhost:8080
```

---

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Student (Priya Sharma) | priya@demo.test | demo123 |
| Student (Arjun Mehta) | arjun@demo.test | demo123 |
| Student (Fatima Khan) | fatima@demo.test | demo123 |
| Faculty / Coordinator | faculty@demo.test | demo123 |
| Admin | admin@demo.test | admin123 |

All accounts use fictional names and test email addresses. No real data is processed.

---

## Project Structure

```
scholarship-platform/
├── index.html              # Main entry point — open this in a browser
├── css/
│   └── style.css           # Custom styles (layered on Tailwind CDN)
├── js/
│   ├── data.js             # Demo data: schemes, users, notices, etc.
│   ├── core.js             # App state, router, icons, utilities
│   ├── shell.js            # Navigation shell for logged-in users
│   ├── pages-public.js     # Landing, login pages
│   ├── pages-student.js    # All student-facing pages
│   ├── pages-faculty.js    # All faculty-facing pages
│   ├── pages-admin.js      # All admin pages + feedback form
│   └── handlers.js         # Event handlers, actions
├── assets/                 # Images / icons (if any)
├── README.md
└── .gitignore
```

---

## Features by Role

### Student
- Dashboard with deadlines, application status, document readiness, and college notices
- Searchable scheme directory with filters (category, education level, state, deadline)
- Scheme detail page with eligibility criteria, document list, official link, and last-checked date
- Guided eligibility questionnaire with explained results (Likely match / Check these / May not match)
- Scheme-specific document checklist with readiness tracker and simulated upload
- Saved schemes with opt-in deadline reminders
- Application preparation tracker (steps: Preparing → Shortlisted → Selected)
- Notifications (shortlisting, selection, deadline reminders)
- Profile page with consent preferences

### Faculty
- Dashboard with scholarship summary and recent audit activity
- Scholarship setup: create scholarships, set and publish weighted criteria before reviewing applicants
- Ranked applicant list with score breakdown (CGPA, financial need, attendance, achievements)
- Individual applicant review with document status
- Shortlist / Select / Decline actions — selection requires a written reason
- In-app demo notifications sent to students on shortlisting and selection
- Full audit trail of all significant actions

### Admin
- Dashboard overview with quick access to all management areas
- Scheme management: view, edit, update last-checked dates, remove (demo actions)
- User management: view demo accounts, role management
- Outdated scheme reports: review and resolve student-submitted reports
- Platform-wide audit trail
- College notice management

---

## User Testing Scenarios

### Student Tasks
1. Find one relevant scholarship scheme (use the search and filters)
2. Decide whether you likely meet its eligibility criteria (run the eligibility check)
3. Identify the documents you need to prepare (visit the document checklist)
4. Find the official application link (on the scheme detail page)
5. Save the scheme or set a deadline reminder

### Faculty Tasks
1. Set scholarship criteria and scoring weights (Faculty → Scholarships)
2. Review the ranked applicant list (Faculty → Applicants)
3. Shortlist qualified applicants
4. Select a student and record a written reason

### Feedback
Use the **Testing Feedback Form** in the sidebar after each task. Findings are prototype feedback, not validation of a live service.

---

## Design Decisions

### No build step
The prototype uses Tailwind CSS via CDN and vanilla JavaScript to maximise accessibility for testers and evaluators without requiring Node.js or npm.

### Role-based access
Each role sees only its own pages and actions. Routing is handled client-side with a lightweight hash-based approach.

### Fairness by design (Faculty flow)
- Criteria and weights are published **before** any applicants are reviewed
- Rankings show how each score is calculated — the breakdown is always visible
- Final selection requires a **written reason**, which is logged in the audit trail
- Notifications are sent to students on shortlisting and selection

### Privacy & consent
- Document readiness and simulated uploads are session-only (no server, no real files)
- Student details are only shown to faculty for scholarships they've applied to, with consent
- Faculty cannot edit student profiles

### Eligibility guidance, not determination
All eligibility results include a clear disclaimer that the scholarship authority makes the final decision.

---

## Deployment (GitHub Pages)

> **Important:** Only deploy after reviewing the prototype locally and providing explicit approval.

1. Push this repository to GitHub
2. Go to **Settings → Pages**
3. Set Source to **Deploy from a branch**, select `main`, folder `/` (root)
4. GitHub Pages will serve `index.html` from the repository root

No secrets, credentials, or environment variables are needed — this is a fully static prototype.

**Live URL format:** `https://YOUR_USERNAME.github.io/scholarship-platform/`

---

## What This Prototype Does NOT Do

- ❌ Submit applications to any government portal
- ❌ Store real student data or personal identifiers
- ❌ Upload real documents to any server
- ❌ Send real email or SMS reminders
- ❌ Connect to live scholarship databases
- ❌ Make official eligibility determinations

All of the above are **demo simulations** clearly labelled as such throughout the UI.

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Markup | HTML5 |
| Styling | Tailwind CSS (CDN) + custom CSS |
| Logic | Vanilla JavaScript (ES6+) |
| Fonts | Inter (Google Fonts CDN) |
| State | In-memory + sessionStorage |
| Routing | Client-side hash-free navigation |
| Data | Static demo data in `js/data.js` |

---

## Accessibility

- Mobile-first responsive layout (works on phones, tablets, desktops)
- Keyboard-navigable controls with visible focus rings
- High-contrast text and status badges
- `aria-live` region for screen reader page announcements
- Plain language throughout — no jargon

---

## Licence

This prototype was created for the **Design Thinking Lab** project. It is for educational and research purposes only.

---

*ScholarPath DTL Prototype · Not an official government service · All content is sample demo data*
