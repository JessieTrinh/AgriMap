from django.test import TestCase
from django.contrib.auth.models import User
from django.contrib.gis.geos import Polygon
from fields.models import Field
from crop_rotation.models import CropRotationEntry


class CropRotationModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='farmer', password='pass123')
        polygon = Polygon(((0, 0), (0, 1), (1, 1), (1, 0), (0, 0)))
        self.field = Field.objects.create(
            owner=self.user,
            name='Test Field',
            polygon=polygon
        )

    def test_create_crop_rotation_entry(self):
        """Test creating a crop rotation entry"""
        entry = CropRotationEntry.objects.create(
            field=self.field,
            year=2024,
            crop_type='wheat'
        )
        self.assertEqual(entry.year, 2024)
        self.assertEqual(entry.crop_type, 'wheat')
        self.assertEqual(entry.field, self.field)

    def test_unique_field_year_constraint(self):
        """Test that field+year is unique"""
        CropRotationEntry.objects.create(
            field=self.field,
            year=2024,
            crop_type='wheat'
        )
        with self.assertRaises(Exception):  # IntegrityError
            CropRotationEntry.objects.create(
                field=self.field,
                year=2024,
                crop_type='barley'
            )

    def test_crop_choices(self):
        """Test that crop_type uses valid choices"""
        entry = CropRotationEntry.objects.create(
            field=self.field,
            year=2024,
            crop_type='canola'
        )
        self.assertEqual(entry.crop_type, 'canola')
        self.assertIn(entry.crop_type, [c[0] for c in CropRotationEntry.CROP_CHOICES])
