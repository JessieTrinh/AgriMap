# AgriMap MVP - Setup & Installation Guide

## ✅ Implementation Complete

### What's Been Built

**Frontend (Next.js 14)**
- ✅ App Router structure with Tailwind CSS
- ✅ Dashboard page with weather, soil zone, crop district summaries
- ✅ Interactive map page with Mapbox GL (loads on button press)
- ✅ Fields listing page
- ✅ Crop rotation management page
- ✅ DiseaseMap component (adapted from original Vite app)
- ✅ Responsive navigation and layouts

**Backend (Django + DRF + PostGIS)**
- ✅ User authentication with JWT (SimpleJWT)
- ✅ UserProfile model with Point field for farm location
- ✅ Field model with Polygon geometry (PostGIS)
- ✅ CropRotation model with yearly tracking
- ✅ Dashboard API with:
  - Weather summary (OpenWeatherMap integration)
  - Point-in-polygon lookup for soil zones
  - Point-in-polygon lookup for crop districts
  - Rotation warning logic (cereal sequence detection)
- ✅ Layers API serving GeoJSON (soil zones, crop districts, NDVI config)
- ✅ Comprehensive test suite (unit + API tests)
- ✅ Admin interface for all models

**Test Coverage**
- ✅ User model tests
- ✅ Field model tests with PostGIS geometry
- ✅ Crop rotation model tests
- ✅ Auth API tests (signup, JWT tokens)
- ✅ Field API tests (CRUD with GeoJSON)
- ✅ Crop rotation API tests
- ✅ Dashboard API tests (rotation warnings)

---

## 🚀 Quick Start

### Prerequisites

1. **GDAL/GEOS** (required for PostGIS):
   ```bash
   # macOS
   brew install postgresql postgis gdal
   
   # Ubuntu/Debian
   sudo apt-get install gdal-bin libgdal-dev python3-dev
   
   # Check installation
   gdal-config --version
   ```

2. **PostgreSQL with PostGIS**:
   ```bash
   # macOS
   brew install postgresql postgis
   brew services start postgresql
   
   # Create database
   createdb agrimap
   psql agrimap -c "CREATE EXTENSION postgis;"
   ```

3. **Node.js 18+** and **Python 3.9+**

---

### Backend Setup

```bash
cd backend

# Install GDAL first (see Prerequisites above)

# Create virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
pip install -r requirements-dev.txt

# Configure environment
cp .env.example .env
nano .env  # Edit with your credentials

# Example .env:
# DJANGO_SECRET_KEY=your-secret-key-here
# DEBUG=True
# POSTGRES_DB=agrimap
# POSTGRES_USER=postgres
# POSTGRES_PASSWORD=yourpassword
# POSTGRES_HOST=localhost
# POSTGRES_PORT=5432
# OPENWEATHERMAP_KEY=your-api-key  # Get from openweathermap.org

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run development server
python manage.py runserver
```

Backend will run at: http://localhost:8000

---

### Frontend Setup

```bash
cd frontend-next

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
nano .env.local

# Example .env.local:
# NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ...  # Get from mapbox.com
# NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
# NEXT_PUBLIC_NDVI_TILE_URL=https://tiles.example.com/ndvi/{z}/{x}/{y}.png

# Run development server
npm run dev
```

Frontend will run at: http://localhost:3000

---

## 🧪 Running Tests

### Backend Tests

```bash
cd backend
source .venv/bin/activate

# Run all tests
python manage.py test

# Run specific app tests
python manage.py test users
python manage.py test fields
python manage.py test crop_rotation
python manage.py test dashboard

# Run with coverage
coverage run --source='.' manage.py test
coverage report
coverage html  # Open htmlcov/index.html

# Or use pytest
pytest -v

# Quick test script
chmod +x run_tests.sh
./run_tests.sh
```

### Expected Test Results
- ✅ User profile creation on signup
- ✅ Field polygon storage and hectare calculation
- ✅ Crop rotation unique constraints
- ✅ JWT authentication flow
- ✅ Field CRUD with GeoJSON serialization
- ✅ Rotation warning logic (cereal sequences)
- ✅ Dashboard summary endpoint

---

##API Endpoints

### Authentication
```bash
# Signup
curl -X POST http://localhost:8000/api/auth/signup/ \
  -H "Content-Type: application/json" \
  -d '{"username":"farmer1","password":"test123","email":"farmer@test.com"}'

# Get JWT token
curl -X POST http://localhost:8000/api/auth/token/ \
  -H "Content-Type: application/json" \
  -d '{"username":"farmer1","password":"test123"}'

# Returns: {"access":"...", "refresh":"..."}
```

### Fields (GeoJSON)
```bash
# List fields
curl http://localhost:8000/api/fields/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Create field
curl -X POST http://localhost:8000/api/fields/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "Feature",
    "properties": {"name": "North Field"},
    "geometry": {
      "type": "Polygon",
      "coordinates": [[[-106.0,52.0],[-106.0,52.1],[-105.9,52.1],[-105.9,52.0],[-106.0,52.0]]]
    }
  }'
```

