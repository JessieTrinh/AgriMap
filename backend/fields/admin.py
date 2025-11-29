from django.contrib.gis import admin
from .models import Field, CropHistory


class CropHistoryInline(admin.TabularInline):
    model = CropHistory
    extra = 1
    fields = ('crop_type', 'year', 'planting_date', 'harvest_date', 'yield_amount')


@admin.register(Field)
class FieldAdmin(admin.GISModelAdmin):
    list_display = ('name', 'owner', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('name', 'owner__username')
    inlines = [CropHistoryInline]


@admin.register(CropHistory)
class CropHistoryAdmin(admin.ModelAdmin):
    list_display = ('field', 'crop_type', 'year', 'planting_date', 'harvest_date')
    list_filter = ('crop_type', 'year', 'field__owner')
    search_fields = ('field__name', 'notes')
    date_hierarchy = 'planting_date'
