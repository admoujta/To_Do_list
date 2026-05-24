import random
from datetime import datetime, timedelta
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from tasks.models import Task

class Command(BaseCommand):
    help = 'Génère des données de démonstration avec utilisateurs et tâches aléatoires'

    # Liste des titres de tâches
    TITRES = [
        "Finaliser le rapport mensuel",
        "Préparer la présentation client",
        "Répondre aux emails importants",
        "Développer la nouvelle fonctionnalité",
        "Corriger les bugs critiques",
        "Organiser la réunion d'équipe",
        "Mettre à jour la documentation",
        "Faire la revue de code",
        "Planifier les prochaines sprints",
        "Analyser les performances",
        "Rédiger le cahier des charges",
        "Tester l'application mobile",
        "Déployer la version en production",
        "Former les nouveaux membres",
        "Optimiser la base de données",
        "Créer les maquettes UI",
        "Configurer le serveur",
        "Faire le backup des données",
        "Mettre en place la CI/CD",
        "Rédiger les tests unitaires",
        "Améliorer l'interface utilisateur",
        "Faire une analyse de marché",
        "Préparer le budget trimestriel",
        "Mettre à jour le site web",
        "Gérer les réseaux sociaux",
        "Faire un audit de sécurité",
        "Migrer les données",
        "Optimiser les requêtes SQL",
        "Créer des endpoints API",
        "Documenter le projet"
    ]

    # Liste des descriptions
    DESCRIPTIONS = [
        "À faire avant la fin de la semaine",
        "Priorité absolue, à traiter immédiatement",
        "Demande du client, urgent",
        "À vérifier avec l'équipe technique",
        "Documentation à fournir",
        "À relire avant envoi",
        "En attente de validation",
        "À scheduler pour la prochaine release",
        "Nécessite une analyse approfondie",
        "À déléguer à l'équipe",
        "À automatiser si possible",
        "À valider par le responsable",
        "Blocant pour les autres équipes",
        "À faire en collaboration",
        "Nécessite une formation préalable"
    ]

    # Liste des utilisateurs de démonstration
    DEMO_USERS = [
        {"username": "sophie", "password": "sophie123", "email": "sophie@planify.com", "first_name": "Sophie", "last_name": "Martin"},
        {"username": "thomas", "password": "thomas123", "email": "thomas@planify.com", "first_name": "Thomas", "last_name": "Bernard"},
        {"username": "emma", "password": "emma123", "email": "emma@planify.com", "first_name": "Emma", "last_name": "Petit"},
        {"username": "lucas", "password": "lucas123", "email": "lucas@planify.com", "first_name": "Lucas", "last_name": "Dubois"},
        {"username": "julie", "password": "julie123", "email": "julie@planify.com", "first_name": "Julie", "last_name": "Moreau"},
        {"username": "nicolas", "password": "nicolas123", "email": "nicolas@planify.com", "first_name": "Nicolas", "last_name": "Laurent"},
        {"username": "camille", "password": "camille123", "email": "camille@planify.com", "first_name": "Camille", "last_name": "Simon"},
        {"username": "antoine", "password": "antoine123", "email": "antoine@planify.com", "first_name": "Antoine", "last_name": "Michel"},
        {"username": "marine", "password": "marine123", "email": "marine@planify.com", "first_name": "Marine", "last_name": "Lefevre"},
        {"username": "maxime", "password": "maxime123", "email": "maxime@planify.com", "first_name": "Maxime", "last_name": "Roux"}
    ]

    def add_arguments(self, parser):
        parser.add_argument(
            '--users',
            type=int,
            default=10,
            help='Nombre d\'utilisateurs à créer (1-10)'
        )
        parser.add_argument(
            '--tasks',
            type=int,
            default=0,
            help='Nombre de tâches par utilisateur (0 = aléatoire 3-12)'
        )
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Supprime toutes les données existantes avant de générer'
        )

    def handle(self, *args, **options):
        user_count = min(options['users'], 10)
        tasks_per_user = options['tasks']
        clear_existing = options['clear']

        if clear_existing:
            self.stdout.write(self.style.WARNING('Suppression des données existantes...'))
            Task.objects.all().delete()
            # Ne pas supprimer les superusers
            User.objects.exclude(is_superuser=True).delete()
            self.stdout.write(self.style.SUCCESS('Données supprimées !'))

        self.stdout.write(self.style.SUCCESS('🚀 Génération des données de démonstration...\n'))

        # Création des utilisateurs
        created_users = []
        for i in range(user_count):
            user_data = self.DEMO_USERS[i]
            user, created = User.objects.get_or_create(
                username=user_data["username"],
                defaults={
                    "email": user_data["email"],
                    "first_name": user_data["first_name"],
                    "last_name": user_data["last_name"]
                }
            )
            if created:
                user.set_password(user_data["password"])
                user.save()
                created_users.append(user)
                self.stdout.write(f'  ✅ Utilisateur créé : {user.username} (Mot de passe: {user_data["password"]})')
            else:
                self.stdout.write(f'  ⏭️ Utilisateur existe déjà : {user.username}')

        self.stdout.write(self.style.SUCCESS(f'\n📊 {len(created_users)} utilisateurs créés\n'))

        # Création des tâches
        total_tasks = 0
        statuses = ['pending', 'in_progress', 'completed']
        priorities = ['low', 'medium', 'high']

        for user in created_users:
            if tasks_per_user > 0:
                num_tasks = tasks_per_user
            else:
                num_tasks = random.randint(3, 12)

            for j in range(num_tasks):
                # Date aléatoire (entre -30 et +30 jours)
                random_days = random.randint(-30, 30)
                due_date = datetime.now() + timedelta(days=random_days) if random.random() > 0.3 else None
                
                # Statut aléatoire (plus de chances pour pending)
                if random.random() > 0.6:
                    status = random.choice(statuses)
                else:
                    status = 'pending'
                
                task = Task.objects.create(
                    user=user,
                    title=random.choice(self.TITRES),
                    description=random.choice(self.DESCRIPTIONS) if random.random() > 0.3 else "",
                    status=status,
                    priority=random.choice(priorities),
                    due_date=due_date if due_date else None
                )
                total_tasks += 1
            
            self.stdout.write(f'  📝 {num_tasks} tâches créées pour {user.username}')

        # Récapitulatif
        self.stdout.write(self.style.SUCCESS('\n' + '='*50))
        self.stdout.write(self.style.SUCCESS('🎉 GÉNÉRATION TERMINÉE !'))
        self.stdout.write(self.style.SUCCESS('='*50))
        self.stdout.write(f'\n📊 STATISTIQUES :')
        self.stdout.write(f'   👥 Utilisateurs créés : {len(created_users)}')
        self.stdout.write(f'   📋 Tâches créées : {total_tasks}')
        self.stdout.write(f'\n🔐 IDENTIFIANTS DES UTILISATEURS :')
        
        for user in created_users:
            # Trouver le mot de passe correspondant
            password = next((u["password"] for u in self.DEMO_USERS if u["username"] == user.username), "demo123")
            self.stdout.write(f'   • {user.username} / {password}')

        self.stdout.write(self.style.SUCCESS('\n✨ Vous pouvez maintenant vous connecter avec ces comptes !'))