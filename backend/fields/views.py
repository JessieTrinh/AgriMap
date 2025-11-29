from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Field, CropHistory
from .serializers import FieldSerializer, CropHistorySerializer
from rest_framework_gis.pagination import GeoJsonPagination

class FieldViewSet(viewsets.ModelViewSet):
    serializer_class = FieldSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    pagination_class = GeoJsonPagination

    def get_queryset(self):
        """
        Return fields owned by the current user if authenticated,
        or all fields if user is not authenticated (read-only access)
        """
        if self.request.user.is_authenticated:
            return Field.objects.filter(owner=self.request.user).prefetch_related('crop_history')
        return Field.objects.none()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    @action(detail=True, methods=['post'], url_path='add-crop')
    def add_crop(self, request, pk=None):
        """Add a crop to field's history"""
        field = self.get_object()
        serializer = CropHistorySerializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save(field=field)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['get'], url_path='crop-history')
    def crop_history(self, request, pk=None):
        """Get all crop history for a field"""
        field = self.get_object()
        history = field.crop_history.all()
        serializer = CropHistorySerializer(history, many=True)
        return Response(serializer.data)


class CropHistoryViewSet(viewsets.ModelViewSet):
    serializer_class = CropHistorySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """Return crop history for fields owned by current user"""
        return CropHistory.objects.filter(field__owner=self.request.user)
