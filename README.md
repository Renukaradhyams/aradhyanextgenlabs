# SmileCare Portal

## Deployment entry/root files

For Hostinger deployment, use these as the main entry points:

- Frontend app root: `index.html` (Vite build output generated to `dist/`).
- Frontend runtime entry: `src/main.tsx`.
- Frontend route/app entry: `src/App.tsx`.
- Backend runtime entry: `server/index.js`.
- Backend DB/bootstrap entry: `server/db.js`.
- Deployment configuration guide: `HOSTINGER_DEPLOYMENT.md`.
- Environment templates:
  - Frontend: `.env.example`
  - Backend: `server/.env.example`

## Features included in this project

### Public website
- Home, About, Services, Doctors, Appointment, Contact, Gallery, Testimonials, FAQ, Blog pages.
- Appointment booking flow with doctor/date/time-slot selection.
- Appointment tracking endpoint support.

### Multi-role portals
- **Admin portal**: login, dashboard stats, appointments management, patient list/profile, doctor management, reports, settings.
- **Doctor portal**: login, dashboard, schedule view, patient list, treatment notes, dental chart, patient timeline.
- **Staff portal**: login, dashboard, appointment scheduler, visit status, patient list/add patient.
- **Patient portal**: login and dashboard.
- **Pharmacist portal**: login, dashboard, medicines, prescriptions, stock.

### Backend (Express + SQLite)
- JWT-based admin authentication.
- CRUD for patients, appointments, medical history, dental chart.
- Available-slot lookup and booking conflict check.
- Automated reminder email cron job.
- Nodemailer SMTP integration (Hostinger SMTP ready).
- CORS allow-list via `CORS_ORIGIN` environment variable.

### UI/UX and platform
- React + TypeScript + Vite + Tailwind + shadcn/ui.
- Route/page transitions and route progress bar.
- Toast notifications.
- Theme toggle support.

## Local development

```bash
# Frontend
npm install
npm run dev

# Backend (new terminal)
cd server
npm install
npm start
```

## Production deployment (Hostinger)

Follow the complete step-by-step guide here:

- `HOSTINGER_DEPLOYMENT.md`
- `HOSTINGER_BUILD_SETTINGS.md` (exact GitHub import build settings to use in Hostinger panel)
