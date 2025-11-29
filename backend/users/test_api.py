from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth.models import User
from django.urls import reverse


class AuthAPITest(APITestCase):
    def test_signup_success(self):
        """Test successful user signup"""
        url = reverse('api:users-list')  # Adjust if needed
        signup_url = '/api/auth/signup/'
        data = {
            'username': 'newuser',
            'password': 'testpass123',
            'email': 'new@example.com'
        }
        response = self.client.post(signup_url, data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('id', response.data)
        self.assertEqual(response.data['username'], 'newuser')

    def test_signup_duplicate_username(self):
        """Test signup with existing username"""
        User.objects.create_user(username='existing', password='pass')
        signup_url = '/api/auth/signup/'
        data = {
            'username': 'existing',
            'password': 'testpass123'
        }
        response = self.client.post(signup_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_token_obtain(self):
        """Test JWT token generation"""
        user = User.objects.create_user(username='testuser', password='testpass123')
        url = '/api/auth/token/'
        data = {
            'username': 'testuser',
            'password': 'testpass123'
        }
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
