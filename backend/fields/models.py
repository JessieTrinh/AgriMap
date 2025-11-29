from django.contrib.gis.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator

class Field(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='fields')
    name = models.CharField(max_length=200)
    polygon = models.PolygonField()
    created_at = models.DateTimeField(auto_now_add=True)

    def size_ha(self):
        try:
            # Transform to Web Mercator (EPSG:3857) to compute area in meters
            geom = self.polygon
            geom.transform(3857)
            return geom.area / 10000.0
        except Exception:
            return None

    def __str__(self):
        return f"{self.name} ({self.owner})"


class CropHistory(models.Model):
    """Track crop planting history for each field"""
    
    CROP_CHOICES = [
        # Cereals
        ('wheat', 'Wheat'),
        ('barley', 'Barley'),
        ('oats', 'Oats'),
        ('rye', 'Rye'),
        ('triticale', 'Triticale'),
        
        # Oilseeds
        ('canola', 'Canola'),
        ('flax', 'Flax'),
        ('sunflower', 'Sunflower'),
        ('camelina', 'Camelina'),
        
        # Pulses
        ('peas', 'Field Peas'),
        ('lentils', 'Lentils'),
        ('chickpeas', 'Chickpeas'),
        ('faba_beans', 'Faba Beans'),
        ('dry_beans', 'Dry Beans'),
        
        # Other
        ('corn', 'Corn'),
        ('soybeans', 'Soybeans'),
        ('mustard', 'Mustard'),
        ('canaryseed', 'Canaryseed'),
        ('fallow', 'Fallow'),
        ('other', 'Other'),
    ]
    
    field = models.ForeignKey(Field, on_delete=models.CASCADE, related_name='crop_history')
    crop_type = models.CharField(max_length=50, choices=CROP_CHOICES)
    year = models.IntegerField(validators=[MinValueValidator(1900), MaxValueValidator(2100)])
    planting_date = models.DateField(null=True, blank=True)
    harvest_date = models.DateField(null=True, blank=True)
    yield_amount = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, help_text="Yield in bushels/acre or tonnes/hectare")
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-year', '-planting_date']
        unique_together = ['field', 'crop_type', 'year']
        verbose_name_plural = 'Crop Histories'
    
    def __str__(self):
        return f"{self.field.name} - {self.get_crop_type_display()} ({self.year})"
