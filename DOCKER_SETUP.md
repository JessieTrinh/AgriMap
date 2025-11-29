# Docker Setup Guide - AgriMap

This guide shows you how to run the entire AgriMap stack (PostgreSQL + PostGIS, Django backend, Next.js frontend) using Docker.

## Prerequisites

1. **Install Docker Desktop for Windows**
   - Download from: https://www.docker.com/products/docker-desktop
   - Install and restart your computer
   - Make sure Docker Desktop is running (check system tray)

2. **Install WSL 2** (if not already installed)
   - Docker Desktop will prompt you to install WSL 2
   - Follow the prompts to complete installation

## Quick Start

### 1. Start Everything with One Command

Open PowerShell in the project root directory:

```powershell
cd C:\Users\khang\Agrimap
docker-compose up --build
```

This will:
- Build the backend and frontend Docker images
- Start PostgreSQL with PostGIS
- Run database migrations automatically
- Start the Django backend on http://localhost:8000
- Start the Next.js frontend on http://localhost:3000

### 2. Access the Application

Open your browser:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api/
- **Admin Panel**: http://localhost:8000/admin/

### 3. Create Superuser (Optional)

In a new terminal window:

```powershell
docker-compose exec backend python manage.py createsuperuser
```

Follow the prompts to create an admin account.

## Common Commands

### Start Services (detached mode)
```powershell
docker-compose up -d
```

### Stop Services
```powershell
docker-compose down
```

### Stop and Remove All Data
```powershell
docker-compose down -v
```

### View Logs
```powershell
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db
```

### Restart a Service
```powershell
docker-compose restart backend
docker-compose restart frontend
```

### Run Migrations
```powershell
docker-compose exec backend python manage.py migrate
```

### Access Django Shell
```powershell
docker-compose exec backend python manage.py shell
```

### Access PostgreSQL
```powershell
docker-compose exec db psql -U postgres -d agrimap
```

### Rebuild After Code Changes
```powershell
# Rebuild specific service
docker-compose up --build backend

# Rebuild all services
docker-compose up --build
```

## Environment Configuration

### Backend Environment Variables

Edit `docker-compose.yml` to change backend settings:

```yaml
backend:
  environment:
    - DEBUG=True
    - POSTGRES_DB=agrimap
    - POSTGRES_USER=postgres
    - POSTGRES_PASSWORD=postgres
    - POSTGRES_HOST=db
    - DJANGO_SECRET_KEY=your-secret-key-here
    - GOOGLE_OAUTH_CLIENT_ID=your_google_client_id
    - GOOGLE_OAUTH_CLIENT_SECRET=your_google_client_secret
```

### Frontend Environment Variables

Edit `docker-compose.yml` to change frontend settings:

```yaml
frontend:
  environment:
    - NEXT_PUBLIC_API_URL=http://localhost:8000/api
    - NEXT_PUBLIC_MAPBOX_TOKEN=your_mapbox_token
    - NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

## Development Workflow

### Code Changes

**Backend (Python):**
- Edit files in `backend/` directory
- Changes are reflected immediately (Django auto-reload)
- No rebuild needed

**Frontend (Next.js):**
- Edit files in `frontend-next/` directory
- Hot reload works automatically
- No rebuild needed

**Dependencies:**
If you add new packages:

```powershell
# Backend - add to requirements.txt, then:
docker-compose up --build backend

# Frontend - add to package.json, then:
docker-compose exec frontend npm install
# OR rebuild:
docker-compose up --build frontend
```

## Troubleshooting

### Port Already in Use

If you get "port already in use" errors:

```powershell
# Find what's using the port
netstat -ano | findstr :8000
netstat -ano | findstr :3000
netstat -ano | findstr :5432

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or change ports in docker-compose.yml
```

### Database Connection Issues

```powershell
# Check if database is running
docker-compose ps

# Restart database
docker-compose restart db

# Check database logs
docker-compose logs db
```

### Frontend Build Errors

```powershell
# Remove node_modules volume and rebuild
docker-compose down
docker-compose up --build frontend
```

### Reset Everything

If things get messed up, start fresh:

```powershell
# Stop and remove everything (including database data)
docker-compose down -v

# Remove all containers and images
docker-compose down --rmi all -v

# Start fresh
docker-compose up --build
```

### Docker Desktop Issues

- Make sure Docker Desktop is running
- Check Docker Desktop settings: Settings > Resources > WSL Integration
- Enable integration for your WSL distribution

## Production Deployment

For production, create a separate `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  db:
    image: postgis/postgis:15-3.3
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: always

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.prod
    command: gunicorn core_api.wsgi:application --bind 0.0.0.0:8000 --workers 4
    environment:
      - DEBUG=False
      - ALLOWED_HOSTS=${ALLOWED_HOSTS}
      - POSTGRES_DB=${POSTGRES_DB}
      - POSTGRES_USER=${POSTGRES_USER}
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
      - POSTGRES_HOST=db
      - DJANGO_SECRET_KEY=${DJANGO_SECRET_KEY}
    depends_on:
      - db
    restart: always

  frontend:
    build:
      context: ./frontend-next
      dockerfile: Dockerfile.prod
    environment:
      - NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
      - NEXT_PUBLIC_MAPBOX_TOKEN=${NEXT_PUBLIC_MAPBOX_TOKEN}
    restart: always

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - backend
      - frontend
    restart: always

volumes:
  postgres_data:
```

Run with:
```powershell
docker-compose -f docker-compose.prod.yml up -d
```

## Google OAuth Setup

1. Go to: https://console.cloud.google.com/
2. Create OAuth credentials (Web application)
3. Add authorized origins:
   - http://localhost:3000
   - http://localhost:8000
4. Add redirect URIs:
   - http://localhost:3000/auth/callback
   - http://localhost:8000/api/users/google/callback/
5. Update `docker-compose.yml` with credentials
6. Restart services:
   ```powershell
   docker-compose restart backend frontend
   ```

## Backup and Restore

### Backup Database

```powershell
docker-compose exec db pg_dump -U postgres agrimap > backup.sql
```

### Restore Database

```powershell
cat backup.sql | docker-compose exec -T db psql -U postgres agrimap
```

## Next Steps

1. Start the stack: `docker-compose up`
2. Create superuser: `docker-compose exec backend python manage.py createsuperuser`
3. Visit http://localhost:3000
4. Test login/signup functionality
5. Set up Google OAuth (optional)

That's it! No need to install PostgreSQL, PostGIS, GDAL, or any other dependencies on your Windows machine. Everything runs in containers! 🐳
