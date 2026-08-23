# Triple C Car Sales — Project Instructions

Used car & van dealership website for Triple C Car Sales Ltd, Ipswich, UK
(Unit 6, Whitegates, Sproughton Road, IP1 5AN). Currently listed only on
Cazoo — this is their own standalone site with full control over stock,
content, and enquiries.

## Business
Used vehicle dealer — cars and vans. Not a garage/service centre — no MOT
or repair booking. Core purpose: showcase live stock, let buyers enquire or
book a viewing, estimate finance, and give staff an easy way to manage
listings and see who's actually in today.

## Stack
- Next.js (App Router), React, TypeScript
- Tailwind CSS v4
- Framer Motion — subtle scroll-reveal on listings, smooth gallery
  transitions. Must respect prefers-reduced-motion via useReducedMotion().
- Supabase (@supabase/ssr, @supabase/supabase-js) — Postgres, storage for
  vehicle photos, auth for the staff dashboard
- Zod for all form/API validation
- Resend for enquiry and viewing-booking notifications
- Deployed on Netlify

## Core Features

### Public site
- Homepage: hero, featured/recently added stock, trust signals (years
  trading, reviews), real business hours with a live "open now / closed"
  indicator
- Listings page: grid with filters (make, price range, year, fuel type,
  body type, mileage, transmission)
- Vehicle detail page: photo gallery (multi-image, swipeable), full specs,
  price, finance estimate, enquiry form, "book a viewing" button
- Finance calculator: monthly payment estimate (deposit, APR, term),
  clearly labelled as an estimate, not a formal quote
- Book a viewing: pick a date/time within actual staffed hours, tied to
  real availability — not just a contact form
- Enquiry form per vehicle: name, email, phone, message → stored + emailed
- Contact page: address, phone, embedded map, real opening hours

### AI Concierge (hybrid architecture — required, not optional)
Two genuinely separate layers:
1. Deterministic layer: answers "what have you got under £5k," checks real
   stock in the database, checks real viewing availability against staff
   hours, creates the actual viewing booking. Never guesses, never invents
   a car or a price that isn't in the database.
2. AI layer (OpenAI via ASSISTANT_PROVIDER env var): natural conversation
   only — helping someone describe what they want ("something reliable for
   under £4k, low mileage"). Must NEVER claim a specific car is available,
   confirm a price, or confirm a booking — only the deterministic layer can
   do that. Tone: straightforward, trustworthy, no pushy sales language.
   Under 45 words, one question at a time.

### Staff dashboard (auth-protected)
- Login via Supabase auth
- Add/edit/delete vehicle listings: make, model, year, price, mileage,
  fuel_type, gearbox, body_type, description, photos (multi-upload),
  status (available/reserved/sold)
- Manage business_hours and staff on-site status
- View incoming enquiries and viewing bookings

## Database
Tables: vehicles (make, model, year, price, mileage, fuel_type, gearbox,
body_type, description, status, created_at), vehicle_images (vehicle_id,
url, sort_order), business_hours (day_of_week, open_time, close_time,
is_closed), viewing_bookings (vehicle_id, name, email, phone, start_time,
status), enquiries (vehicle_id, name, email, phone, message, created_at),
conversations (session_id, messages jsonb — AI assistant sessions),
admin_users (linked to Supabase auth).

RLS: public read access to vehicles/vehicle_images where status is not
'sold' unless admin; viewing_bookings and enquiries insert-only for public,
read-only for admins; admin_users fully locked to authenticated admins;
enforce a database-level check to prevent two viewings being booked for
the same slot.

## Design
Clean, trustworthy, mobile-first — most buyers browse on their phones.
Real photography of actual stock, not stock imagery. Avoid a generic
"AI startup" or SaaS-demo look — this should feel like a real, established
local dealership.

## Security
Server-only secret keys, rate limiting on the enquiry form and AI
assistant route, image upload size/type validation, proper HTTP security
headers. Always ask before running destructive database commands. Always
explain what a migration does before running it.

@AGENTS.md
