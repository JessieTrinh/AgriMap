from rest_framework.viewsets import ViewSet
from rest_framework.response import Response
from django.conf import settings
from django.core.cache import cache
from django.contrib.gis.geos import Point
import os
import requests
import json
from pathlib import Path


class DashboardSummary(ViewSet):
    def get(self, request):
        user = request.user if request.user.is_authenticated else None
        weather = {}
        soil_zone = None
        crop_district = None
        rotation_warnings = []

        # Weather via OpenWeatherMap if user's farm_location available
        if user and hasattr(user, 'profile') and user.profile.farm_location:
            lat = user.profile.farm_location.y
            lon = user.profile.farm_location.x
            
            # Fetch weather
            owm_key = os.environ.get('OPENWEATHERMAP_KEY')
            if owm_key:
                try:
                    r = requests.get(
                        f"https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&units=metric&appid={owm_key}",
                        timeout=5
                    )
                    if r.ok:
                        jw = r.json()
                        weather = {
                            'summary': jw.get('weather', [{}])[0].get('description'),
                            'temp': jw.get('main', {}).get('temp')
                        }
                except Exception as e:
                    print(f"Weather API error: {e}")

            # Point-in-polygon lookup for soil zone and crop district
            user_point = user.profile.farm_location
            soil_zone = self._get_zone_for_point(user_point, 'soil_zones')
            crop_district = self._get_zone_for_point(user_point, 'crop_districts')

        # Compute rotation warnings if user has fields
        if user:
            rotation_warnings = self._compute_rotation_warnings(user)

        return Response({
            'weather': weather,
            'soil_zone': soil_zone,
            'crop_district': crop_district,
            'rotation_warnings': rotation_warnings
        })

    def _get_zone_for_point(self, point, zone_type):
        """
        Find which zone (soil_zone or crop_district) contains the given point.
        Uses cached GeoJSON data for point-in-polygon check.
        """
        cache_key = f'geojson_{zone_type}'
        geojson_data = cache.get(cache_key)
        
        if not geojson_data:
            # Load from file
            data_path = settings.DATA_DIR / f'{zone_type}.geojson'
            if data_path.exists():
                with open(data_path, 'r') as f:
                    geojson_data = json.load(f)
                    cache.set(cache_key, geojson_data, 3600 * 24)  # Cache for 24 hours
            else:
                return None

        # Simple point-in-polygon check (inefficient for large datasets, use PostGIS in production)
        from django.contrib.gis.geos import GEOSGeometry
        
        if geojson_data and geojson_data.get('features'):
            for feature in geojson_data['features']:
                try:
                    geom = GEOSGeometry(json.dumps(feature['geometry']))
                    if geom.contains(point):
                        props = feature.get('properties', {})
                        return {
                            'name': props.get('name') or props.get('NAME') or 'Unknown',
                            'id': props.get('id') or props.get('ID')
                        }
                except Exception as e:
                    continue
        
        return None

    def _compute_rotation_warnings(self, user):
        """
        Compute crop rotation warnings for user's fields.
        Rule: warn if cereal → cereal for >2 years consecutively.
        """
        warnings = []
        from fields.models import Field
        
        cereals = {'wheat', 'barley'}
        
        for field in user.fields.all():
            rotations = field.rotations.order_by('year')
            consecutive_cereals = 0
            
            for rotation in rotations:
                if rotation.crop_type in cereals:
                    consecutive_cereals += 1
                    if consecutive_cereals > 2:
                        warnings.append(
                            f"Field '{field.name}': Cereal crops for {consecutive_cereals} consecutive years (risk of disease buildup)"
                        )
                        break
                else:
                    consecutive_cereals = 0
        
        return warnings
