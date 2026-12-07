# CareSphere — Healthcare Discovery & Comparison

CareSphere helps people discover, explore and compare healthcare providers based on their location, budget, treatment requirements and personal preferences. Built using **HTML5**, **CSS3**, and **Vanilla JavaScript** with demonstration data.

## Project Structure

- `index.html` — Homepage with hero search, service categories, nearby doctors/hospitals, medicine preview, trust standards, and FAQ
- `login.html` — Patient login with doctor portrait and Forgot Password modal
- `signup.html` — Patient registration with password strength indicator
- `finder.html` — Personalized Healthcare Finder with optional filters, distance sorting, best match explanation, and emergency 112 alert
- `search.html` — Healthcare Search Results with category tabs, filters, sorting, list/map toggle, and Add to Compare
- `doctor.html` — Doctor Details with credential verification, reviews, appointment request, and report modals
- `hospital.html` — Hospital Details with photo gallery, structured ratings, and tabs
- `medical-store.html` — Medical Store Details with searchable medicine stock table
- `diagnostic.html` — Diagnostic Centre Details with test category filters and lab request modal
- `compare.html` — Healthcare Comparison for 2–3 same-category providers with priority recalculation and 5-metric summary
- `medicine-comparison.html` — Local Medicine Price Comparison across Pune pharmacies
- `profile.html` — User Dashboard (Overview, Appointments, Saved Providers, Reviews, Reports, Profile, Settings)
- `admin-login.html` — Simulated Administrator Login
- `admin-dashboard.html` — Simulated Admin Dashboard for listings, credential verification, review moderation, and reports
- `css/styles.css` — Shared responsive stylesheet using the CareSphere color palette (`#99CDD8`, `#DAEBE3`, `#FDE8D3`, `#F3C3B2`, `#CFD6C4`, `#657166`)
- `js/cities.js` — Local geographic dataset of 310 Indian cities, district headquarters, and towns covering all 28 States and 8 Union Territories (compiled from public Census of India and India Post reference data), with coordinates, sample localities, and PIN codes
- `js/data.js` — 516 fictional demonstration healthcare listings across 12 Indian cities (Patna, Pune, Delhi, Mumbai, Bengaluru, Hyderabad, Kolkata, Chennai, Lucknow, Ranchi, Jaipur, Ahmedabad: 10 hospitals, 15 doctors, 10 medical stores, and 8 diagnostic centres per city), straight-line distance calculations, and non-sensitive LocalStorage helpers
- `js/modals.js` — Reusable modal windows (Write a Review, Request Appointment, Report a Concern, Forgot Password)
- `js/app.js` — Shared navigation, city selector, and floating compare bar

## How to Run

Open `index.html` directly in any modern web browser, or serve the folder with a local static server (such as `python3 -m http.server 8000`).
