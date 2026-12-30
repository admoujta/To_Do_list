<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/todo-list-logo-dark.webp">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/todo-list-logo.webp">
  <img src="docs/assets/todo-list-logo-dark.webp" alt="To Do List — checklist logo" width="224">
</picture>

# To Do List

**Personal Productivity &amp; Task Management**

Less noise. More focus.

A modern full-stack workspace for managing tasks, planning deadlines and tracking meaningful progress.

![Full Stack](https://img.shields.io/badge/Full--Stack-Application-371E3E?style=flat-square)
![Interface](https://img.shields.io/badge/Interface-French-B45347?style=flat-square)
![Demo](https://img.shields.io/badge/Demo-No_Sign--In_Required-2D705D?style=flat-square)
![API](https://img.shields.io/badge/API-REST-5B4362?style=flat-square)

![React](https://img.shields.io/badge/React-18-371E3E?style=for-the-badge&logo=react&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-371E3E?style=for-the-badge&logo=javascript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-371E3E?style=for-the-badge&logo=vite&logoColor=white)

![Python](https://img.shields.io/badge/Python-3.12-B45347?style=for-the-badge&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-5-B45347?style=for-the-badge&logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/Django_REST-Framework-B45347?style=for-the-badge)

![SQLite](https://img.shields.io/badge/SQLite-2D705D?style=for-the-badge&logo=sqlite&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-2D705D?style=for-the-badge&logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Authentication-5B4362?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Deployment-5B4362?style=for-the-badge&logo=vercel&logoColor=white)

[Overview](#overview) · [Features](#features) · [Architecture](#architecture) · [Quick start](#quick-start) · [API](#rest-api) · [Deployment](#deployment)

</div>

---

## Overview

**To Do List** transforms the traditional to-do list into a focused personal productivity workspace. It combines a responsive React interface, a Django REST API and a relational data model to help users manage tasks, organize deadlines and track completion from a single workspace.

The application offers two independent experiences: a browser-based demo for immediate exploration, and an authenticated workspace for account-specific tasks.

| **5** workspace views | **3** task statuses | **3** priority levels | **2** workspace modes |
| :---: | :---: | :---: | :---: |
| Overview, Tasks, Today, Calendar, Completed | Pending, In progress, Completed | Low, Medium, High | Demo and personal account |

## Features

| Module | Capabilities |
| :--- | :--- |
| 📊 **Dashboard** | Daily summary, completion percentage, status breakdown and upcoming deadlines |
| ✅ **Task management** | Create, read, edit, delete, complete and reopen tasks |
| 🔍 **Search & organization** | Search tasks, filter by status and priority, sort by deadline or priority |
| 📅 **Interactive calendar** | Navigate months, select dates and review scheduled tasks |
| 🎯 **Today** | Focus on tasks due today and track daily completion |
| 🗂️ **Completed** | Review finished tasks and reopen them when needed |
| 🔐 **Authentication** | Register, sign in and access personal tasks using JWT bearer authentication |
| 💾 **Persistence** | Browser storage in demo mode; database persistence in account mode |
| 📱 **Responsive UI** | Adaptable navigation, task dialogs and contextual feedback |

### Two ways to work

<table>
<tr>
<td width="50%" valign="top">

**Demo workspace**

- No account required
- Preloaded example tasks
- Create and edit tasks directly
- Changes stay in browser storage
- No API needed for demo task operations

</td>
<td width="50%" valign="top">

**Personal workspace**

- Register or sign in
- Access account-specific task records
- Create, edit and delete through the API
- Store tasks in the relational database
- Sign out to return to the demo

</td>
</tr>
</table>

> [!NOTE]
> Demo tasks and authenticated tasks are separate. Creating an account does not automatically import demo tasks.

### Keyboard shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` / `⌘ + K` | Open task search |
| `N` | Create a task when the workspace is ready |
| `Esc` | Close the mobile navigation |

## Architecture

To Do List separates presentation, REST communication, application logic and persistence. The React workspace uses local state and browser storage for the demo, while authenticated operations are sent to Django.

```mermaid
flowchart TD
    U["User"] --> UI["React 18 · Vite"]
    UI --> M{"Workspace mode"}
    M -->|Demo| LS["Browser localStorage"]
    M -->|Authenticated| API["Django REST API"]
    API --> AUTH["Simple JWT authentication"]
    AUTH --> V["Task views · serializers"]
    V --> ORM["Django ORM"]
    ORM --> DB[("SQLite / PostgreSQL")]
    classDef ui fill:#F8ECE6,stroke:#E78374,color:#371E3E
    classDef storage fill:#E9F3EF,stroke:#2D806A,color:#174936
    classDef logic fill:#F0E8F2,stroke:#82618A,color:#371E3E
    class U,UI,M ui
    class API,AUTH,V,ORM logic
    class LS,DB storage
```

| Layer | Implementation | Responsibility |
| :--- | :--- | :--- |
| Presentation | React, JavaScript, CSS | Workspace views, dialogs, navigation and interaction |
| Development tooling | Vite, npm | Development server, API proxy and frontend build |
| Communication | Fetch API, HTTP/JSON | REST requests, bearer headers and error handling |
| Application | Django, Django REST Framework | Authentication endpoints, serializers and CRUD operations |
| Data access | Django ORM | Model relationships, queries and migrations |
| Persistence | SQLite, PostgreSQL, localStorage | Local demo and database-backed account data |

## Technology stack

| Technology | Role |
| :--- | :--- |
| **React 18** | Component-based interface and state management |
| **JavaScript** | Frontend application logic |
| **Vite 6** | Development server and frontend bundling |
| **CSS** | Responsive layout and visual system |
| **Lucide React** | Interface icons |
| **Fraunces · Manrope** | Self-hosted typography via Fontsource |
| **Python 3.12 · Django 5** | Backend development and application framework |
| **Django REST Framework** | REST API, validation and serialization |
| **Simple JWT** | Token-based authentication |
| **SQLite · PostgreSQL** | Relational database options for local and hosted environments |
| **django-cors-headers** | Cross-origin request configuration |
| **WhiteNoise** | Backend static file serving |
| **Vercel** | Deployment configuration |

## Data model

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

| Task property | Description |
| :--- | :--- |
| `title` | Required task name, up to 200 characters |
| `description` | Optional task details |
| `status` | `pending`, `in_progress` or `completed` |
| `priority` | `low`, `medium` or `high` |
| `due_date` | Optional deadline |
| `created_at`, `updated_at` | Automatically managed timestamps |

Task ownership is assigned server-side. Authenticated task queries are filtered by the current user. The model indexes the user/status combination and due date.

## Quick start

**Prerequisites:** Git, Python 3.12, Node.js (22 recommended) and npm.

### 1. Clone the repository

```bash
git clone https://github.com/admoujta/To_Do_list.git
cd To_Do_list
```

### 2. Start the backend

From the repository root:

```bash
python -m venv .venv
```

Activate the virtual environment:

**macOS / Linux**

```bash
source .venv/bin/activate
```

**Windows PowerShell**

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies, apply migrations and launch Django:

```bash
python -m pip install -r requirements.txt
cd backend
python manage.py migrate
python manage.py runserver
```

### 3. Start the frontend

In a new terminal, from the repository root:

```bash
cd frontend
npm ci
npm run dev
```

### 4. Explore the application

| Service | Local address |
| :--- | :--- |
| **React workspace** | [http://localhost:3000](http://localhost:3000) |
| **Django API** | [http://127.0.0.1:8000/api/](http://127.0.0.1:8000/api/) |
| **Django admin** | [http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/) |

> [!TIP]
> Start with demo mode to explore the interface immediately. To test registration and personal task persistence, keep both the frontend and backend running. SQLite is selected automatically when no database URL is configured.

## REST API

All routes below are relative to the backend origin.

| Method | Endpoint | Purpose | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/register/` | Create an account and obtain tokens | Public |
| `POST` | `/api/login/` | Obtain JWT tokens | Public |
| `GET` | `/api/me/` | Retrieve current user | JWT |
| `GET` | `/api/tasks/` | List personal tasks | JWT |
| `POST` | `/api/tasks/` | Create a task | JWT |
| `GET` | `/api/tasks/{id}/` | Retrieve a task | JWT |
| `PUT` / `PATCH` | `/api/tasks/{id}/` | Update a task | JWT |
| `DELETE` | `/api/tasks/{id}/` | Delete a task | JWT |
| `GET` | `/api/tasks/stats/` | Task statistics | JWT |
| `POST` | `/api/tasks/{id}/complete/` | Mark a task complete | JWT |
| `POST` | `/api/generate-tasks/` | Generate example tasks | JWT |

<details>
<summary><strong>Example — Create a task using the REST API</strong></summary>

Use the access token returned by registration or login.

```bash
curl -X POST http://127.0.0.1:8000/api/tasks/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Plan the week","priority":"high","status":"pending"}'
```

</details>

## Project structure

```text
To_Do_list/
├── api/
│   └── index.py              # Vercel backend entry point
├── backend/
│   ├── backend/              # Django settings and root routing
│   ├── tasks/
│   │   ├── models.py         # Task and user profile models
│   │   ├── serializers.py    # REST serialization
│   │   ├── views.py          # Authentication and task operations
│   │   ├── urls.py           # API routes
│   │   ├── migrations/
│   │   └── management/
│   └── manage.py
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Workspace state and navigation
│   │   ├── Dashboard.jsx     # Calendar, task list and progress
│   │   ├── Dialogs.jsx       # Task, search and account dialogs
│   │   ├── api.js            # REST client
│   │   ├── task-data.js      # Demo tasks and date utilities
│   │   └── styles.css        # Visual system
│   ├── package.json
│   └── vite.config.js
├── docs/assets/              # README branding (light and dark)
├── .env.example
├── requirements.txt
├── vercel.json
└── README.md
```

## Design system

The French-language interface uses warm paper tones, deep plum and soft coral. The checklist logo reflects the same identity, with an alternative for GitHub's dark theme. Fraunces and Manrope balance character with readability.

| Color | Token | Purpose |
| :--- | :--- | :--- |
| ![Paper](https://img.shields.io/badge/%20-F8F7F4?style=flat-square) | `#F8F7F4` | Paper background |
| ![Plum](https://img.shields.io/badge/%20-371E3E?style=flat-square) | `#371E3E` | Primary text and identity |
| ![Coral](https://img.shields.io/badge/%20-E78374?style=flat-square) | `#E78374` | Accent |
| ![Peach](https://img.shields.io/badge/%20-F8ECE6?style=flat-square) | `#F8ECE6` | Soft surfaces |

The interface includes a responsive sidebar, calendar navigation, keyboard shortcuts, focusable dialogs and task-operation feedback.

## Deployment

The project includes configuration for deploying the Django backend on **Vercel** and can use a separately hosted Vite frontend.

### Environment variables

See [`.env.example`](.env.example) for backend configuration. Set variables in your process environment or hosting dashboard; Django does not automatically load the example file.

| Variable | Purpose |
| :--- | :--- |
| `SECRET_KEY` | Django signing secret |
| `DEBUG` | Set to `False` for production |
| `DATABASE_URL` | PostgreSQL connection string; omit for local SQLite |
| `ALLOWED_HOSTS` | Allowed backend hostnames |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origins |
| `CSRF_TRUSTED_ORIGINS` | Trusted CSRF origins |
| `VITE_API_BASE_URL` | API URL for a separately hosted frontend |
| `TEMPO_API_TARGET` | Local Vite proxy target override |

1. **Backend:** use the repository root, provision PostgreSQL, configure the environment variables and deploy using the included [Vercel configuration](vercel.json). Its build command applies migrations and collects static files.
2. **Frontend:** create a separate project rooted at `frontend/`. Use `npm run build`, output directory `dist`, and set `VITE_API_BASE_URL` to your deployed backend URL with the `/api` suffix.
3. Allow the deployed frontend origin in the backend CORS configuration.

> [!IMPORTANT]
> Never commit real secrets or access tokens. Configure a unique production secret and use HTTPS. The current frontend stores its access token in browser storage; production hardening should address token storage, password validation, rate limiting and automated authorization coverage.

## Development checks

Run these checks from the repository root after installing dependencies and activating the Python environment:

```bash
python backend/manage.py check
npm --prefix frontend run build
```

For a functional smoke test, create a demo task, change its priority, mark it complete, reload the page, then sign in to check account-specific persistence.

## Roadmap

Potential enhancements for future iterations:

- [ ] Automated regression and authorization tests
- [ ] Stronger session management and password recovery
- [ ] Recurring tasks and deadline reminders
- [ ] Additional productivity insights

---

<div align="center">

**Developed by [Moujtahid Adam](https://github.com/admoujta)**

Full-Stack Development · Software Engineering

[GitHub](https://github.com/admoujta) · [Report an issue](https://github.com/admoujta/To_Do_list/issues)

*Make room for what matters.*

</div>
