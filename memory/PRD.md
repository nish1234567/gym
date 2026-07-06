# Iron Vault Gym — Product Requirements Document

## Original Problem Statement
> Create a GYM website — visitors browse the facility & book inquiries. Gym admin can update all content (pricing, trainers, images, address, etc.) via an admin panel.

## Stack
- **Backend**: FastAPI + MongoDB (Motor) + JWT (PyJWT + bcrypt) + Pillow (image optimisation)
- **Frontend**: React 19 + Tailwind + Shadcn UI + Sonner (toasts) + React Router

## Roles
- **Superadmin** — system owner. Manages admin users. Full content access.
- **Admin** — gym client. Manages content only (no user management).

## Public site (`/`)
- Hero, marquee, facilities (tetris grid), classes, trainers, membership tiers, testimonials, inquiry form, footer.
- All content fetched from `/api/content/all` (fallback to static defaults during load).

## Admin panel (`/admin/login`, `/admin`)
- Dashboard with counts (leads, media, tiers, trainers, etc.)
- Site Settings — brand, hero copy + image, stats, contact block, hours, footer tagline
- CRUD for Facilities / Classes / Trainers / Tiers / Testimonials
- Media library — upload / list / delete (auto-optimised via Pillow to max 1920px, JPEG 88%)
- Inquiries inbox — status (new/contacted/booked/closed) + delete
- Users (superadmin only) — create/delete admins

## Implemented (2026-07-06)
- Iteration 1 (MVP marketing site): hero → footer with static content, MongoDB-backed inquiry form.
- Iteration 2 (CMS + auth): JWT-based two-role auth (superadmin/admin) seeded from env; Pillow image upload with EXIF handling, resize, quality; generic CRUD factory for content collections; media library; role-gated user management; seed_content bootstrapping.
- Public site refactored to consume `/api/content/all`.
- **Testing: 100% pass** backend (23 pytest cases) + frontend critical flows.

## Credentials (seeded from `/app/backend/.env`)
- Superadmin: `superadmin@ironvault.gym / IronVault#Super2026`
- Admin: `admin@ironvault.gym / IronVault#Admin2026`
- Full list at `/app/memory/test_credentials.md`.

## Backlog

### P1 — Owner value
- Email notifications on new inquiry (Resend) + auto-reply to inquirer
- Change-password self-service for admins
- Reorder items via drag-and-drop (currently manual `order` number)

### P2 — Growth
- Image gallery / lightbox for facility photos
- Google Maps embed on contact block
- Stripe payments for membership signup
- Newsletter capture

### P3 — Refinements (noted from iter_2)
- Tighten CORS_ORIGINS in .env (currently "*"; safe today because Bearer auth is used)
- Split server.py (737 LOC) into `auth.py / media.py / content.py / seed.py`
- Migrate deprecated `@app.on_event` → FastAPI lifespan handler
- Add per-field `data-testid` on SettingsPage inputs
