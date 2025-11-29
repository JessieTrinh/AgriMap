from rest_framework_gis.serializers import GeoFeatureModelSerializer
from rest_framework import serializers
from .models import Field

class FieldSerializer(GeoFeatureModelSerializer):
    size_ha = serializers.SerializerMethodField()
    district_name = serializers.SerializerMethodField()
    soil_zone_name = serializers.SerializerMethodField()
    center = serializers.SerializerMethodField()

    class Meta:
        model = Field
        geo_field = 'polygon'
        fields = ('id', 'owner', 'name', 'polygon', 'created_at', 'size_ha', 'district_name', 'soil_zone_name', 'center')
        read_only_fields = ('owner', 'created_at', 'size_ha', 'district_name', 'soil_zone_name', 'center')

    def get_size_ha(self, obj):
        return obj.size_ha()

    def get_center(self, obj):
        """Get the center point of the field polygon as [lng, lat]"""
        try:
            # Get centroid in WGS84 (EPSG:4326) for proper lat/lng
            polygon = obj.polygon
            if polygon.srid != 4326:
                polygon.transform(4326)
            centroid = polygon.centroid
            # Ensure we return [longitude, latitude] in the correct range
            lng, lat = centroid.x, centroid.y
            # Validate ranges
            if -180 <= lng <= 180 and -90 <= lat <= 90:
                return [lng, lat]
            return None
        except Exception as e:
            print(f"Error calculating center: {e}")
            return None

    def get_district_name(self, obj):
        # Future: lookup district via PostGIS query
        return None

    def get_soil_zone_name(self, obj):
        # Future: lookup soil zone via PostGIS query
        return None
