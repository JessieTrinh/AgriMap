# Backend Setup Guide

This guide will help you set up the Django backend with PostgreSQL and PostGIS on Windows.

## Prerequisites

### 1. Install PostgreSQL with PostGIS

**Download and Install PostgreSQL:**
1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Run the installer (choose version 15 or 16)
3. During installation:
   - Remember your postgres user password
   - Default port: 5432
   - Install Stack Builder when prompted

**Install PostGIS Extension:**
1. After PostgreSQL installation, Stack Builder should open
2. Select your PostgreSQL installation
3. Expand "Spatial Extensions"
4. Select "PostGIS Bundle" (latest version)
5. Install PostGIS

### 2. Install GDAL for Windows

**Option A: Using OSGeo4W (Recommended)**
1. Download OSGeo4W installer from: https://trac.osgeo.org/osgeo4w/
2. Run the installer
3. Choose "Express Install"
4. Select "GDAL" and install
5. Add to PATH: `C:\OSGeo4W\bin`

**Option B: Using Conda**
```bash
conda install -c conda-forge gdal
```

## Database Setup

### 1. Create Database

Open Command Prompt or PowerShell:

```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE agrimap;

# Connect to database
\c agrimap

# Enable PostGIS extension
CREATE EXTENSION postgis;

# Exit
\q
```

### 2. Create Environment File

Create `.env` file in the `backend` directory:

```bash
cd C:\Users\khang\Agrimap\backend
Copy-Item .env.example .env
```

Edit the `.env` file with your settings:

```dotenv
DJANGO_SECRET_KEY=your-secret-key-here-generate-random-string
DEBUG=True
POSTGRES_DB=agrimap
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_postgres_password_here
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
OPENWEATHERMAP_KEY=your_openweathermap_api_key
NDVI_TILE_URL=https://tiles.example.com/ndvi/{z}/{x}/{y}.png
JWT_ACCESS_MINUTES=60
JWT_REFRESH_DAYS=7
GOOGLE_OAUTH_CLIENT_ID=your_google_client_id
GOOGLE_OAUTH_CLIENT_SECRET=your_google_client_secret
```

**Generate Secret Key:**
```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

## Run Migrations

```bash
cd C:\Users\khang\Agrimap\backend
python manage.py migrate
```

This will create all necessary database tables.

## Create Superuser (Optional)

```bash
python manage.py createsuperuser
```

Follow the prompts to create an admin user.

## Start Backend Server

```bash
python manage.py runserver
```

The backend will be available at: http://localhost:8000

## Test Backend

Open your browser and visit:
- API Root: http://localhost:8000/api/
- Admin Panel: http://localhost:8000/admin/
- User Registration: http://localhost:8000/api/users/register/

## Google OAuth Setup (Optional)

### 1. Create Google Cloud Project

1. Go to: https://console.cloud.google.com/
2. Create a new project or select existing one
3. Enable Google+ API

### 2. Configure OAuth Consent Screen

1. Go to "APIs & Services" > "OAuth consent screen"
2. Choose "External" user type
3. Fill in application details:
   - App name: AgriMap
   - User support email: your email
   - Developer contact: your email
4. Add scopes: email, profile, openid
5. Save and continue

### 3. Create OAuth Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. Application type: "Web application"
4. Name: "AgriMap Web Client"
5. Authorized JavaScript origins:
   - http://localhost:3000
   - http://localhost:8000
6. Authorized redirect URIs:
   - http://localhost:3000/auth/callback
   - http://localhost:8000/api/users/google/callback/
7. Click "Create"
8. Copy the Client ID and Client Secret

### 4. Update Environment Variables

Update both `.env` files:

**Backend (.env):**
```dotenv
GOOGLE_OAUTH_CLIENT_ID=your_actual_client_id.apps.googleusercontent.com
GOOGLE_OAUTH_CLIENT_SECRET=your_actual_client_secret
```

**Frontend (.env.local):**
```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ1Ijoiam9obm55a2hhbmciLCJhIjoiY21paWh2bTR0MDZobTNkcHlmMzI4NjU1ZyJ9.UsYWGwipT_3A2-rDGhOx5w
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_actual_client_id.apps.googleusercontent.com
```

### 5. Restart Servers

```bash
# Backend
cd backend
python manage.py runserver

# Frontend (in another terminal)
cd frontend-next
npm run dev
```

## Troubleshooting

### GDAL Not Found Error

If you see `FileNotFoundError: Could not find module 'libgdal.dylib'`:

1. Install GDAL using OSGeo4W or Conda (see above)
2. Add GDAL to your PATH:
   ```bash
   # For OSGeo4W
   $env:PATH += ";C:\OSGeo4W\bin"
   
   # For Conda
   conda activate your_env
   ```
3. Set GDAL_LIBRARY_PATH environment variable:
   ```bash
   $env:GDAL_LIBRARY_PATH = "C:\OSGeo4W\bin\gdal.dll"
   ```

### PostgreSQL Connection Error

If you see connection errors:

1. Check PostgreSQL is running:
   ```bash
   # Check service status
   Get-Service postgresql*
   
   # Start if not running
   Start-Service postgresql-x64-15  # or your version
   ```

2. Verify connection details in `.env` match your PostgreSQL setup

3. Test connection:
   ```bash
   psql -U postgres -h localhost -d agrimap
   ```

### Migration Errors

If migrations fail:

1. Drop and recreate database:
   ```sql
   DROP DATABASE agrimap;
   CREATE DATABASE agrimap;
   \c agrimap
   CREATE EXTENSION postgis;
   ```

2. Run migrations again:
   ```bash
   python manage.py migrate
   ```

## Alternative: SQLite for Development (Not Recommended)

If you want to quickly test without PostGIS, you can temporarily use SQLite:

**Edit `backend/core_api/settings.py`:**

```python
# Comment out PostGIS database
# DATABASES = {
#     'default': {
#         'ENGINE': 'django.contrib.gis.db.backends.postgis',
#         ...
#     }
# }

# Use SQLite temporarily
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Remove or comment out GIS apps
INSTALLED_APPS = [
    # ...
    # 'django.contrib.gis',  # Comment this out
    # ...
]
```

⚠️ **Warning:** This will disable all GIS/mapping features. Only use for testing authentication.

## Next Steps

Once the backend is running:

1. Test registration at: http://localhost:3000/auth/signup
2. Test login at: http://localhost:3000/auth/login
3. Test Google OAuth by clicking the Google sign-in button
4. Access the map at: http://localhost:3000/map

## Production Deployment

For production deployment, see `DEPLOYMENT.md` (to be created) for instructions on:
- Setting up production database
- Configuring environment variables
- Using gunicorn web server
- Setting up NGINX reverse proxy
- SSL certificates
- Domain configuration
