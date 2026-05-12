# Hostinger Build Settings (Node.js + Express runtime)

Use these settings when deploying this repository as a **Node.js web app** so Express serves both API and built frontend.

## Recommended values

| Setting | Value |
|---|---|
| Framework preset | `Node.js / Express` (not Vite static hosting) |
| Branch | `main` |
| Node version | `20.x` |
| Root directory | `./` |
| Install command | `npm ci --include=dev --legacy-peer-deps` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Entry file | `server.js` |
| Start command | `npm start` |

> `server.js` at the project root is the only entry point for Hostinger's Node.js engine.

## Required environment variables

```env
VITE_API_BASE_URL=https://aradhyanextgenlabs.space/api

NODE_ENV=production
PORT=5000
TRUST_PROXY=1
JWT_SECRET=<LONG_RANDOM_SECRET>
CORS_ORIGIN=https://aradhyanextgenlabs.space,https://www.aradhyanextgenlabs.space

DB_HOST=localhost
DB_PORT=3306
DB_NAME=<YOUR_DB_NAME>
DB_USER=<YOUR_DB_USER>
DB_PASSWORD=<YOUR_DB_PASSWORD>
DB_CONNECTION_LIMIT=10

SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=<YOUR_SMTP_USER>
SMTP_PASS=<YOUR_SMTP_PASSWORD>
SMTP_FROM="SmileCare Portal <admin@aradhyanextgenlabs.space>"
```

## Why this mode

- Vite preset deploys static files only.
- Your `/api/*` routes need Express running continuously.
- This project's start script runs backend from `server/` where Express dependencies are installed.

## Quick verification after deploy

1. `https://aradhyanextgenlabs.space/api/health` should return JSON.
2. `https://aradhyanextgenlabs.space/api/doctors` should return doctor data.
3. `https://aradhyanextgenlabs.space/appointment` should load React route.

If API routes still return 404, check Hostinger runtime logs for startup errors.
