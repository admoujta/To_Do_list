from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import User
from .models import Task, UserProfile

class TaskInline(admin.TabularInline):
    """Affiche les tâches dans la page utilisateur"""
    model = Task
    extra = 0
    fields = ['title', 'status', 'priority', 'created_at']
    readonly_fields = ['created_at']
    
class UserProfileInline(admin.StackedInline):
    """Affiche le profil dans la page utilisateur"""
    model = UserProfile
    can_delete = False
    
class CustomUserAdmin(UserAdmin):
    """Personnalisation de l'admin utilisateur"""
    inlines = [UserProfileInline, TaskInline]
    list_display = ['username', 'email', 'first_name', 'last_name', 'is_staff', 'tasks_count']
    list_filter = ['is_staff', 'is_superuser', 'groups']
    
    def tasks_count(self, obj):
        return obj.tasks.count()
    tasks_count.short_description = 'Nombre de tâches'

# Réenregistrer User avec l'admin personnalisé
admin.site.unregister(User)
admin.site.register(User, CustomUserAdmin)

@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ['title', 'user', 'status', 'priority', 'created_at', 'due_date']
    list_filter = ['status', 'priority', 'created_at', 'user']
    search_fields = ['title', 'description', 'user__username']
    list_editable = ['status', 'priority']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('Informations', {
            'fields': ('title', 'description', 'user')
        }),
        ('Statut et Priorité', {
            'fields': ('status', 'priority')
        }),
        ('Dates', {
            'fields': ('due_date', 'created_at', 'updated_at')
        }),
    )

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'phone', 'created_at']
    search_fields = ['user__username', 'phone']