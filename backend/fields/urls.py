from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CropHistoryViewSet

router = DefaultRouter()
router.register(r'crop-history', CropHistoryViewSet, basename='crop-history')

urlpatterns = [
    path('', include(router.urls)),
]
