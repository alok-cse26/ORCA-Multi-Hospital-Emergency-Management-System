# MedGrid ERAS — Multi-Hospital Emergency Resource Allocation System

A modern, responsive multi-hospital emergency resource allocation and management web application built strictly with **HTML5, CSS3, and Vanilla JavaScript (ES6+)** using browser **LocalStorage** for interactive demo persistence.

> **Important Demonstration Notice**
> This application is a **front-end simulation** powered entirely by client-side `LocalStorage` and realistic sample data across five hospitals:
> - **Login & Roles** are simulated locally in the browser for demonstration and role-view switching (not production security or encrypted server authentication).
> - **Ambulance Tracking** uses simulated map coordinates and step movement on an HTML5 Canvas (not live GPS telemetry).
> - **Hospital Data & Priority Triage Scores** are local demonstration datasets and basic illustrative formulas (not connected to live hospital databases and not intended for clinical decision-making).

---

## Strict Technology Stack
- **HTML5** (semantic markup, modals, accessible controls)
- **CSS3** (custom properties, CSS Grid, Flexbox, responsive sidebar drawer, navy/white/teal theme)
- **Vanilla JavaScript (ES6+)** (modular IIFE architecture under `window.MHMS`, zero external libraries or frameworks)
- **Browser LocalStorage** (`mhms_demo_state_v1` & `mhms_demo_session_v1`)
- No React, Angular, Vue, Bootstrap, Tailwind, jQuery, Chart.js, backend, or build tools required.

---

## Project Folder Structure

```text
Multi_Hospital_Management_System/
├── index.html       # Main responsive dashboard shell & modals
├── login.html       # Demo login, registration & 6 quick-role cards
├── style.css        # Main application navy/white/teal design system
├── login.css        # Split-screen login & registration styling
├── data.js          # LocalStorage persistence & 5-hospital realistic seed data
├── auth.js          # Simulated login, registration, roles & profile management
├── script.js        # Core router, sidebar, topbar, alerts, modals & UI helpers
├── dashboard.js     # Role-based executive dashboard, KPIs & live feeds
├── hospitals.js     # Multi-hospital CRUD, resource inspector & side-by-side comparison
├── beds.js          # 6 bed categories, visual bed board, assign/release & transfers
├── doctors.js       # Doctor roster, specialties, duty schedules & workload tracking
├── staff.js         # Nurses, pharmacists & technicians directory
├── benefits.js      # Payroll, bonus, overtime, insurance, certs, wellness & leave approvals
├── ambulances.js    # BLS/ALS/ICU/Neonatal fleet, dispatch, trip logs & simulated map
├── pharmacy.js      # Hospital-wise medicine stock, low-stock/expiry alerts & transfers
├── patients.js      # Patient registration, severity, demo priority score & transfer logs
├── analytics.js     # Interactive pure JS + SVG/HTML/CSS charts & JSON report export
└── README.md        # Project documentation
```

---

## How to Run in VS Code (Live Server)

1. Open the `Multi_Hospital_Management_System` folder in **VS Code**.
2. Install the **Live Server** extension (by Ritwick Dey) if not already installed.
3. Right-click `login.html` (or `index.html`) in the VS Code Explorer and choose **"Open with Live Server"**.
4. If you open `index.html` without an active demo session, it will automatically direct you to `login.html`.

---

## Demo Login Accounts (All Passwords: `demo123`)

You can sign in using the form, register a new local demo user, click any quick-role card on `login.html`, or switch roles at any time using the **Role Switcher** dropdown in the top header bar:

| Role | Demo User | Email | Tailored Focus |
| :--- | :--- | :--- | :--- |
| **Super Admin** | Dr. Elena Vance | `superadmin@mhms.demo` | Full 5-hospital command, analytics, approvals, CRUD |
| **Hospital Admin** | Marcus Thorne | `admin@mhms.demo` | Facility beds, staff HR, leave approvals, transfers |
| **Doctor** | Dr. Arjun Patel | `doctor@mhms.demo` | Patient priority queue, bed assignments, duty schedules |
| **Nurse** | Sarah Jenkins | `nurse@mhms.demo` | Bed board, patient care, staff benefits & leave applications |
| **Ambulance Driver** | Carlos Mendez | `driver@mhms.demo` | Simulated fleet radar, emergency dispatch & trip history |
| **Pharmacist** | Priya Nair | `pharmacist@mhms.demo` | Medicine stock, low-stock/expiry alerts & stock transfers |

---

## Included Sample Hospitals

1. **Metro Central Medical Center (`MCMC`)** — Downtown District, Level I Trauma
2. **St. Jude Coastal General Hospital (`SJCG`)** — Harborview East, Level I Cardiac & Trauma
3. **Green Valley Regional Hospital (`GVRH`)** — Northwood Suburbs, Level II Pediatric & Trauma
4. **Summit Care Emergency Institute (`SCEI`)** — Westside Tech Park, Level I Neuro & Burn
5. **Mercy Riverside Specialty Hospital (`MRSH`)** — South Riverfront, Level II Isolation & Specialty

---

## Resetting Demo Data
Click **"Reset Demo Data"** in the left sidebar footer (or **"Restore Default Sample Data"** on `login.html`) at any time to restore the original 5-hospital sample dataset in `LocalStorage`.
