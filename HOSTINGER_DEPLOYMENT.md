# Hostinger Deployment Guide (Frontend + Express Backend)

This project has:
- Frontend (Vite/React) in the repository root.
- Backend (Express + SQLite) in `server/`.

Use this guide to deploy with your current domain `aradhyanextgenlabs.space` and switch later to a client domain with minimal changes.

## 1) Server prerequisites (Hostinger VPS)

Install Node.js 20 LTS, npm, Nginx, PM2, and Git on your VPS.

```bash
sudo apt update
sudo apt install -y nginx git
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm i -g pm2
```

## 2) Upload code and install dependencies

```bash
cd /var/www
sudo git clone <YOUR_REPO_URL> smilecare-portal
sudo chown -R $USER:$USER /var/www/smilecare-portal
cd /var/www/smilecare-portal
npm ci
cd server && npm ci && cd ..
```

## 3) Configure environment files

### Frontend (`/var/www/smilecare-portal/.env`)

```env
VITE_API_BASE_URL=https://aradhyanextgenlabs.space/api
```

### Backend (`/var/www/smilecare-portal/server/.env`)

```env
NODE_ENV=production
PORT=5000
TRUST_PROXY=1
JWT_SECRET=<LONG_RANDOM_SECRET>
CORS_ORIGIN=https://aradhyanextgenlabs.space,https://www.aradhyanextgenlabs.space
DB_PATH=/var/www/smilecare-portal/server/database.sqlite
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_USER=appointments@aradhyanextgenlabs.space
SMTP_PASS=<SMTP_PASSWORD>
SMTP_FROM="SmileCare Portal <appointments@aradhyanextgenlabs.space>"
```

> Important: Keep `.env` private and never commit real secrets.

## 4) Build frontend

```bash
cd /var/www/smilecare-portal
npm run build
```

This creates `dist/` to be served by Nginx.

## 5) Run backend with PM2

```bash
cd /var/www/smilecare-portal
pm2 start server.js --name smilecare-api
pm2 save
pm2 startup
```

Check status/logs:

```bash
pm2 status
pm2 logs smilecare-api
```

## 6) Seed the database (Optional)

If you want to populate the database with initial doctors, patients, and an admin user:

```bash
cd /var/www/smilecare-portal
npm run seed
```

Default Admin Credentials:
- Email: `admin@smilecare.in`
- Password: `admin123`


## 6) Nginx reverse proxy and static hosting

Create `/etc/nginx/sites-available/aradhyanextgenlabs.space`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name aradhyanextgenlabs.space www.aradhyanextgenlabs.space;

    root /var/www/smilecare-portal/dist;
    index index.html;

    # Frontend routes (React SPA)
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Backend API proxy
    location /api/ {
        proxy_pass http://127.0.0.1:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Optional health check endpoint
    location /health {
        proxy_pass http://127.0.0.1:5000/;
    }
}
```

Enable and test Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/aradhyanextgenlabs.space /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 7) DNS settings in Hostinger

In your domain DNS zone:
- `A` record for `@` -> your VPS public IP.
- `A` record for `www` -> your VPS public IP (or CNAME to `@`).

Wait for propagation, then verify:

```bash
dig +short aradhyanextgenlabs.space
dig +short www.aradhyanextgenlabs.space
```

## 8) SSL (HTTPS)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d aradhyanextgenlabs.space -d www.aradhyanextgenlabs.space
```

Certbot updates your Nginx config to HTTPS and renews certs automatically.

## 9) Update deployment after code changes

```bash
cd /var/www/smilecare-portal
git pull
npm install
npm run build
pm2 restart smilecare-api
sudo systemctl reload nginx
```

## 10) Switching to a client domain later

When you move to the client domain:
1. Update DNS records to VPS IP.
2. Update frontend `.env` `VITE_API_BASE_URL`.
3. Update backend `.env` `CORS_ORIGIN` and SMTP sender/domain values.
4. Update `server_name` in Nginx config.
5. Re-issue SSL cert for new domain with certbot.
6. Rebuild frontend (`npm run build`) and reload services.

This keeps the app architecture unchanged while only replacing domain-specific settings.
