# Iron Vault Gym — Product Requirements Document

## Original Problem Statement
> Create a GYM website — where users can see the gym facility and book an inquiry.

## Product
A tactical, dark-themed marketing website for **Iron Vault**, an elite fitness facility. Visitors browse facilities, classes, trainers, and membership tiers, then book an inquiry (facility tour / trial class / membership call).

## Architecture
- **Frontend**: React 19, Tailwind + Shadcn UI, Sonner toasts, React Router. Single-page marketing site at `/`.
- **Backend**: FastAPI (`/api` router) + Motor (MongoDB), Pydantic v2 with EmailStr validation.
- **Storage**: MongoDB (`inquiries` collection).

## User Personas
1. **Prospective member** — browses facility, checks classes/trainers/pricing, books a walk-through.
2. **Curious visitor** — wants a tour before joining, submits a low-commitment inquiry.
3. **Existing lead** — returns to confirm hours/location/contact info.

## Core Requirements (static)
- Bold, high-energy dark aesthetic (Bebas Neue + Outfit fonts, #FF3B30 accent).
- All interactive elements carry `data-testid` attributes.
- Inquiry stored server-side; validated on both client and server (EmailStr, min-length).

## What's Been Implemented (2026-07-06)
- Hero with tactical dark overlay + stats strip.
- Marquee strip.
- Facilities tetris/bento grid (6 zones).
- Weekly classes list with featured image.
- Trainer grid with grayscale-to-color hover.
- 3-tier membership pricing (Essential / Elite / Signature).
- Member testimonials.
- Inquiry form: name / email / phone / interest (Shadcn Select) / preferred date (Shadcn Calendar+Popover) / message → POSTs to `/api/inquiries`.
- Footer with contact, hours, social links.
- Backend endpoints: `GET /api/`, `POST /api/inquiries`, `GET /api/inquiries`, `GET /api/facilities`.
- 100% pass on backend + frontend testing (iteration_1).

## Prioritized Backlog

### P1 — Owner value
- Admin dashboard to view + status-track inquiries (new / contacted / booked).
- Email notification to gym staff on new inquiry (Resend integration).
- Auto-reply confirmation email to inquirer.

### P2 — Growth
- Image gallery / lightbox for facility photos.
- Blog / training tips section.
- Google Maps embed for location.
- Newsletter capture (Resend audience).
- Stripe payments for membership signup.

### P3 — Nice-to-have
- Live class schedule with real week-view calendar and booking.
- Member login area (Emergent Google Auth).
- Multi-location support.

## Deferred / Notes
- Invalid-email UX currently uses native HTML5 popover (Sonner branch unreachable). Low-prio UX consistency fix.
