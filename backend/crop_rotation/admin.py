from django.contrib import admin
from .models import CropRotationEntry

@admin.register(CropRotationEntry)
class CropRotationEntryAdmin(admin.ModelAdmin):
    list_display = ('field', 'year', 'crop_type')
    list_filter = ('crop_type', 'year')
    search_fields = ('field__name',)
