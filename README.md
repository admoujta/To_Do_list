<img src="frontend/src/assets/tempo-ribbon.webp" align="right" width="240" alt="Tempo's signature ribbon artwork" />

<sub>PERSONAL PRODUCTIVITY / FULL-STACK APPLICATION</sub>

# tempo.

### Less noise. More focus.

A calmer way to organize your day, manage deadlines and see your progress.

Tempo is a personal task workspace with a French-language interface, a local demo you can explore without signing in, and a connected account for your own tasks.

[Get started](#run-tempo-locally) · [Explore the product](#a-workspace-built-around-your-day) · [Technical documentation](#under-the-hood)

<br clear="both" />

---

## A workspace built around your day

| | Experience |
| :--- | :--- |
| **01 / Overview** | See what needs your attention, monitor progress and anticipate upcoming deadlines. |
| **02 / All tasks** | Create, edit, search and organize tasks by priority, status and due date. |
| **03 / Today** | Focus on the tasks scheduled for the current day. |
| **04 / Calendar** | Navigate between dates and plan upcoming work. |
| **05 / Completed** | Keep track of finished tasks and see what you've accomplished. |

> **One task at a time.** Each task has a title, an optional description, a priority, a status and an optional deadline.

### Two ways to work

<table>
<tr>
<td width="50%" valign="top">

**Explore freely**

Try the demo workspace without creating an account. Changes are saved locally in your browser.

</td>
<td width="50%" valign="top">

**Make it yours**

Register or sign in to create a personal workspace. Your tasks are managed through the Django API and associated with your account.

</td>
</tr>
</table>

## Designed with intention

Tempo's visual language is built around warm paper tones, deep plum and soft coral, paired with Fraunces and Manrope typography.

| Palette | Role |
| :--- | :--- |
| ![#F8F7F4](https://img.shields.io/badge/%20-F8F7F4?style=flat-square) `#F8F7F4` | Paper |
| ![#371E3E](https://img.shields.io/badge/%20-371E3E?style=flat-square) `#371E3E` | Plum |
| ![#E78374](https://img.shields.io/badge/%20-E78374?style=flat-square) `#E78374` | Coral |
| ![#F8ECE6](https://img.shields.io/badge/%20-F8ECE6?style=flat-square) `#F8ECE6` | Peach |

The interface includes responsive navigation, a calendar, progress indicators, task dialogs and contextual feedback. Its design prioritizes a readable, focused workspace over visual clutter.

---

## Run Tempo locally

**Requirements:** Python 3.12, Node.js (22 recommended), npm and Git.

```bash
git clone https://github.com/admoujta/To_Do_list.git
cd To_Do_list
```

**Terminal 01 — Django**

```bash
python -m venv .venv
```

Activate the environment: `source .venv/bin/activate` on macOS/Linux, or `.\.venv\Scripts\Activate.ps1` in Windows PowerShell.

```bash
python -m pip install -r requirements.txt
cd backend
python manage.py migrate
python manage.py runserver
```

**Terminal 02 — React**

From the repository root:

```bash
cd frontend
npm ci
npm run dev
```

Open **[localhost:3000](http://localhost:3000)** to explore Tempo.

The API runs at `http://127.0.0.1:8000/api/`. Vite forwards local API requests to Django; SQLite is selected automatically if no database URL is configured.

---

## Under the hood

```text
  React / Vite                    Django REST Framework
  ┌─────────────────┐             ┌──────────────────┐
  │ Workspace       │  HTTP/JSON  │ Authentication   │
  │ Calendar        │ ◄─────────► │ Task endpoints   │
  │ Task dialogs    │     JWT     │ Django ORM       │
  └────────┬────────┘             └────────┬─────────┘
           │                               │
     Browser storage                SQLite / PostgreSQL
     (demo + session)               (personal tasks)
```

| Frontend | Backend | Persistence |
| :--- | :--- | :--- |
| React 18 · Vite 6 · JavaScript | Python 3.12 · Django 5 · DRF · Simple JWT | SQLite · PostgreSQL |

<details>
<summary><strong>01 — Repository structure</strong></summary>

<br />

```text
To_Do_list/
├── api/index.py              # Vercel entry point
├── backend/
│   ├── backend/              # Settings and root routing
│   ├── tasks/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── migrations/
│   │   └── management/
│   └── manage.py
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Dialogs.jsx
│   │   ├── api.js
│   │   ├── task-data.js
│   │   └── styles.css
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── requirements.txt
└── vercel.json
```

</details>

<details>
<summary><strong>02 — REST API reference</strong></summary>

<br />

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| POST | `/api/register/` | Create an account |
| POST | `/api/login/` | Obtain JWT tokens |
| GET | `/api/me/` | Current user |
| GET, POST | `/api/tasks/` | List or create tasks |
| GET, PUT, PATCH, DELETE | `/api/tasks/{id}/` | Retrieve, update or delete a task |
| GET | `/api/tasks/stats/` | Task statistics |
| POST | `/api/tasks/{id}/complete/` | Complete a task |
| POST | `/api/generate-tasks/` | Generate example tasks |

All endpoints except registration and login require an authenticated user.

```bash
curl -X POST http://127.0.0.1:8000/api/tasks/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Plan the week","priority":"high","status":"pending"}'
```

</details>

<details>
<summary><strong>03 — Data model and access control</strong></summary>

<br />

- A Django user can own multiple tasks and has one extended user profile.
- Task statuses: `pending`, `in_progress`, `completed`.
- Priorities: `low`, `medium`, `high`.
- JWT bearer authentication is required for personal task operations.
- Task queries are scoped to the current user; ownership is assigned by the server.
- Demo data and frontend session information are persisted in browser storage.

For production hardening, review token storage, password validation, rate limiting and automated authorization tests.

</details>

<details>
<summary><strong>04 — Environment and deployment</strong></summary>

<br />

The backend reads environment variables from the process environment. Refer to the root `.env.example` for configuration; Django does not load it automatically.

| Variable | Purpose |
| :--- | :--- |
| `SECRET_KEY` | Django signing secret |
| `DEBUG` | Debug mode; disable in production |
| `DATABASE_URL` | PostgreSQL connection string; omit locally for SQLite |
| `ALLOWED_HOSTS` | Allowed backend hostnames |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origins |
| `CSRF_TRUSTED_ORIGINS` | Trusted CSRF origins |
| `VITE_API_BASE_URL` | API base URL for separately hosted frontend |
| `TEMPO_API_TARGET` | Local development proxy override |

**Vercel backend:** use the repository root, provision PostgreSQL, configure the environment variables and deploy. The included build command applies migrations and collects static files.

**Vercel frontend:** create a separate project rooted at `frontend/`, build with `npm run build`, serve `dist`, and set `VITE_API_BASE_URL=https://your-backend.vercel.app/api`. Configure the backend to allow the deployed frontend origin.

Never commit actual credentials or access tokens.

</details>

<details>
<summary><strong>05 — Development checks and next steps</strong></summary>

<br />

```bash
# From backend/
python manage.py check

# From frontend/
npm run build
```

Potential improvements: automated regression tests, stronger session management, password recovery, recurring tasks and deadline reminders.

</details>

---

<sub>DESIGNED & DEVELOPED BY</sub>

**[Moujtahid Adam](https://github.com/admoujta)**  
Full-stack development · Software engineering

*Make room for what matters.*
