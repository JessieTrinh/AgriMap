from django.test import TestCase
from django.contrib.auth.models import User
from django.contrib.gis.geos import Point
from users.models import UserProfile


class UserProfileModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='testuser', password='testpass123')

    def test_profile_created_on_user_creation(self):
        """Test that UserProfile is auto-created when User is created"""
        self.assertTrue(hasattr(self.user, 'profile'))
        self.assertIsInstance(self.user.profile, UserProfile)

    def test_profile_farm_location_default_none(self):
        """Test farm_location defaults to None"""
        self.assertIsNone(self.user.profile.farm_location)

    def test_profile_can_set_farm_location(self):
        """Test setting farm_location as Point"""
        location = Point(-106.0, 52.0)
        self.user.profile.farm_location = location
        self.user.profile.save()
        self.user.refresh_from_db()
        self.assertEqual(self.user.profile.farm_location, location)

    def test_profile_str_representation(self):
        """Test string representation"""
        self.assertEqual(str(self.user.profile), 'profile:testuser')
