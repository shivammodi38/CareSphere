# CareSphere — Healthcare Discovery & Comparison

CareSphere helps people discover, explore and compare healthcare providers (hospitals, doctors, clinics, and diagnostic centres) based on their location, budget, treatment requirements and personal preferences. Built using **HTML5**, **CSS3**, and **Vanilla JavaScript** with Google Maps / Google Places API, Supabase backend foundation, and 16-language support.

## Project Structure

- `index.html` — Homepage with hero search, primary service categories (Hospitals, Doctors, Diagnostic Centres), nearby providers, trust standards, and FAQ
- `emergency.html` — Immediate emergency guidance (112 / 108) and nearest hospital discovery
- `login.html` — Patient login with doctor portrait, password recovery, and automatic redirection
- `signup.html` — Patient registration with validation and email verification flow
- `finder.html` — Simplified Healthcare Finder with optional disease/specialization, budget, and distance filters
- `search.html` — Healthcare Search Results with category tabs (Doctors, Hospitals, Diagnostics), distance filters, pagination, and interactive map
- `doctor.html` — Doctor & Clinic Details with authoritative credential verification status and separate Google/CareSphere reviews
- `hospital.html` — Hospital Details with photo, departments, reviews, and interactive map
- `diagnostic.html` — Diagnostic Centre Details with test pricing and interactive map
- `compare.html` — Optional Healthcare Comparison for 2–3 same-category providers
- `profile.html` — User Dashboard (Overview, Appointments, Saved Providers, Reviews, Reports, Profile, Settings)
- `admin-login.html` — Administrator Login
- `admin-dashboard.html` — Admin Dashboard for listings, doctor credential verification, review moderation, and concern reports
- `css/styles.css` — Shared responsive stylesheet using the CareSphere color palette (`#99CDD8`, `#DAEBE3`, `#FDE8D3`, `#F3C3B2`, `#CFD6C4`, `#657166`)
- `js/cities.js` — Local geographic dataset of 310 Indian cities, district headquarters, and towns covering all 28 States and 8 Union Territories
- `js/places.js` — On-demand Google Places API (New) and Google Maps JS integration
- `js/supabase.js` — Supabase Auth and Row Level Security REST helpers
- `js/i18n.js` & `translations/` — Multilingual support across 16 Indian languages

## How to Run

Open `index.html` directly in any modern web browser, or serve the folder with a local static server (`python3 -m http.server 8000`).
