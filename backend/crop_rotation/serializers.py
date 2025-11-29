from rest_framework import serializers
from .models import CropRotationEntry

class CropRotationSerializer(serializers.ModelSerializer):
    class Meta:
        model = CropRotationEntry
        fields = ('id', 'field', 'year', 'crop_type')
