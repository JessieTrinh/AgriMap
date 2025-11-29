# AgriMap - Full-Stack Saskatchewan Agricultural Platform

Real-time agricultural intelligence heatmap for Saskatchewan farmers.

## Project Structure

```
agrimap/
├── frontend/           # Original Vite + React app (preserved)
├── frontend-next/      # New Next.js 14 App Router (MVP)
├── backend/           # Django + DRF + PostGIS API
└── .github/
```

## Quick Start

### Backend (Django + PostGIS)

```bash
cd backend

# Setup (one-time)
chmod +x setup.sh
./setup.sh

# Edit .env with your credentials
cp .env.example .env
nano .env

# Run migrations
python manage.py migrate

# Run dev server
python manage.py runserver
```

### Frontend (Next.js)

```bash
cd frontend-next

# Install dependencies
npm install

# Edit .env.local with your tokens
cp .env.example .env.local
nano .env.local

# Run dev server
npm run dev
```

Visit: http://localhost:3000

## Testing

### Backend Tests

```bash
cd backend
chmod +x run_tests.sh
./run_tests.sh
```

Or run specific tests:
```bash
# Unit tests
python manage.py test users
python manage.py test fields
python manage.py test crop_rotation
python manage.py test dashboard

# With pytest
pytest -v

# Coverage
coverage run --source='.' manage.py test
coverage report
coverage html  # Open htmlcov/index.html
```

### Frontend Tests

```bash
cd frontend-next
npm test  # (Add test scripts as needed)
```

## API Endpoints

### Authentication
- `POST /api/auth/signup/` - Create user
- `POST /api/auth/token/` - Get JWT token
- `POST /api/auth/token/refresh/` - Refresh token

### Fields
- `GET /api/fields/` - List fields (GeoJSON)
- `POST /api/fields/` - Create field
- `GET /api/fields/{id}/` - Field detail
- `PUT /api/fields/{id}/` - Update field
- `DELETE /api/fields/{id}/` - Delete field

### Crop Rotation
- `GET /api/crop-rotation/` - List rotations
- `GET /api/crop-rotation/?field={id}` - Filter by field
- `POST /api/crop-rotation/` - Create rotation entry
- `PUT /api/crop-rotation/{id}/` - Update rotation
- `DELETE /api/crop-rotation/{id}/` - Delete rotation

### Layers
- `GET /api/layers/soil-zones/` - SK soil zones (GeoJSON)
- `GET /api/layers/crop-districts/` - SK crop districts (GeoJSON)
- `GET /api/layers/ndvi/` - NDVI tile URL config

### Dashboard
- `GET /api/dashboard/summary/` - Weather, soil zone, crop district, rotation warnings

## Environment Variables

### Backend (.env)
```
DJANGO_SECRET_KEY=your-secret-key
DEBUG=True
POSTGRES_DB=agrimap
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your-password
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
OPENWEATHERMAP_KEY=your-api-key
```

### Frontend (.env.local)
```
NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ...
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_NDVI_TILE_URL=https://tiles.example.com/ndvi/{z}/{x}/{y}.png
```

## Data Sources

### Required Saskatchewan Data
Place GeoJSON files in `backend/data/`:
- `soil_zones.geojson` - Saskatchewan soil zones
- `crop_districts.geojson` - Saskatchewan crop districts

### NDVI / Satellite Data (Production)
- Use Sentinel-2 COGs from Microsoft Planetary Computer
- Serve tiles with titiler/rio-tiler
- Or use placeholder tile URL for MVP

## Tech Stack

### Backend
- Django 4.2+
- Django REST Framework
- PostGIS (spatial database)
- SimpleJWT (authentication)
- django-cors-headers

### Frontend
- Next.js 14 (App Router)
- React 18
- Tailwind CSS
- Mapbox GL JS
- SWR (data fetching)
- Axios

## Features

### MVP (Current)
✅ User authentication (JWT)
✅ Field management (draw & store polygons)
✅ Crop rotation tracking
✅ Weather summary (OpenWeatherMap)
✅ Soil zone lookup (point-in-polygon)
✅ Crop district lookup
✅ Rotation warnings (cereal sequence detection)
✅ Interactive map with Mapbox
✅ Responsive dashboard

### Future Enhancements
- Real-time NDVI time series
- AI disease prediction models
- Pest outbreak forecasting
- Yield prediction
- Enterprise analytics dashboard
- Mobile app (React Native)

## Development

### Running Tests
```bash
# Backend
cd backend
./run_tests.sh

# Frontend
cd frontend-next
npm test
```

### Code Quality
```bash
# Python linting
flake8 backend/
black backend/

# TypeScript linting
cd frontend-next
npm run lint
```

## Deployment

### Backend (Production)
```bash
# Use gunicorn + nginx
gunicorn core_api.wsgi:application --bind 0.0.0.0:8000

# Or Docker
docker build -t agrimap-backend .
docker run -p 8000:8000 agrimap-backend
```

### Frontend (Production)
```bash
cd frontend-next
npm run build
npm start

# Or deploy to Vercel
vercel deploy
```

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

Proprietary - All rights reserved

## Support

For issues and questions:
- GitHub Issues: https://github.com/tankhang2004/agrimap/issues
- Email: support@agrimap.ca
