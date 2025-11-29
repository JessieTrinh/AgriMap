from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth.models import User
from django.contrib.gis.geos import Polygon
from fields.models import Field


class FieldAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='farmer', password='pass123')
        self.client.force_authenticate(user=self.user)
        self.polygon_coords = [[[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]]]

    def test_list_fields(self):
        """Test listing fields"""
        url = '/api/fields/'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_field(self):
        """Test creating a field"""
        url = '/api/fields/'
        data = {
            'type': 'Feature',
            'properties': {
                'name': 'New Field'
            },
            'geometry': {
                'type': 'Polygon',
                'coordinates': self.polygon_coords
            }
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Field.objects.count(), 1)
        field = Field.objects.first()
        self.assertEqual(field.name, 'New Field')
        self.assertEqual(field.owner, self.user)

    def test_create_field_unauthenticated(self):
        """Test that unauthenticated users cannot create fields"""
        self.client.force_authenticate(user=None)
        url = '/api/fields/'
        data = {
            'type': 'Feature',
            'properties': {'name': 'Test'},
            'geometry': {'type': 'Polygon', 'coordinates': self.polygon_coords}
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
