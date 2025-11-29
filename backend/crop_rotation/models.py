from django.db import models
from fields.models import Field

class CropRotationEntry(models.Model):
    CROP_CHOICES = [
        ('wheat', 'Wheat'),
        ('barley', 'Barley'),
        ('canola', 'Canola'),
        ('lentils', 'Lentils'),
        ('peas', 'Peas'),
        ('fallow', 'Fallow'),
    ]

    field = models.ForeignKey(Field, on_delete=models.CASCADE, related_name='rotations')
    year = models.PositiveIntegerField()
    crop_type = models.CharField(max_length=50, choices=CROP_CHOICES)

    class Meta:
        unique_together = ('field', 'year')
