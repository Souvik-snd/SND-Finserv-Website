# SND FINSERV React Website

A component-based React + Vite frontend for SND FINSERV.

## Requirements
- Node.js 20 or newer (recommended)
- npm

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Project structure

- `src/components/` — reusable layout, sections, common UI and forms
- `src/pages/` — route-level pages
- `src/config/site.js` — company contact details and application links
- `src/data/products.js` — loan product content
- `src/services/` — centralized API client and service modules
- `src/hooks/` — reusable hooks
- `src/styles.css` — global design system and page styling
- `src/motion.css` — lightweight motion and reveal effects

## Configuration
Copy `.env.example` to `.env` and configure `VITE_API_BASE_URL` when a backend is available.

The current project is a frontend. API service modules provide integration points; actual database persistence requires a separately implemented backend and configured endpoints. Do not set demo mode to false until those endpoints are available.

## Notes
- The redesign patch has been merged into this complete project, not supplied as a separate patch.
- Existing routes, product data, application links, API service modules and logo asset are included.
- Confirm all content, contact details, loan terms, and application destination URLs with SND FINSERV before production deployment.
