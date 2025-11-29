from django.contrib.gis import admin
from .models import UserProfile

@admin.register(UserProfile)
class UserProfileAdmin(admin.GISModelAdmin):
    list_display = ('user', 'default_timezone')
    search_fields = ('user__username',)
