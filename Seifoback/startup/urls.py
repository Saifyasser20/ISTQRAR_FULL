from rest_framework.routers import DefaultRouter
from .views import ArticleViewSet, GrantApplicationViewSet, MentorViewSet

router = DefaultRouter()
router.register(r'articles', ArticleViewSet, basename='startup-articles')
router.register(r'grants', GrantApplicationViewSet, basename='grants')
router.register(r'mentors', MentorViewSet, basename='mentors')

urlpatterns = router.urls
