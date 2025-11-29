#!/bin/bash

# Backend Setup Script for AgriMap MVP
set -e

echo "🚀 Starting AgriMap Backend Setup..."

# Check if running in backend directory
if [ ! -f "manage.py" ]; then
    echo "❌ Error: Run this script from the backend/ directory"
    exit 1
fi

# Create virtual environment if it doesn't exist
if [ ! -d ".venv" ]; then
    echo "📦 Creating Python virtual environment..."
    python3 -m venv .venv
fi

# Activate virtual environment
echo "🔌 Activating virtual environment..."
source .venv/bin/activate

# Install dependencies
echo "📥 Installing dependencies..."
pip install --upgrade pip
pip install -r requirements.txt
pip install -r requirements-dev.txt

# Check for PostgreSQL + PostGIS
echo "🔍 Checking PostgreSQL connection..."
if ! python -c "import psycopg2" 2>/dev/null; then
    echo "⚠️  psycopg2 not properly installed. Ensure PostgreSQL dev libraries are available."
fi

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file from example..."
    cp .env.example .env
    echo "⚠️  Please edit .env with your actual credentials!"
fi

# Run migrations
echo "🗄️  Running database migrations..."
python manage.py makemigrations
python manage.py migrate

# Create superuser prompt
echo ""
read -p "Create superuser for admin? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    python manage.py createsuperuser
fi

echo ""
echo "✅ Backend setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env with your database credentials and API keys"
echo "2. Add real Saskatchewan GeoJSON data to backend/data/"
echo "3. Run tests: ./run_tests.sh"
echo "4. Start dev server: python manage.py runserver"
echo ""
