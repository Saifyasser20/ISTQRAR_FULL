from rest_framework.routers import DefaultRouter
from .views import UserViewSet, RegisterView, SignInView, SignUpView, ForgotPasswordView
from django.urls import path, include

router = DefaultRouter()
router.register('users', UserViewSet, basename='users')

urlpatterns = [
    # Custom auth endpoints (frontend-friendly)
    path('auth/signin/', SignInView.as_view(), name='signin'),
    path('auth/signup/', SignUpView.as_view(), name='signup'),
    path('auth/forgot-password/', ForgotPasswordView.as_view(), name='forgot-password'),
    
    # Legacy register endpoint
    path('register/', RegisterView.as_view(), name='register'),
    
    # User CRUD
    path('', include(router.urls)),
]
