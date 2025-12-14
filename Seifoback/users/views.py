from rest_framework import generics, viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.db.models import Q
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    ProfileSerializer,
    TrustScoreSerializer,
)

from .models import User, Profile, TrustScore
from rest_framework.permissions import AllowAny


class SignInView(APIView):
    """Custom sign in view that returns user data with JWT tokens"""
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email', '')
        phone = request.data.get('phone', '')
        username = request.data.get('username', '')
        password = request.data.get('password', '')

        if not password:
            return Response({
                'success': False,
                'message': 'Password is required'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Try to find user by email, phone, or username
        user = None
        if email:
            user = User.objects.filter(email=email).first()
        elif phone:
            user = User.objects.filter(phone_number=phone).first()
        elif username:
            user = User.objects.filter(username=username).first()
        else:
            return Response({
                'success': False,
                'message': 'Email, phone, or username is required'
            }, status=status.HTTP_400_BAD_REQUEST)

        if not user:
            return Response({
                'success': False,
                'message': 'User not found'
            }, status=status.HTTP_404_NOT_FOUND)

        # Authenticate
        auth_user = authenticate(username=user.username, password=password)
        if not auth_user:
            return Response({
                'success': False,
                'message': 'Invalid credentials'
            }, status=status.HTTP_401_UNAUTHORIZED)

        # Generate tokens
        refresh = RefreshToken.for_user(auth_user)

        return Response({
            'success': True,
            'message': 'Login successful',
            'data': {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': {
                    'id': auth_user.id,
                    'username': auth_user.username,
                    'email': auth_user.email,
                    'name': auth_user.get_full_name() or auth_user.username,
                    'phone_number': auth_user.phone_number,
                    'national_id': auth_user.national_id,
                    'role': auth_user.role,
                    'verified': auth_user.verified,
                    'trust_score': float(auth_user.trust_score.score) if hasattr(auth_user, 'trust_score') else 50.0,
                }
            }
        }, status=status.HTTP_200_OK)


class SignUpView(APIView):
    """Custom sign up view that returns user data with JWT tokens"""
    permission_classes = [AllowAny]

    def post(self, request):
        full_name = request.data.get('fullName', '')
        email = request.data.get('email', '')
        phone = request.data.get('phone', '')
        national_id = request.data.get('nationalId', '')
        password = request.data.get('password', '')

        # Validation
        if not email or not password:
            return Response({
                'success': False,
                'message': 'Email and password are required'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Check if user already exists
        if User.objects.filter(email=email).exists():
            return Response({
                'success': False,
                'message': 'User with this email already exists'
            }, status=status.HTTP_400_BAD_REQUEST)

        if phone and User.objects.filter(phone_number=phone).exists():
            return Response({
                'success': False,
                'message': 'User with this phone number already exists'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Create username from email
        username = email.split('@')[0]
        base_username = username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base_username}{counter}"
            counter += 1

        # Create user
        try:
            user = User.objects.create_user(
                username=username,
                email=email,
                password=password,
                phone_number=phone,
                national_id=national_id,
            )

            # Set full name
            if full_name:
                name_parts = full_name.split(' ', 1)
                user.first_name = name_parts[0]
                if len(name_parts) > 1:
                    user.last_name = name_parts[1]

            user.save()

            # Generate tokens
            refresh = RefreshToken.for_user(user)

            return Response({
                'success': True,
                'message': 'Account created successfully',
                'data': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                    'user': {
                        'id': user.id,
                        'username': user.username,
                        'email': user.email,
                        'name': user.get_full_name() or user.username,
                        'phone_number': user.phone_number,
                        'national_id': user.national_id,
                        'role': user.role,
                        'verified': user.verified,
                        'trust_score': float(user.trust_score.score) if hasattr(user, 'trust_score') else 50.0,
                    }
                }
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            return Response({
                'success': False,
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class ForgotPasswordView(APIView):
    """Handle forgot password requests"""
    permission_classes = [AllowAny]

    def post(self, request):
        email_or_phone = request.data.get('emailOrPhone', '')

        if not email_or_phone:
            return Response({
                'success': False,
                'message': 'Email or phone is required'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Find user
        user = User.objects.filter(
            Q(email=email_or_phone) | Q(phone_number=email_or_phone)
        ).first()

        # Always return success to prevent user enumeration
        return Response({
            'success': True,
            'message': 'If an account exists with this email/phone, you will receive a password reset link.'
        }, status=status.HTTP_200_OK)


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]




class UserViewSet(viewsets.ModelViewSet):
    """
    - Admin can view all users
    - Normal users only see themselves
    - Includes /me/ and /trust_score/ endpoints
    """
    queryset = User.objects.all().order_by('id')
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.is_superuser:
            return User.objects.all().order_by('id')
        return User.objects.filter(id=user.id)

    @action(detail=False, methods=['get', 'put', 'patch'], permission_classes=[permissions.IsAuthenticated])
    def me(self, request):
        """Return or update logged-in user's profile + trust score."""
        if request.method == 'GET':
            serializer = UserSerializer(request.user)
            return Response(serializer.data)
        
        # Handle PUT/PATCH
        user = request.user
        data = request.data

        # Update allowed fields
        if 'first_name' in data or 'fullName' in data:
            full_name = data.get('fullName', data.get('first_name', ''))
            if full_name:
                name_parts = full_name.split(' ', 1)
                user.first_name = name_parts[0]
                if len(name_parts) > 1:
                    user.last_name = name_parts[1]

        if 'email' in data:
            user.email = data['email']
        if 'phone_number' in data or 'phone' in data:
            user.phone_number = data.get('phone_number', data.get('phone'))
        if 'national_id' in data or 'nationalId' in data:
            user.national_id = data.get('national_id', data.get('nationalId'))

        user.save()

        # Update profile if needed
        if hasattr(user, 'profile'):
            profile = user.profile
            if 'income_range' in data or 'incomeRange' in data:
                profile.income_range = data.get('income_range', data.get('incomeRange'))
            if 'business_goal' in data or 'businessGoal' in data:
                profile.business_goal = data.get('business_goal', data.get('businessGoal'))
            if 'date_of_birth' in data or 'dateOfBirth' in data:
                profile.date_of_birth = data.get('date_of_birth', data.get('dateOfBirth'))
            profile.save()

        serializer = UserSerializer(user)
        return Response({
            'success': True,
            'message': 'Profile updated successfully',
            'data': serializer.data
        })

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def trust_score(self, request):
        """Return only the trust score."""
        trust = request.user.trust_score
        serializer = TrustScoreSerializer(trust)
        return Response(serializer.data)

    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def change_password(self, request):
        """Change user password."""
        user = request.user
        old_password = request.data.get('oldPassword', request.data.get('old_password', ''))
        new_password = request.data.get('newPassword', request.data.get('new_password', ''))

        if not old_password or not new_password:
            return Response({
                'success': False,
                'message': 'Old password and new password are required'
            }, status=status.HTTP_400_BAD_REQUEST)

        if not user.check_password(old_password):
            return Response({
                'success': False,
                'message': 'Old password is incorrect'
            }, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()

        return Response({
            'success': True,
            'message': 'Password changed successfully'
        })
    
