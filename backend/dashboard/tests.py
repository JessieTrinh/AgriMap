from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth.models import User
from django.contrib.gis.geos import Point, Polygon
from fields.models import Field
from crop_rotation.models import CropRotationEntry


class DashboardAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='farmer', password='pass123')
        self.user.profile.farm_location = Point(-106.0, 52.0)
        self.user.profile.save()
        self.client.force_authenticate(user=self.user)

    def test_dashboard_summary_unauthenticated(self):
        """Test dashboard summary for unauthenticated user"""
        self.client.force_authenticate(user=None)
        url = '/api/dashboard/summary/'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('weather', response.data)
        self.assertIn('soil_zone', response.data)
        self.assertIn('crop_district', response.data)
        self.assertIn('rotation_warnings', response.data)

    def test_dashboard_summary_authenticated(self):
        """Test dashboard summary for authenticated user"""
        url = '/api/dashboard/summary/'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsInstance(response.data['rotation_warnings'], list)

    def test_rotation_warnings_cereal_sequence(self):
        """Test rotation warning for consecutive cereals"""
        polygon = Polygon(((0, 0), (0, 1), (1, 1), (1, 0), (0, 0)))
        field = Field.objects.create(owner=self.user, name='Test Field', polygon=polygon)
        
        # Create 3 consecutive cereal years
        CropRotationEntry.objects.create(field=field, year=2022, crop_type='wheat')
        CropRotationEntry.objects.create(field=field, year=2023, crop_type='barley')
        CropRotationEntry.objects.create(field=field, year=2024, crop_type='wheat')
        
        url = '/api/dashboard/summary/'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        warnings = response.data['rotation_warnings']
        self.assertGreater(len(warnings), 0)
        self.assertIn('Test Field', warnings[0])

    def test_no_warnings_for_rotation(self):
        """Test no warnings when rotation is proper"""
        polygon = Polygon(((0, 0), (0, 1), (1, 1), (1, 0), (0, 0)))
        field = Field.objects.create(owner=self.user, name='Test Field', polygon=polygon)
        
        CropRotationEntry.objects.create(field=field, year=2022, crop_type='wheat')
        CropRotationEntry.objects.create(field=field, year=2023, crop_type='canola')
        CropRotationEntry.objects.create(field=field, year=2024, crop_type='lentils')
        
        url = '/api/dashboard/summary/'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        warnings = response.data['rotation_warnings']
        self.assertEqual(len(warnings), 0)
