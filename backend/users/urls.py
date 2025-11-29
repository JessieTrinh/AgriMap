from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.contrib.auth.models import User


@api_view(['POST'])
def signup(request):
    username = request.data.get('username')
    password = request.data.get('password')
    email = request.data.get('email', '')
    if not username or not password:
        return Response({'detail': 'username and password required'}, status=400)
    if User.objects.filter(username=username).exists():
        return Response({'detail': 'username exists'}, status=400)
    user = User.objects.create_user(username=username, password=password, email=email)
    return Response({'id': user.id, 'username': user.username})


urlpatterns = [
    path('signup/', signup),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
