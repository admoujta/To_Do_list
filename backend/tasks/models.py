from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver

class Task(models.Model):
    """
    Modèle Task avec relation Many-to-One avec User
    Un utilisateur peut avoir plusieurs tâches
    """
    
    STATUS_CHOICES = [
        ('pending', '📝 En attente'),
        ('in_progress', '⚙️ En cours'),
        ('completed', '✅ Terminée'),
    ]
    
    PRIORITY_CHOICES = [
        ('low', '🟢 Basse'),
        ('medium', '🟡 Moyenne'),
        ('high', '🔴 Haute'),
    ]
    
    # Relation avec l'utilisateur (ForeignKey)
    user = models.ForeignKey(
        User, 
        on_delete=models.CASCADE,  # Si l'utilisateur est supprimé, ses tâches aussi
        related_name='tasks',       # user.tasks pour accéder aux tâches
        verbose_name='Utilisateur'
    )
    
    # Champs de la tâche
    title = models.CharField(max_length=200, verbose_name='Titre')
    description = models.TextField(blank=True, verbose_name='Description')
    status = models.CharField(
        max_length=20, 
        choices=STATUS_CHOICES, 
        default='pending',
        verbose_name='Statut'
    )
    priority = models.CharField(
        max_length=10,
        choices=PRIORITY_CHOICES,
        default='medium',
        verbose_name='Priorité'
    )
    
    # Dates
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Date de création')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Date de mise à jour')
    due_date = models.DateField(null=True, blank=True, verbose_name='Date d\'échéance')
    
    class Meta:
        verbose_name = 'Tâche'
        verbose_name_plural = 'Tâches'
        ordering = ['-created_at']  # Les plus récentes d'abord
        
        # Index pour optimiser les recherches par utilisateur et statut
        indexes = [
            models.Index(fields=['user', 'status']),
            models.Index(fields=['due_date']),
        ]
    
    def __str__(self):
        return f"{self.title} ({self.get_status_display()})"
    
    @property
    def is_overdue(self):
        """Vérifie si la tâche est en retard"""
        from django.utils import timezone
        if self.due_date and self.status != 'completed':
            return self.due_date < timezone.now().date()
        return False


class UserProfile(models.Model):
    """
    Profil utilisateur étendu (relation One-to-One avec User)
    """
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile',
        verbose_name='Utilisateur'
    )
    bio = models.TextField(max_length=500, blank=True, verbose_name='Biographie')
    # avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)  # ← COMMENTEZ CETTE LIGNE
    phone = models.CharField(max_length=15, blank=True, verbose_name='Téléphone')
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Profil de {self.user.username}"
    
    class Meta:
        verbose_name = 'Profil'
        verbose_name_plural = 'Profils'


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    """Crée automatiquement un profil lors de la création d'un utilisateur"""
    if created:
        UserProfile.objects.create(user=instance)


@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    """Sauvegarde automatique du profil"""
    instance.profile.save()