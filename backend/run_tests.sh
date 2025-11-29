#!/bin/bash

# Test Runner Script
set -e

echo "🧪 Running AgriMap Backend Tests..."

# Activate virtual environment if it exists
if [ -d ".venv" ]; then
    source .venv/bin/activate
fi

# Run tests with coverage
echo "Running tests with coverage..."
coverage run --source='.' manage.py test

# Generate coverage report
echo ""
echo "📊 Coverage Report:"
coverage report

# Generate HTML coverage report
coverage html
echo ""
echo "✅ Tests complete! HTML coverage report: htmlcov/index.html"

# Optionally run pytest
if command -v pytest &> /dev/null; then
    echo ""
    echo "Running pytest..."
    pytest -v
fi
