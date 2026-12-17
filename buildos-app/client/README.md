# BuildOS Landing Page

Marketing landing page for BuildOS, built with React, Vite, Tailwind CSS, Lucide React, React Router DOM and Recharts.

## Setup
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```
Requires Node.js 18+.

## Routes
- `/` landing page (nav links scroll to Home, Features, Solutions, About, Contact)
- `/login`, `/register` placeholder pages (no authentication yet)

## Structure
`src/components` holds one component per landing section, plus `ui.jsx` (shared Card, Ring, Bar, Reveal) and `src/lib/nav.js` (scroll helper).
Section ids: home, features, progress, expenses, analytics, about (How it works), solutions (User roles), ai, contact (CTA).

## Notes
- All figures are demo content.
- Site photo tiles in the progress showcase are placeholders; drop real images into `src/assets/`.
- Fonts load from Google Fonts (Plus Jakarta Sans).
