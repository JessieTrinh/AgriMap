from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from users.views import UserViewSet
from fields.views import FieldViewSet
from crop_rotation.views import CropRotationViewSet
from layers.views import LayersView
from dashboard.views import DashboardSummary

router = routers.DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'fields', FieldViewSet, basename='field')
router.register(r'crop-rotation', CropRotationViewSet, basename='crop-rotation')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include((router.urls, 'api'))),
    path('api/layers/soil-zones/', LayersView.as_view({'get': 'soil_zones'})),
    path('api/layers/crop-districts/', LayersView.as_view({'get': 'crop_districts'})),
    path('api/layers/ndvi/', LayersView.as_view({'get': 'ndvi'})),
    path('api/dashboard/summary/', DashboardSummary.as_view({'get': 'get'})),
    path('api/auth/', include('users.urls')),
]
