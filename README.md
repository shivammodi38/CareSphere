# CareSphere — Healthcare Discovery, SmartCompare & Medicine Lens

CareSphere helps people discover, explore and compare healthcare providers based on their location, budget, treatment requirements and personal preferences, and inspect sourced medicine label information using Medicine Lens.

## Technology Stack

- HTML5, CSS3, Vanilla JavaScript (no frontend frameworks)
- Google Maps JavaScript API & Google Places API (New)
- DailyMed REST API v2 (U.S. National Library of Medicine) via Supabase Edge Function (`medicine-lens`)
- Tesseract.js (lazy-loaded client-side packaging OCR)
- Supabase Auth & PostgreSQL with Row Level Security (RLS)

## Active Pages

- `index.html` — Homepage & nationwide location selector
- `search.html` — Healthcare Search (`All`, `Hospitals`, `Clinics`, `Doctors`, and dedicated `?type=diagnostics`)
- `finder.html` — Personalized Healthcare Finder
- `compare.html` — SmartCompare (2–4 providers)
- `emergency.html` — Emergency Care Guidance (`112` / `108` & nearest hospitals)
- `medicine.html` — Medicine Lens (DailyMed search & local Tesseract.js OCR)
- `doctor.html`, `hospital.html`, `diagnostic.html` — Provider Details & CareSphere Reviews
- `login.html`, `signup.html`, `profile.html` — Authentication & User Dashboard
- `login.html`, `admin-dashboard.html` — Unified Role-Based Login & Administration

## Setup Instructions

1. **Configure API Keys** in `js/config.js`:
   - `GOOGLE_MAPS_API_KEY` (Maps JavaScript API & Places API New)
   - `SUPABASE_URL` and `SUPABASE_ANON_KEY`
2. **Initialize Supabase Database**:
   - Open your Supabase Dashboard → **SQL Editor** and run `supabase/active_setup.sql`.
   - Register your admin account via `signup.html`, then promote it in SQL Editor:
     ```sql
     UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin-email@example.com';
     ```
3. **Deploy Medicine Lens Edge Function**:
   ```bash
   supabase functions deploy medicine-lens
   ```
4. **Run Locally**:
   ```bash
   python3 -m http.server 8000
   ```
   Open `http://localhost:8000/index.html`.
