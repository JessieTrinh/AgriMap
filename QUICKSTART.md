# Quick Start Guide - AgriMap Authentication

This is a condensed setup guide to get the authentication system running quickly.

## Step 1: Install PostgreSQL with PostGIS

1. **Download PostgreSQL**: https://www.postgresql.org/download/windows/
2. **Install** with default settings (remember the postgres password!)
3. **Install PostGIS** via Stack Builder (included with PostgreSQL installer)

## Step 2: Install GDAL

**Easiest method - OSGeo4W:**
1. Download: https://trac.osgeo.org/osgeo4w/
2. Run installer, choose "Express Install"
3. Select "GDAL" and install

## Step 3: Setup Database

Open PowerShell and run:

```powershell
# Login to PostgreSQL (enter your postgres password when prompted)
psql -U postgres

# In the psql prompt, run:
CREATE DATABASE agrimap;
\c agrimap
CREATE EXTENSION postgis;
\q
```

## Step 4: Configure Backend

```powershell
# Navigate to backend folder
cd C:\Users\khang\Agrimap\backend

# Copy environment file
Copy-Item .env.example .env

# Generate secret key
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

**Edit `backend/.env`** and update:
- `DJANGO_SECRET_KEY` - paste the generated key
- `POSTGRES_PASSWORD` - your postgres password

## Step 5: Run Migrations

```powershell
cd C:\Users\khang\Agrimap\backend
python manage.py migrate
```

## Step 6: Start Both Servers

**Terminal 1 - Backend:**
```powershell
cd C:\Users\khang\Agrimap\backend
python manage.py runserver
```

**Terminal 2 - Frontend:**
```powershell
cd C:\Users\khang\Agrimap\frontend-next
npm run dev
```

## Step 7: Test

Open browser to: http://localhost:3000

You should see Login and Sign Up buttons!

---

## If You Get GDAL Errors

Add GDAL to your PATH in PowerShell:

```powershell
$env:PATH += ";C:\OSGeo4W\bin"
```

Then restart the backend server.

---

## For Google OAuth (Optional)

See full setup guide in `BACKEND_SETUP.md`

Quick version:
1. Go to: https://console.cloud.google.com/
2. Create project → Enable Google+ API
3. Create OAuth credentials (Web application)
4. Add authorized origins: `http://localhost:3000`, `http://localhost:8000`
5. Copy Client ID and Secret to `.env` files
6. Restart servers

---

**Need help?** Check `BACKEND_SETUP.md` for detailed troubleshooting.
