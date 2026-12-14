<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:163B32,100:467C67&height=210&section=header&text=tempo.&fontSize=82&fontColor=ffffff&fontAlignY=43&desc=Make%20time%20for%20what%20matters.&descSize=17&descAlignY=72" alt="Tempo — Make time for what matters" width="100%" />

# Tempo — Task Management Platform

**A modern workspace for planning, organizing and tracking everyday tasks.**

[![React](https://img.shields.io/badge/React-18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Django](https://img.shields.io/badge/Django-5-092E20?style=for-the-badge&logo=django&logoColor=white)](https://www.djangoproject.com/)
[![REST API](https://img.shields.io/badge/REST_API-DRF-A61B29?style=for-the-badge)](https://www.django-rest-framework.org/)

[![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![JWT](https://img.shields.io/badge/Auth-JWT-343434?style=flat-square&logo=jsonwebtokens)](https://jwt.io/)
[![Vercel](https://img.shields.io/badge/Deployment-Vercel-000000?style=flat-square&logo=vercel)](https://vercel.com/)

[Overview](#overview) · [Features](#features) · [Architecture](#architecture) · [Getting Started](#getting-started) · [API Reference](#api-reference) · [Deployment](#deployment)

</div>

---

## Overview

**Tempo** is a full-stack productivity application combining a React workspace with a Django REST API. It brings task management, daily planning, calendar navigation and progress tracking into a single French-language interface.

The application offers two distinct experiences: a local demo workspace that can be explored without an account, and a personal workspace connected to the backend through JWT authentication. The project demonstrates frontend state management, REST API design, relational data modeling and user-scoped data access.

## Features

| Capability | Description |
| :--- | :--- |
| **Dashboard** | Overview of tasks, daily activity, upcoming deadlines and progress. |
| **Task management** | Create, edit, delete and complete tasks. |
| **Priorities & status** | Organize tasks by low, medium or high priority and track their lifecycle. |
| **Calendar** | Browse deadlines by date and view tasks scheduled for a selected day. |
| **Dedicated views** | Overview, all tasks, today, calendar and completed tasks. |
| **Search** | Find tasks through the search dialog. |
| **Authentication** | Register and sign in using Django and JWT access tokens. |
| **Demo workspace** | Explore the interface without signing in; demo tasks persist in browser storage. |
| **Personal workspace** | Authenticated tasks are retrieved from and saved to the REST API. |
| **Responsive interface** | Navigation and layout adapt to smaller screens. |

### Task lifecycle

```mermaid
flowchart LR
    A["Pending"] --> B["In progress"]
    B --> C["Completed"]
    A --> C
    C --> A
```

## Architecture

```mermaid
flowchart LR
    U["User"] --> F["React / Vite"]
    F <--> L[("Browser storage")]
    F <-->|"HTTP / JSON / JWT"| A["Django REST Framework"]
    A --> S["Authentication & task services"]
    S --> O["Django ORM"]
    O <--> D[("SQLite / PostgreSQL")]
```

| Layer | Technologies |
| :--- | :--- |
| Frontend | React 18, JavaScript, Vite 6, CSS |
| UI | Lucide React, Manrope, Fraunces |
| Backend | Python 3.12, Django 5, Django REST Framework |
| Authentication | Simple JWT, Django authentication |
| Database | SQLite for local development; PostgreSQL via connection URL |
| Deployment | Vercel Python runtime, WhiteNoise for Django static files |

### Data model

```mermaid
erDiagram
    USER ||--o{ TASK : owns
    USER ||--|| USER_PROFILE : has
    TASK {
        int id PK
        int user_id FK
        string title
        text description
        string status
        string priority
        date due_date
        datetime created_at
        datetime updated_at
    }
    USER_PROFILE {
        int id PK
        int user_id FK
        text bio
        string phone
        datetime created_at
    }
```

### Repository structure

```text
To_Do_list/
├── api/
│   └── index.py              # Vercel Python entry point
├── backend/
│   ├── backend/              # Django configuration and root routes
│   ├── tasks/
│   │   ├── migrations/
│   │   ├── management/       # Management commands
│   │   ├── models.py         # Task and user profile models
│   │   ├── serializers.py    # API serialization
│   │   ├── views.py          # Authentication and task endpoints
│   │   ├── urls.py           # REST routes
│   │   └── admin.py
│   └── manage.py
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Workspace and application state
│   │   ├── Dashboard.jsx     # Dashboard and calendar components
│   │   ├── Dialogs.jsx       # Task, search and authentication dialogs
│   │   ├── api.js            # HTTP client
│   │   ├── task-data.js      # Demo data and date utilities
│   │   └── styles.css
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── requirements.txt
├── vercel.json
└── README.md
```

## Getting Started

### 1. Prerequisites

- Python 3.12
- Node.js 22 recommended, with npm
- Git

### 2. Clone the repository

```bash
git clone https://github.com/admoujta/To_Do_list.git
cd To_Do_list
```

### 3. Start the backend

From the repository root:

```bash
python -m venv .venv
```

Activate the environment:

| Platform | Command |
| :--- | :--- |
| macOS / Linux | `source .venv/bin/activate` |
| Windows PowerShell | `.\.venv\Scripts\Activate.ps1` |

```bash
python -m pip install -r requirements.txt
cd backend
python manage.py migrate
python manage.py runserver
```

SQLite is used automatically when no database connection URL is configured. For the Django administration interface, optionally run `python manage.py createsuperuser` from the backend directory.

### 4. Start the frontend

Open another terminal at the repository root:

```bash
cd frontend
npm ci
npm run dev
```

| Service | Address |
| :--- | :--- |
| Tempo workspace | http://localhost:3000 |
| Django REST API | http://127.0.0.1:8000/api/ |
| Django administration | http://127.0.0.1:8000/admin/ |

> Vite proxies local API requests to Django at port 8000. If the backend runs on another port, set `TEMPO_API_TARGET` before starting Vite.

### Development checks

```bash
# Backend — from backend/
python manage.py check

# Frontend — from frontend/
npm run build
```

## API Reference

All application endpoints are prefixed with `/api/`.

| Method | Endpoint | Authentication | Description |
| :--- | :--- | :---: | :--- |
| POST | `/api/register/` | No | Register a user and obtain tokens |
| POST | `/api/login/` | No | Authenticate and obtain tokens |
| GET | `/api/me/` | JWT | Retrieve current user information |
| GET | `/api/tasks/` | JWT | List personal tasks |
| POST | `/api/tasks/` | JWT | Create a task |
| GET | `/api/tasks/{id}/` | JWT | Retrieve a task |
| PUT / PATCH | `/api/tasks/{id}/` | JWT | Update a task |
| DELETE | `/api/tasks/{id}/` | JWT | Delete a task |
| GET | `/api/tasks/stats/` | JWT | Retrieve task statistics |
| POST | `/api/tasks/{id}/complete/` | JWT | Mark a task as completed |
| POST | `/api/generate-tasks/` | JWT | Generate example tasks |

### Example — create a task

```bash
curl -X POST http://127.0.0.1:8000/api/tasks/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Review project documentation","priority":"high","status":"pending"}'
```

Use the access token returned by registration or login in place of the placeholder.

## Configuration

The backend reads operating-system environment variables. The root `.env.example` documents the expected values; Django does not automatically load that file.

| Variable | Purpose |
| :--- | :--- |
| `SECRET_KEY` | Django signing secret; use a strong, unique value in production |
| `DEBUG` | Debug mode; keep disabled in production |
| `DATABASE_URL` | PostgreSQL connection URL; omit locally for SQLite |
| `ALLOWED_HOSTS` | Comma-separated permitted backend hostnames |
| `CORS_ALLOWED_ORIGINS` | Comma-separated permitted frontend origins |
| `CSRF_TRUSTED_ORIGINS` | Comma-separated trusted origins for CSRF checks |
| `VITE_API_BASE_URL` | Frontend API base URL for separate deployments |
| `TEMPO_API_TARGET` | Optional local Vite proxy target |

For local debugging, set `DEBUG=True` in the backend process environment if needed. Never commit real credentials or tokens.

## Deployment

The repository includes a Vercel configuration for the Django backend. Deploy the frontend and backend as separate services.

**Backend (repository root)**

1. Import the repository into Vercel and use the root configuration.
2. Provision a PostgreSQL database.
3. Set the production environment variables described above, including `DATABASE_URL` (or `POSTGRES_URL`).
4. Deploy. The configured build command runs migrations and collects static files.

**Frontend (`frontend/`)**

1. Create a separate Vercel project with `frontend` as its root directory.
2. Use the Vite build command `npm run build` and output directory `dist`.
3. Set `VITE_API_BASE_URL=https://your-backend.vercel.app/api` before building.
4. Add the deployed frontend origin to the backend CORS configuration.

## Security & Data Access

- Django authentication and JWT bearer tokens protect the task endpoints.
- The backend scopes task queries to the authenticated user and assigns task ownership server-side.
- Database credentials and deployment configuration are supplied through environment variables.
- Demo tasks and the frontend session are stored in the browser.

Before production use, review token storage and expiry, enforce password validation at registration, configure rate limiting, use HTTPS and add automated authorization tests. These are hardening recommendations, not claims of completed security audits.

## Roadmap

- [ ] Automated frontend and backend regression tests
- [ ] Improved session management and token refresh
- [ ] Password reset and account recovery
- [ ] Recurring tasks and deadline reminders
- [ ] Additional productivity analytics

---

<div align="center">

### Developed by Moujtahid Adam

[![GitHub](https://img.shields.io/badge/GitHub-admoujta-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/admoujta)

**Plan with clarity. Work with focus. Make progress.**

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:163B32,100:467C67&height=100&section=footer" width="100%" alt="" />

</div>
