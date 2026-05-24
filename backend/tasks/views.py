from rest_framework import viewsets, permissions, status, generics
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Task
from .serializers import TaskSerializer, UserSerializer
import random
from datetime import datetime, timedelta

# ========== AUTHENTIFICATION ==========

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """Inscription d'un nouvel utilisateur"""
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response({'error': 'Username et password requis'}, status=400)
    
    if User.objects.filter(username=username).exists():
        return Response({'error': 'Utilisateur existe déjà'}, status=400)
    
    user = User.objects.create_user(username=username, password=password)
    refresh = RefreshToken.for_user(user)
    
    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'username': username
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """Connexion d'un utilisateur"""
    username = request.data.get('username')
    password = request.data.get('password')
    
    user = authenticate(username=username, password=password)
    
    if user:
        refresh = RefreshToken.for_user(user)
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'username': username
        })
    else:
        return Response({'error': 'Identifiants incorrects'}, status=401)


# ========== GESTION DES TÂCHES ==========

class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Task.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        tasks = self.get_queryset()
        return Response({
            'total': tasks.count(),
            'pending': tasks.filter(status='pending').count(),
            'in_progress': tasks.filter(status='in_progress').count(),
            'completed': tasks.filter(status='completed').count(),
            'high_priority': tasks.filter(priority='high').count(),
        })
    
    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        task = self.get_object()
        task.status = 'completed'
        task.save()
        return Response({'status': 'completed'})


# ========== GÉNÉRATION DE DONNÉES ALÉATOIRES ==========

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_random_tasks(request):
    """Génère des tâches aléatoires pour l'utilisateur connecté"""
    
    TITRES = [
        "Finaliser le rapport mensuel", "Préparer la présentation client",
        "Répondre aux emails importants", "Développer la nouvelle fonctionnalité",
        "Corriger les bugs critiques", "Organiser la réunion d'équipe",
        "Mettre à jour la documentation", "Faire la revue de code",
        "Planifier les prochaines sprints", "Analyser les performances",
        "Rédiger le cahier des charges", "Tester l'application mobile"
    ]
    
    DESCRIPTIONS = [
        "À faire avant la fin de la semaine", "Priorité absolue, à traiter immédiatement",
        "Demande du client, urgent", "À vérifier avec l'équipe technique",
        "Documentation à fournir", "À relire avant envoi", "En attente de validation"
    ]
    
    STATUS = ['pending', 'in_progress', 'completed']
    PRIORITIES = ['low', 'medium', 'high']
    
    count = request.data.get('count', 5)
    count = min(count, 20)  # Maximum 20 tâches
    
    created_tasks = []
    
    for i in range(count):
        random_days = random.randint(-14, 30)
        due_date = datetime.now() + timedelta(days=random_days) if random.random() > 0.4 else None
        
        task = Task.objects.create(
            user=request.user,
            title=random.choice(TITRES),
            description=random.choice(DESCRIPTIONS) if random.random() > 0.5 else "",
            status=random.choice(STATUS),
            priority=random.choice(PRIORITIES),
            due_date=due_date if due_date else None
        )
        created_tasks.append(task)
    
    serializer = TaskSerializer(created_tasks, many=True)
    return Response({
        'message': f'{count} tâches générées',
        'tasks': serializer.data
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_current_user(request):
    """Récupère les informations de l'utilisateur connecté"""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)