import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowRight, CalendarDays, CalendarRange, ChevronRight, CircleCheck, LayoutGrid, ListTodo,
  LogIn, LogOut, Menu, Plus, Search, Sparkles, X,
} from 'lucide-react'
import { request } from './api'
import { Calendar, Hero, Progress, TaskList, TodayDetails, Upcoming } from './Dashboard'
import { AuthDialog, defaultTaskDate, SearchDialog, TaskDialog } from './Dialogs'
import { dateKey, formatLongDate, makeDemoTasks, readStorage } from './task-data'

const pages = {
  overview: { label: 'Vue d’ensemble', icon: LayoutGrid },
  tasks: { label: 'Toutes les tâches', icon: ListTodo },
  today: { label: 'Aujourd’hui', icon: CalendarDays },
  calendar: { label: 'Calendrier', icon: CalendarRange },
  completed: { label: 'Terminées', icon: CircleCheck },
}
const DEMO_KEY = 'tempo.demo.tasks'
const SESSION_KEY = 'tempo.session'

function Brand() {
  return <><span className="brand-mark"><Sparkles size={23} strokeWidth={1.8} /></span><span className="brand-name">tempo<span>.</span></span></>
}

export default function App() {
  const [page, setPage] = useState('overview')
  const [demoTasks, setDemoTasks] = useState(() => readStorage(DEMO_KEY, null) ?? makeDemoTasks())
  const [session, setSession] = useState(() => readStorage(SESSION_KEY, null))
  const [serverTasks, setServerTasks] = useState([])
  const [loading, setLoading] = useState(Boolean(session))
  const [loadError, setLoadError] = useState('')
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [busyTask, setBusyTask] = useState(null)
  const busy = useRef(false)
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [selectedDate, setSelectedDate] = useState(dateKey)
  const tasks = session ? serverTasks : demoTasks
  const today = dateKey()
  const name = session?.username || 'Camille'
  const todayTasks = tasks.filter((task) => task.due_date === today)
  const todayCount = todayTasks.filter((task) => task.status !== 'completed').length
  const sessionRef = useRef(session)
  sessionRef.current = session

  useEffect(() => { localStorage.setItem(DEMO_KEY, JSON.stringify(demoTasks)) }, [demoTasks])
  useEffect(() => {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else localStorage.removeItem(SESSION_KEY)
  }, [session])

  const endSession = useCallback((message) => {
    sessionRef.current = null
    setSession(null)
    setServerTasks([])
    setLoadError('')
    setLoading(false)
    setDialog(null)
    setNotice(message)
  }, [])

  useEffect(() => {
    if (!session) return
    const controller = new AbortController()
    setLoading(true)
    setLoadError('')
    request('/tasks/', { token: session.access, signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setServerTasks(Array.isArray(data) ? data : data.results)
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error.status === 401) endSession('Ta session a expiré. Reconnecte-toi pour retrouver tes tâches.')
        else setLoadError(error.message)
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [session, loadAttempt, endSession])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 4400)
    return () => clearTimeout(timer)
  }, [notice])

  const openNew = useCallback(() => setDialog({ type: 'task', date: defaultTaskDate(page, selectedDate) }), [page, selectedDate])

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !dialog) {
        event.preventDefault()
        setDialog({ type: 'search' })
      }
      if (event.key === 'Escape') setMobileMenu(false)
      if (dialog || event.target.closest?.('input, textarea, select, [contenteditable]')) return
      if (!event.metaKey && !event.ctrlKey && !event.altKey && event.key.toLowerCase() === 'n' && !loading && !loadError) {
        event.preventDefault()
        openNew()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [dialog, openNew, loading, loadError])

  function navigate(next) {
    setPage(next)
    setMobileMenu(false)
    window.scrollTo(0, 0)
  }

  function openEdit(task) {
    setDialog({ type: 'task', task })
  }

  function openAuth(mode) {
    setMobileMenu(false)
    setDialog({ type: 'auth', mode })
  }

  async function authenticate(mode, data) {
    const account = await request(`/${mode}/`, { method: 'POST', data })
    setLoading(true)
    setServerTasks([])
    setSession({ access: account.access, username: account.username })
    navigate('overview')
    setNotice(mode === 'register' ? 'Ton compte Tempo est prêt.' : 'Connexion réussie.')
  }

  async function mutate(path, options, update) {
    const activeSession = sessionRef.current
    if (!activeSession) {
      setDemoTasks((current) => update(current))
      return
    }
    try {
      const result = await request(path, { ...options, token: activeSession.access })
      if (sessionRef.current === activeSession) setServerTasks((current) => update(current, result))
    } catch (error) {
      if (error.status === 401 && sessionRef.current === activeSession) {
        endSession('Ta session a expiré. Reconnecte-toi pour retrouver tes tâches.')
      }
      throw error
    }
  }

  async function saveTask(data, task) {
    const id = task?.id ?? (crypto.randomUUID?.() || `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`)
    await mutate(task ? `/tasks/${task.id}/` : '/tasks/', { method: task ? 'PATCH' : 'POST', data },
      (current, result) => {
        const saved = result || { ...task, ...data, id }
        return task ? current.map((item) => item.id === id ? saved : item) : [saved, ...current]
      })
    setNotice(task ? 'Tâche mise à jour.' : 'Tâche ajoutée.')
  }

  async function deleteTask(task) {
    await mutate(`/tasks/${task.id}/`, { method: 'DELETE' }, (current) => current.filter((item) => item.id !== task.id))
    setNotice('Tâche supprimée.')
  }

  async function toggleTask(task) {
    if (busy.current) return
    busy.current = true
    setBusyTask(task.id)
    const status = task.status === 'completed' ? 'pending' : 'completed'
    try {
      await mutate(`/tasks/${task.id}/`, { method: 'PATCH', data: { status } },
        (current, result) => current.map((item) => item.id === task.id ? result || { ...item, status } : item))
      setNotice(status === 'completed' ? 'Tâche terminée.' : 'Tâche rouverte.')
    } catch (error) {
      if (error.status !== 401) setNotice(error.message)
    } finally {
      busy.current = false
      setBusyTask(null)
    }
  }

  const listProps = { busyTask, onEdit: openEdit, onToggle: toggleTask, onCreate: openNew, loading, loadError, onReload: () => setLoadAttempt((attempt) => attempt + 1) }
  const pageTasks = {
    overview: tasks,
    tasks,
    today: todayTasks,
    completed: tasks.filter((task) => task.status === 'completed'),
    calendar: tasks.filter((task) => task.due_date === selectedDate),
  }
  const listTitle = page === 'calendar' ? formatLongDate(new Date(`${selectedDate}T12:00:00`)) : 'Mes tâches'

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Aller au contenu</a>
      {mobileMenu && <button className="mobile-scrim" aria-label="Fermer la navigation" onClick={() => setMobileMenu(false)} />}
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`} aria-label="Menu principal">
        <div className="sidebar-top">
          <button className="brand" onClick={() => navigate('overview')} aria-label="Tempo, accueil"><Brand /></button>
          <button className="icon-button mobile-close" onClick={() => setMobileMenu(false)} aria-label="Fermer le menu"><X size={21} /></button>
        </div>
        <nav className="sidebar-nav" aria-label="Espace de travail">
          <p className="nav-label">Espace de travail</p>
          {Object.entries(pages).map(([key, { label, icon: Icon }]) => (
            <button className={`nav-item ${page === key ? 'nav-active' : ''}`} key={key} onClick={() => navigate(key)} aria-current={page === key ? 'page' : undefined}>
              <Icon size={18} />{label}
              {key === 'today' && todayCount > 0 && <span className="nav-count">{todayCount}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {!session && (
            <div className="demo-card">
              <div><Sparkles size={15} /><strong>Mode démo</strong></div>
              <p>Tes tâches sont enregistrées sur cet appareil.</p>
              <button className="text-button" onClick={() => openAuth('register')}>Créer un compte <ArrowRight size={14} /></button>
            </div>
          )}
          <button className="profile-button" onClick={() => session ? endSession('Tu es déconnecté.') : openAuth('login')}>
            <span className="avatar" aria-hidden="true">{name.slice(0, 1).toLocaleUpperCase('fr-FR')}</span>
            <span className="profile-details"><strong>{name}</strong><small>{session ? 'Se déconnecter' : 'Se connecter'}</small></span>
            {session ? <LogOut size={16} /> : <LogIn size={16} />}
          </button>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="topbar-inner">
            <button className="icon-button mobile-menu" aria-label="Ouvrir le menu" aria-expanded={mobileMenu} onClick={() => setMobileMenu(true)}><Menu size={22} /></button>
            <div className="breadcrumbs"><span>Mon espace</span><ChevronRight size={14} /><strong>{pages[page].label}</strong></div>
            <button className="search-trigger" onClick={() => setDialog({ type: 'search' })}>
              <Search size={17} /><span>Rechercher…</span><kbd aria-hidden="true">{/Mac|iPhone|iPad/i.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd>
            </button>
          </div>
        </header>

        <main className="workspace-content" id="main">
          <div className="page-heading">
            <div>
              <p className="page-date"><CalendarDays size={15} /> <time dateTime={today}>{formatLongDate(new Date())}</time></p>
              <h1>{pages[page].label}</h1>
            </div>
            <button className="primary-button new-task" onClick={openNew} disabled={loading || Boolean(loadError)}><Plus size={19} /> <span>Nouvelle tâche</span></button>
          </div>

          {page === 'overview' && <Hero name={name} tasks={tasks} onToday={() => navigate('today')} />}
          {page === 'calendar' && <Calendar tasks={tasks} selected={selectedDate} onSelect={setSelectedDate} />}

          <div className={`dashboard-grid ${['overview', 'today'].includes(page) ? 'with-aside' : ''}`}>
            <TaskList key={page} title={listTitle} tasks={pageTasks[page]} showTabs={page !== 'completed'} {...listProps} />
            {page === 'overview' && <aside className="insights" aria-label="Suivi des tâches">
              <Progress tasks={tasks} />
              <Upcoming tasks={tasks} onEdit={openEdit} onCalendar={() => navigate('calendar')} />
            </aside>}
            {page === 'today' && <TodayDetails tasks={todayTasks} />}
          </div>
        </main>
      </div>

      {dialog?.type === 'task' && <TaskDialog key={dialog.task?.id || 'new'} task={dialog.task} initialDate={dialog.date} onClose={() => setDialog(null)} onSave={saveTask} onDelete={deleteTask} />}
      {dialog?.type === 'search' && <SearchDialog tasks={tasks} onClose={() => setDialog(null)} onSelect={openEdit} />}
      {dialog?.type === 'auth' && <AuthDialog initialMode={dialog.mode} onClose={() => setDialog(null)} onAuth={authenticate} />}
      <div className="toast-region" aria-live="polite">{notice && <div className="toast"><span>{notice}</span><button className="icon-button" aria-label="Fermer la notification" onClick={() => setNotice('')}><X size={17} /></button></div>}</div>
    </div>
  )
}