### Crop Rotation
```bash
# Add rotation entry
curl -X POST http://localhost:8000/api/crop-rotation/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"field":1,"year":2024,"crop_type":"wheat"}'

# Get rotations for a field
curl "http://localhost:8000/api/crop-rotation/?field=1" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Dashboard
```bash
# Get summary
curl http://localhost:8000/api/dashboard/summary/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Returns:
# {
#   "weather": {"summary":"clear sky","temp":15.2},
#   "soil_zone": {"name":"Brown Soil Zone","id":"BSZ1"},
#   "crop_district": {"name":"District 3A","id":"3A"},
#   "rotation_warnings": ["Field 'North Field': Cereal crops for 3 consecutive years..."]
# }
```

### Layers
```bash
# Soil zones
curl http://localhost:8000/api/layers/soil-zones/

# Crop districts
curl http://localhost:8000/api/layers/crop-districts/

# NDVI tile URL
curl http://localhost:8000/api/layers/ndvi/
```

---

## 📁 Project Structure

```
agrimap/
├── frontend/              # Original Vite app (preserved, untouched)
│   └── src/components/
│       └── DiseaseMap.tsx # Original map component
│
├── frontend-next/         # New Next.js 14 MVP
│   ├── app/
│   │   ├── layout.tsx         # Root layout with navigation
│   │   ├── page.tsx           # Dashboard
│   │   ├── map/page.tsx       # Interactive map (loads on button)
│   │   ├── fields/page.tsx    # Fields listing
│   │   └── crop-rotation/page.tsx
│   ├── components/
│   │   └── DiseaseMap.tsx     # Adapted map component
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env.example
│
└── backend/               # Django + DRF + PostGIS
    ├── core_api/
    │   ├── settings.py        # PostGIS configured
    │   ├── urls.py            # API routing
    │   └── wsgi.py
    ├── users/
    │   ├── models.py          # UserProfile with PointField
    │   ├── views.py           # JWT auth viewsets
    │   ├── tests.py           # Unit tests
    │   └── test_api.py        # API tests
    ├── fields/
    │   ├── models.py          # Field with PolygonField
    │   ├── serializers.py     # GeoJSON serializer
    │   ├── views.py           # Field CRUD
    │   ├── tests.py
    │   └── test_api.py
    ├── crop_rotation/
    │   ├── models.py          # CropRotationEntry
    │   ├── serializers.py
    │   ├── views.py           # Rotation CRUD
    │   ├── tests.py
    │   └── test_api.py
    ├── dashboard/
    │   ├── views.py           # Summary with PostGIS lookups
    │   └── tests.py           # Dashboard tests
    ├── layers/
    │   └── views.py           # GeoJSON layer endpoints
    ├── data/
    │   ├── soil_zones.geojson      # Placeholder
    │   └── crop_districts.geojson  # Placeholder
    ├── manage.py
    ├── requirements.txt
    ├── requirements-dev.txt
    ├── setup.sh               # Auto setup script
    ├── run_tests.sh           # Test runner
    └── README.md
```

---

## 🔧 Troubleshooting

### GDAL Not Found
```bash
# Error: "Could not find the GDAL library"

# Solution (macOS):
brew install gdal
export GDAL_LIBRARY_PATH=/opt/homebrew/opt/gdal/lib/libgdal.dylib

# Solution (Linux):
sudo apt-get install gdal-bin libgdal-dev
```

### PostgreSQL Connection Error
```bash
# Error: "could not connect to server"

# Check PostgreSQL is running:
brew services list  # macOS
sudo systemctl status postgresql  # Linux

# Create database with PostGIS:
createdb agrimap
psql agrimap -c "CREATE EXTENSION postgis;"
```

### Frontend Map Not Loading
- Check `NEXT_PUBLIC_MAPBOX_TOKEN` is set in `.env.local`
- Get free token at: https://account.mapbox.com/access-tokens/
- Ensure token starts with `pk.`

---

## 📊 Data Sources for Production

### Saskatchewan Soil Zones
- Source: SK Ministry of Agriculture
- Format: GeoJSON or Shapefile
- Place in: `backend/data/soil_zones.geojson`

### Saskatchewan Crop Districts
- Source: Statistics Canada / SK Crop Insurance
- Format: GeoJSON
- Place in: `backend/data/crop_districts.geojson`

### NDVI Satellite Imagery
**Option 1: Microsoft Planetary Computer (Recommended)**
- Sentinel-2 L2A collections
- Free tier available
- Use titiler/rio-tiler to serve tiles

**Option 2: AWS Open Data**
- Sentinel-2 COGs on S3
- Requires tile server setup

**Option 3: User Uploads**
- Accept farmer GeoTIFFs
- Process with rasterio/GDAL
- Generate tiles on-demand

---

## 🎯 Next Steps

### Immediate (Post-Setup)
1. Add real Saskatchewan GeoJSON data to `backend/data/`
2. Configure OpenWeatherMap API key for weather
3. Test field creation and rotation tracking
4. Deploy to staging environment

### Short-term Enhancements
- Implement NDVI tile server (titiler)
- Add field drawing tools on map
- Build rotation analysis dashboard
- Add export functionality (PDF reports)
- Mobile-responsive improvements

### Production Readiness
- Set up PostgreSQL + PostGIS on production
- Configure gunicorn + nginx for Django
- Deploy Next.js to Vercel or custom server
- Set up Redis for caching
- Configure Celery for async tasks
- Add monitoring (Sentry, LogRocket)
- SSL/HTTPS setup
- CDN for static assets

---

## 🤝 Support

For questions or issues:
- GitHub Issues: https://github.com/tankhang2004/agrimap/issues
- Documentation: See README.md in each directory

---

## 📝 License

Proprietary - All rights reserved
