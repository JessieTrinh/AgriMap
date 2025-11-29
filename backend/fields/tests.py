from django.test import TestCase
from django.contrib.auth.models import User
from django.contrib.gis.geos import Polygon
from fields.models import Field


class FieldModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='farmer', password='pass123')
        # Create a simple polygon (square)
        self.polygon = Polygon(((0, 0), (0, 1), (1, 1), (1, 0), (0, 0)))

    def test_create_field(self):
        """Test creating a field with polygon"""
        field = Field.objects.create(
            owner=self.user,
            name='Test Field',
            polygon=self.polygon
        )
        self.assertEqual(field.name, 'Test Field')
        self.assertEqual(field.owner, self.user)
        self.assertIsNotNone(field.polygon)

    def test_field_size_ha_calculation(self):
        """Test hectare calculation (approximate)"""
        field = Field.objects.create(
            owner=self.user,
            name='Test Field',
            polygon=self.polygon
        )
        size = field.size_ha()
        self.assertIsNotNone(size)
        self.assertGreater(size, 0)

    def test_field_str_representation(self):
        """Test string representation"""
        field = Field.objects.create(
            owner=self.user,
            name='North Field',
            polygon=self.polygon
        )
        self.assertIn('North Field', str(field))
        self.assertIn('farmer', str(field))
