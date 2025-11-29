from rest_framework_gis.serializers import GeoFeatureModelSerializer
from rest_framework import serializers
from .models import Field

class FieldSerializer(GeoFeatureModelSerializer):
    size_ha = serializers.SerializerMethodField()
    district_name = serializers.SerializerMethodField()
    soil_zone_name = serializers.SerializerMethodField()

    class Meta:
        model = Field
        geo_field = 'polygon'
        fields = ('id', 'owner', 'name', 'polygon', 'created_at', 'size_ha', 'district_name', 'soil_zone_name')
        read_only_fields = ('owner', 'created_at', 'size_ha', 'district_name', 'soil_zone_name')

    def get_size_ha(self, obj):
        return obj.size_ha()

    def get_district_name(self, obj):
        # Future: lookup district via PostGIS query
        return None

    def get_soil_zone_name(self, obj):
        # Future: lookup soil zone via PostGIS query
        return None
