from django.contrib.gis import admin
from .models import Field

@admin.register(Field)
class FieldAdmin(admin.GISModelAdmin):
    list_display = ('name', 'owner', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('name', 'owner__username')
