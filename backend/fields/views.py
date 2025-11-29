from rest_framework import viewsets, permissions
from .models import Field
from .serializers import FieldSerializer
from rest_framework_gis.pagination import GeoJsonPagination

class FieldViewSet(viewsets.ModelViewSet):
    queryset = Field.objects.all()
    serializer_class = FieldSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    pagination_class = GeoJsonPagination

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
