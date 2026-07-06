# Iron Fit — Gym Management System

## Problem Statement
Replace paper registers and Excel sheets at small/medium gyms with a fast, mobile-friendly web app. Two roles: Owner and Receptionist.

## Stack (per Emergent platform constraint)
- **Backend**: FastAPI + MongoDB (Motor) + JWT (PyJWT + bcrypt)
- **Frontend**: React 19 (CRA/craco) + Tailwind + Manrope + Sonner + Lucide

*User originally requested Django + DRF + SQLite; Emergent supports only FastAPI + MongoDB + React. Same features delivered.*

## Roles
- **Owner** — full access, manages users, deletes members/plans/trainers.
- **Receptionist** — day-to-day CRUD (members, attendance, payments, plans, trainers) but no user management and no destructive deletes on plans/members.

## Features Implemented (2026-07-06)
- **Dashboard** — 5 KPIs (total, active, expired, expiring in 7d, fees this month) + expiring list + recent members + check-ins today + retention %.
- **Members** — CRUD with search (name/phone/email), status filters (all/active/expiring/expired), auto-expiry from plan.duration_days, Pay action opens modal that records payment and extends expiry.
- **Attendance** — Daily check-in via member search (deduped per day), attendance list by date.
- **Payments** — History with date-range filter and total, Pending fees list.
- **Plans** — 4 seeded (Monthly/Quarterly/Half-Yearly/Yearly), full CRUD.
- **Trainers** — CRUD with expandable "assigned members" list.
- **Reports** — Active/Expiring CSV downloadable, Monthly income bar chart (6 months).
- **Users** (owner) — Add/delete owner + receptionist accounts.
- **Mobile responsive** — sidebar collapses under hamburger below `lg`.

## Credentials
- Owner: `owner@ironfit.gym / Owner@2026`
- Receptionist: `reception@ironfit.gym / Reception@2026`
- (Full details at `/app/memory/test_credentials.md`)

## Testing
- Backend: **21/21 pytest** at `/app/backend/tests/test_gym_api.py`
- Frontend: Playwright covered login, RBAC, member add, plans, mobile responsive.
- Iteration report: `/app/test_reports/iteration_3.json`

## Backlog

### P1
- SMS/WhatsApp reminders for expiring members (Twilio)
- Bulk import members (CSV)
- Timezone config (currently UTC — for IST gyms use TZ env var)

### P2
- Member photo upload
- QR code check-in
- Trainer schedule / class booking
- Multi-gym support

### P3 (from test review)
- Pagination on pending payments (currently limit 2000)
- Validate MemberIn.dob as date
- Split server.py into modules once >800 LOC
