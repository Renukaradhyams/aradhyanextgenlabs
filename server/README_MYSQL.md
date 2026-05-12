# MySQL Express Backend (Hostinger) - Beginner Setup

This guide starts from **zero** and assumes you are using Hostinger hPanel.

## 1) Create MySQL database + user in Hostinger hPanel

1. Login to **Hostinger hPanel**.
2. Open **Websites** → choose your site.
3. Go to **Manage** → **Databases** → **MySQL Databases**.
4. In **Create a New MySQL Database and Database User**:
   - You will see prefixes like:
     - Database prefix: `u510366842_`
     - Username prefix: `u510366842_`
   - Enter only the suffix values in Hostinger fields:
     - Database Name (suffix): `smilecare`
     - Username (suffix): `smilecare_user`
     - Password: create a strong password and save it safely
5. Click **Create**.

Hostinger will create full names like:
- `DB_NAME=u510366842_smilecare`
- `DB_USER=u510366842_smilecare_user`

> Important: Copy the full generated names exactly from hPanel after creation.

## 2) Collect DB credentials for `.env`

From the same MySQL page, collect:
- **MySQL Host** (often `localhost` on Hostinger, but use what hPanel shows)
- **MySQL Port** (usually `3306`)
- **Database name** (full prefixed name)
- **Username** (full prefixed username)
- **Password**

## 3) Configure backend env file

Inside your project server folder:

```bash
cd /var/www/smilecare-portal/server
cp .env.hostinger.template .env
```

Update `.env` for MySQL backend (`server.js`):

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=u510366842_smilecare_user
DB_PASSWORD=YOUR_STRONG_PASSWORD
DB_NAME=u510366842_smilecare
DB_CONNECTION_LIMIT=10
```


### Your assigned Hostinger values (mapping)

Based on your provided details:
- DB prefix: `u510366842_`
- Database suffix: `smilecare`
- Username suffix: `smilecare_user`

Use these full values in `.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=u510366842_smilecare
DB_USER=u510366842_smilecare_user
DB_PASSWORD=YOUR_DATABASE_PASSWORD
```

> Keep the actual password only on the server `.env` file. Do not commit secrets to Git.

## 4) Create `patients` table (first time only)


> Automatic setup: when you start `server.js`, it now auto-creates `admins` and `patients` tables if they do not exist.
> You only need manual SQL if you want custom schema changes.

Open **phpMyAdmin** from Hostinger and run:

```sql
CREATE TABLE IF NOT EXISTS patients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NULL,
  phone VARCHAR(30) NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```


Also create admins table (required for `/api/admin/login`):

```sql
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

Create one admin user password hash (example command):

```bash
node -e "console.log(require('bcryptjs').hashSync('Admin@123', 10))"
```

Then insert in phpMyAdmin (replace `<HASH_FROM_COMMAND>`):

```sql
INSERT INTO admins (name, email, password)
VALUES ('Main Admin', 'admin@aradhyanextgenlabs.space', '<HASH_FROM_COMMAND>');
```

Optional sample data:

```sql
INSERT INTO patients (name, email, phone)
VALUES ('Test Patient', 'test@example.com', '+91-9000000000');
```

## 5) Install dependencies and start backend

```bash
cd /var/www/smilecare-portal/server
npm install
npm run start:mysql
```

PM2 recommended (production):

```bash
pm2 start server.js --name smilecare-api
pm2 save
pm2 startup
```

## 6) Configure Nginx reverse proxy

In your Nginx site config:

```nginx
location /api/ {
  proxy_pass http://127.0.0.1:5000/api/;
}
```

Reload Nginx:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## 7) Test backend

- DB test endpoint:
  - `https://aradhyanextgenlabs.space/api/test-db`
  - `https://aradhyanextgenlabs.space/test-db` (shortcut redirect)
- Patients endpoint:
  - `https://aradhyanextgenlabs.space/api/patients`
- `https://aradhyanextgenlabs.space/api/db-status` (shows current DB/user + tables)

If `/api/test-db` fails:
1. Re-check `DB_HOST`, `DB_USER`, `DB_NAME`, `DB_PASSWORD`.
2. Verify MySQL user has privileges for that DB in hPanel.
3. Check logs:
   ```bash
   pm2 logs smilecare-api
   ```

## 8) Folder structure

- `config/db.js` - MySQL pool configuration using `mysql2/promise`
- `controllers/patientController.js` - controller with patients query
- `routes/patientRoutes.js` - API routes
- `server.js` - Express app startup + DB connectivity check

## 9) Current API endpoints

- `GET /api/test-db` - verifies DB connection
- `GET /test-db` - shortcut redirect to `/api/test-db`
- `GET /api/doctors` - returns doctors list
- `GET /api/available-slots?date=YYYY-MM-DD&doctorId=<id>` - slot availability
- `POST /api/appointments` - book an appointment
- `GET /api/appointments/track/:id` - public appointment tracking
- `GET /api/patients` - fetches all rows from `patients` table
- `GET /api/db-status` - shows MySQL current database and tables visible to this user
- `POST /api/admin/login` - admin auth endpoint (returns JWT + admin profile)


## Quick checklist after creating `.env`

Run these in order on VPS:

```bash
cd /var/www/smilecare-portal/server
npm install
npm run start:mysql
```

Then verify:

```bash
curl -sS http://127.0.0.1:5000/api/test-db
curl -sS http://127.0.0.1:5000/api/patients
```

If OK, run with PM2:

```bash
pm2 start server.js --name smilecare-api
pm2 save
pm2 startup
pm2 status
```

Then test via domain:
- `https://aradhyanextgenlabs.space/api/test-db`
- `https://aradhyanextgenlabs.space/api/patients`
- `https://aradhyanextgenlabs.space/api/db-status` (shows current DB/user + tables)
- `https://aradhyanextgenlabs.space/admin/login`



### If tables still do not appear in phpMyAdmin

Most common cause: PM2 is still running legacy `index.js` (SQLite mode) instead of `server.js` (MySQL mode).

Recreate PM2 process with MySQL entry:

```bash
cd /var/www/smilecare-portal/server
pm2 delete smilecare-api
pm2 start ecosystem.config.cjs
pm2 save
pm2 logs smilecare-api --lines 100
```

You must see log:
- `runtime.mode: mysql | db=...`
- `db.status: Required tables are ready (admins, patients)`

If log shows SQLite or no mysql runtime line, wrong script is still running.



If `/api/db-status` shows `tableCount: 0` after startup, then one of these is true:
1. wrong `DB_NAME` in `.env`,
2. wrong MySQL user connected,
3. MySQL user lacks `CREATE` privilege on that database.


### If **every** `/api/*` URL returns 404

This means Nginx is serving frontend only and not proxying API.

1) Verify backend locally on VPS first:
```bash
curl -sS http://127.0.0.1:5000/api/test-db
curl -sS http://127.0.0.1:5000/api/doctors
```

2) If local works, Nginx is misconfigured. Replace site config with:
- `server/nginx.hostinger.conf`

3) Enable and reload:
```bash
sudo nginx -t
sudo systemctl reload nginx
```

4) Test again from domain:
```bash
curl -i https://aradhyanextgenlabs.space/api/test-db
```

If response is HTML (`<!DOCTYPE ...>`), request is not reaching Node API.

