from rest_framework import viewsets, permissions
from .models import CropRotationEntry
from .serializers import CropRotationSerializer

class CropRotationViewSet(viewsets.ModelViewSet):
    queryset = CropRotationEntry.objects.all().order_by('-year')
    serializer_class = CropRotationSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        field = self.request.query_params.get('field')
        qs = super().get_queryset()
        if field:
            qs = qs.filter(field_id=field)
        return qs
