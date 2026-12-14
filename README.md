<div align="center">

# 🌐 To_Do_List

### A Modern Full-Stack Web Portal

[![Django](https://img.shields.io/badge/Django-5.x-092E20?style=for-the-badge&logo=django&logoColor=white)](https://www.djangoproject.com/)
[![DRF](https://img.shields.io/badge/Django_REST_Framework-3.x-ff1709?style=for-the-badge&logo=django&logoColor=white)](https://www.django-rest-framework.org/)
[![React](https://img.shields.io/badge/React-18.x-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](CONTRIBUTING.md)
[![Made with ❤️](https://img.shields.io/badge/Made%20with-%E2%9D%A4%EF%B8%8F-red?style=flat-square)](https://github.com/)

</div>

---

## 📖 Project Description

**Portail** is a full-stack web portal application built with **Django** on the backend and **React** on the frontend. It provides a robust, scalable foundation for building modern web applications featuring secure authentication, a real-time dashboard, and a clean REST API — all in one cohesive project.

Whether you're a beginner learning full-stack development or an experienced developer looking for a solid starting template, Portail is designed to be clean, readable, and easy to extend.

> 💡 **Backend** serves data through a RESTful API · **Frontend** consumes it and renders a beautiful, responsive UI.

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| 🐍 **Backend** | Django 5.x | Web framework & business logic |
| 🔌 **API** | Django REST Framework | RESTful API endpoints |
| ⚛️ **Frontend** | React 18.x | UI component library |
| 🟨 **Language** | JavaScript (ES6+) | Frontend scripting |
| 🗄️ **Database** | SQLite / PostgreSQL | Data persistence |
| 🐙 **Version Control** | GitHub | Source control & collaboration |

---

## 🚀 Déploiement Vercel + PostgreSQL

Ce dépôt est prêt pour héberger le backend Django sur Vercel avec une base PostgreSQL.

### 1️⃣ Créer la base de données

Dans Vercel :

1. Importez le projet depuis GitHub.
2. Ouvrez le projet Vercel.
3. Allez dans **Storage / Marketplace**.
4. Ajoutez une base **Postgres** (Neon, Supabase, ou autre fournisseur proposé).
5. Copiez l'URL de connexion PostgreSQL.

### 2️⃣ Variables d'environnement Vercel

Ajoutez ces variables dans **Project Settings > Environment Variables** :

```env
SECRET_KEY=une-cle-django-longue-et-secrete
DEBUG=False
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require
ALLOWED_HOSTS=.vercel.app,votre-domaine.com
CORS_ALLOWED_ORIGINS=https://votre-frontend.vercel.app
CSRF_TRUSTED_ORIGINS=https://votre-backend.vercel.app
```

> Si Vercel injecte automatiquement `POSTGRES_URL` au lieu de `DATABASE_URL`, créez aussi une variable `DATABASE_URL` avec la même valeur.

### 3️⃣ Déployer

Le fichier `vercel.json` route toutes les requêtes vers Django via `api/index.py`.
Le build lance automatiquement :

```bash
python backend/manage.py collectstatic --noinput
```

### 4️⃣ Lancer les migrations sur PostgreSQL

Après avoir créé la base, lancez les migrations avec la vraie valeur de `DATABASE_URL` :

```bash
cd backend
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require" python manage.py migrate
```

Puis créez un administrateur si nécessaire :

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require" python manage.py createsuperuser
```

### 5️⃣ Endpoints utiles

| Endpoint | Description |
|---|---|
| `/api/register/` | Inscription |
| `/api/login/` | Connexion JWT |
| `/api/tasks/` | CRUD des tâches |
| `/api/me/` | Utilisateur connecté |
| `/admin/` | Admin Django |

---

## 📁 Project Structure

```
portail/
├── 📂 backend/               # Django REST API
│   ├── core/                 # Main Django app
│   │   ├── models.py         # Database models
│   │   ├── views.py          # API views
│   │   ├── serializers.py    # DRF serializers
│   │   └── urls.py           # App URL routes
│   ├── portail/              # Django project config
│   │   ├── settings.py       # Project settings
│   │   ├── urls.py           # Root URL config
│   │   └── wsgi.py           # WSGI entry point
│   ├── manage.py             # Django CLI
│   └── .env                  # Backend environment variables
│
├── 📂 frontend/              # React Application
│   ├── public/               # Static public assets
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Page-level components
│   │   ├── services/         # API call functions
│   │   ├── App.js            # Root component
│   │   └── index.js          # React entry point
│   ├── package.json          # Node dependencies
│   └── .env                  # Frontend environment variables
│
├── requirements.txt          # Python dependencies for Vercel and local backend
├── vercel.json               # Vercel build and routing config
└── 📄 README.md              # You are here!
```

---

## ⚙️ Backend Setup

> **Prerequisites:** Python 3.10+ must be installed on your machine.

### 1️⃣ Navigate to the backend directory

```bash
cd backend
```

### 2️⃣ Create a virtual environment

```bash
python -m venv venv
```

### 3️⃣ Activate the virtual environment

**Windows:**
```bash
venv\Scripts\activate
```

**Mac / Linux:**
```bash
source venv/bin/activate
```

> ✅ You'll see `(venv)` appear in your terminal — that means it's working!

### 4️⃣ Install dependencies

```bash
pip install -r ../requirements.txt
```

### 5️⃣ Apply database migrations

```bash
python manage.py migrate
```

### 6️⃣ Start the Django development server

```bash
python manage.py runserver
```

> 🚀 The API is now live at **http://127.0.0.1:8000**

---

## 💻 Frontend Setup

> **Prerequisites:** Node.js 18+ and npm must be installed.

### 1️⃣ Navigate to the frontend directory

```bash
cd frontend
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Start the React development server

```bash
npm start
```

> 🚀 The app is now live at **http://localhost:3000**

Tempo s’ouvre sur un espace de démonstration. Les tâches de cet espace sont
enregistrées dans le navigateur. L’inscription et la connexion utilisent l’API
Django, que le serveur Vite joint à l’adresse `http://127.0.0.1:8000` en local.
Si Django utilise un autre port, démarre Vite avec la variable
`TEMPO_API_TARGET`. Par exemple, `TEMPO_API_TARGET=http://127.0.0.1:8017 npm start`.

---

## 🌍 Application URLs

| Service | URL | Description |
|---|---|---|
| 🐍 Django API | `http://127.0.0.1:8000` | REST API & Django Admin |
| ⚛️ React App | `http://localhost:3000` | Frontend user interface |
| 🔧 Admin Panel | `http://127.0.0.1:8000/admin` | Django administration dashboard |
| 📡 API Root | `http://127.0.0.1:8000/api/` | API endpoint explorer |

---

## ✨ Features

- 🔐 **Authentication** — Secure login, registration, and token-based session management
- 📊 **Dashboard** — Interactive overview with real-time data and statistics
- 👥 **User Management** — Admin interface for creating, editing, and managing users
- 🔗 **API Integration** — Clean REST API consumed seamlessly by the React frontend
- 📱 **Responsive UI** — Mobile-first design that works on all screen sizes
- 🛡️ **Protected Routes** — Route-level access control for authenticated users
- 🌙 **Modern UX** — Clean, intuitive interface built with best practices

---

## 🐙 GitHub Setup

Get your project on GitHub with these steps:

```bash
# Initialize a new Git repository
git init

# Stage all files
git add .

# Create your first commit
git commit -m "Initial commit"

# Rename branch to main
git branch -M main

# Link your remote repository (replace with your actual URL)
git remote add origin YOUR_REPOSITORY_URL

# Push to GitHub
git push -u origin main
```

> 💡 Replace `YOUR_REPOSITORY_URL` with your actual GitHub repository URL,  
> e.g. `https://github.com/your-username/portail.git`

---

## 🔐 Environment Variables

Create the following `.env` files — **never commit these to Git!**

### `backend/.env`

```env
# Django
SECRET_KEY=your-very-secret-django-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database (leave blank to use default SQLite)
DATABASE_URL=postgresql://user:password@localhost:5432/portail_db

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

### `frontend/.env`

```env
# À définir si le frontend et Django sont hébergés séparément.
VITE_API_BASE_URL=https://votre-backend.vercel.app/api
```

> ⚠️ Add `.env` to your `.gitignore` to keep secrets out of version control.

```bash
# .gitignore
.env
venv/
__pycache__/
node_modules/
*.pyc
```

---

## 🚀 Future Improvements

Here are some planned features and enhancements:

- [ ] 🌐 **Multi-language support** (i18n / l10n)
- [ ] 📧 **Email notifications** via SMTP or SendGrid
- [ ] 🔔 **Real-time notifications** using Django Channels & WebSockets
- [ ] 🧪 **Automated testing** with pytest and React Testing Library
- [ ] 🐳 **Docker support** for simplified deployment
- [ ] ☁️ **Cloud deployment** guide (AWS / Railway / Render)
- [ ] 📈 **Analytics dashboard** with charts and data visualization
- [ ] 🎨 **Dark mode** toggle

---

## 📄 License

This project is licensed under the **MIT License** — feel free to use, modify, and distribute it.

```
MIT License

Copyright (c) 2024 Portail Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.
```

See the full [LICENSE](LICENSE) file for details.

---

<div align="center">

Made with ❤️ by the **Portail Team**

⭐ If you find this project useful, please give it a star on GitHub!

</div>
