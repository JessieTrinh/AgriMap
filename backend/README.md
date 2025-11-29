# Agrimap Backend (MVP)

Local quick-start:

1. Create a Python venv and install requirements:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

2. Ensure Postgres + PostGIS is running and `.env` values set (see `.env.example`).

3. Run migrations and create superuser:

```bash
python manage.py migrate
python manage.py createsuperuser
```

4. Load `backend/data/soil_zones.geojson` and `crop_districts.geojson` with real SK data into the `data/` folder.

5. Run dev server:

```bash
python manage.py runserver
```
