from rest_framework import viewsets, permissions
from .models import Field
from .serializers import FieldSerializer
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
            return Field.objects.filter(owner=self.request.user)
        return Field.objects.none()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
