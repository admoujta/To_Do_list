from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'tasks', views.TaskViewSet, basename='task')

urlpatterns = [
    # API Routes
    path('', include(router.urls)),
    
    # Authentification
    path('register/', views.register, name='register'),
    path('login/', views.login, name='login'),
    
    # Utilisateur
    path('me/', views.get_current_user, name='me'),
    
    # Génération aléatoire
    path('generate-tasks/', views.generate_random_tasks, name='generate-tasks'),
]