from django.contrib.gis.db import models
from django.conf import settings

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
