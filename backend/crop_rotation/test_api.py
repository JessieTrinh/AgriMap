from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth.models import User
from django.contrib.gis.geos import Polygon
from fields.models import Field
from crop_rotation.models import CropRotationEntry


class CropRotationAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='farmer', password='pass123')
        self.client.force_authenticate(user=self.user)
        polygon = Polygon(((0, 0), (0, 1), (1, 1), (1, 0), (0, 0)))
        self.field = Field.objects.create(
            owner=self.user,
            name='Test Field',
            polygon=polygon
        )

    def test_list_crop_rotations(self):
        """Test listing crop rotations"""
        url = '/api/crop-rotation/'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_crop_rotation(self):
        """Test creating a crop rotation entry"""
        url = '/api/crop-rotation/'
        data = {
            'field': self.field.id,
            'year': 2024,
            'crop_type': 'wheat'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(CropRotationEntry.objects.count(), 1)

    def test_filter_by_field(self):
        """Test filtering rotations by field"""
        CropRotationEntry.objects.create(field=self.field, year=2023, crop_type='wheat')
        CropRotationEntry.objects.create(field=self.field, year=2024, crop_type='canola')
        url = f'/api/crop-rotation/?field={self.field.id}'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
