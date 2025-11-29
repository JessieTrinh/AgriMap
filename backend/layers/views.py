from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.decorators import action
from django.conf import settings
import json

DATA_DIR = settings.DATA_DIR

class LayersView(viewsets.ViewSet):
    @action(detail=False, methods=['get'])
    def soil_zones(self, request):
        path = DATA_DIR / 'soil_zones.geojson'
        if path.exists():
            return Response(json.loads(path.read_text()))
        return Response({'detail': 'soil_zones not available'}, status=404)

    @action(detail=False, methods=['get'])
    def crop_districts(self, request):
        path = DATA_DIR / 'crop_districts.geojson'
        if path.exists():
            return Response(json.loads(path.read_text()))
        return Response({'detail': 'crop_districts not available'}, status=404)

    @action(detail=False, methods=['get'])
    def ndvi(self, request):
        return Response({'tile_url': str(getattr(settings, 'NDVI_TILE_URL', 'https://tiles.example.com/ndvi/{z}/{x}/{y}.png'))})
