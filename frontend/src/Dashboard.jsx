import { useState } from 'react'
import {
  ArrowDown, ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, CircleCheck,
  ClipboardList, Clock3, ListTodo, Minus, Plus, SlidersHorizontal, Sparkles, X,
} from 'lucide-react'
import {
  dateKey, formatDueDate, formatLongDate, formatMonth, priorities, statuses,
} from './task-data'

export function Hero({ name, tasks, onToday }) {
  const today = dateKey()
  const remaining = tasks.filter((task) => task.due_date === today && task.status !== 'completed').length

  return (
    <section className="hero" aria-label="Résumé du jour">
      <div className="hero-content">
        <div className="hero-kicker"><Sparkles size={14} /> Aujourd’hui</div>
        <h2>Bonjour, {name}.</h2>
        <p>{remaining ? `${remaining} tâche${remaining > 1 ? 's' : ''} à faire aujourd’hui.` : 'Tu es à jour pour aujourd’hui.'}</p>
        <button className="hero-link" onClick={onToday}>Voir ma journée <ArrowRight size={15} /></button>
      </div>
    </section>
  )
}

const tabs = [
  ['all', 'Toutes'],
  ['pending', 'À faire'],
  ['in_progress', 'En cours'],
  ['completed', 'Terminées'],
]
const priorityOrder = { high: 0, medium: 1, low: 2 }
const sorters = {
  default: () => 0,
  due: (a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999'),
  priority: (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority],
}

function TaskRow({ task, onEdit, onToggle, busy }) {
  const done = task.status === 'completed'
  const inProgress = task.status === 'in_progress'
  const overdue = task.due_date && task.due_date < dateKey() && !done

  return (
    <li className={`task-row ${done ? 'task-done' : ''}`}>
      <button
        type="button"
        className={`task-check ${done ? 'is-checked' : inProgress ? 'is-in-progress' : ''}`}
        aria-label={`${done ? 'Rouvrir' : 'Terminer'} « ${task.title} »`}
        title={statuses[task.status]}
        aria-pressed={done}
        disabled={busy}
        onClick={() => onToggle(task)}
      >
        {done && <Check size={13} strokeWidth={2.6} />}
        {inProgress && <Minus size={12} />}
      </button>
      <button className="task-main" onClick={() => onEdit(task)}>
        <span className="task-title">{task.title}</span>
        <span className="task-description">{task.description || statuses[task.status]}</span>
      </button>
      <span className={`priority-pill ${task.priority}`}><span />{priorities[task.priority]}</span>
      <span className={`task-due ${overdue ? 'is-overdue' : ''}`}>
        {task.due_date ? <><CalendarDays size={14} /> {formatDueDate(task.due_date)}</> : '—'}
      </span>
      <button className="icon-button task-open" aria-label={`Modifier « ${task.title} »`} onClick={() => onEdit(task)}>
        <ChevronRight size={17} />
      </button>
    </li>
  )
}

export function TaskList({ title = 'Mes tâches', tasks, busyTask, onEdit, onToggle, onCreate, showTabs = true, loading, loadError, onReload }) {
  const [tab, setTab] = useState('all')
  const [priority, setPriority] = useState('all')
  const [sort, setSort] = useState('default')
  const [filterOpen, setFilterOpen] = useState(false)
  const filtered = tasks
    .filter((task) => (tab === 'all' || task.status === tab) && (priority === 'all' || task.priority === priority))
    .sort(sorters[sort])
  const hasFilter = priority !== 'all' || sort !== 'default'

  return (
    <section className="task-section" aria-label={title}>
      <div className="section-heading">
        <h2>{title} <span className="section-count">{tasks.length}</span></h2>
        {showTabs && (
          <div className="filter-control" onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFilterOpen(false)
          }}>
            <button className={`subtle-button ${hasFilter ? 'filter-active' : ''}`} onClick={() => setFilterOpen(!filterOpen)} aria-expanded={filterOpen}>
              <SlidersHorizontal size={15} /> Filtrer {hasFilter && <span className="filter-dot" />}
            </button>
            {filterOpen && (
              <div className="filter-popover">
                <label>Priorité
                  <select value={priority} onChange={(event) => setPriority(event.target.value)}>
                    <option value="all">Toutes les priorités</option>
                    {Object.entries(priorities).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
                  </select>
                </label>
                <label>Trier par
                  <select value={sort} onChange={(event) => setSort(event.target.value)}>
                    <option value="default">Ordre initial</option>
                    <option value="due">Échéance</option>
                    <option value="priority">Priorité</option>
                  </select>
                </label>
                <button className="text-button" onClick={() => { setPriority('all'); setSort('default') }}>
                  <X size={14} /> Réinitialiser
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="task-card surface">
        {showTabs && (
          <div className="task-tabs" aria-label="Filtrer par statut">
            {tabs.map(([key, label]) => (
              <button className={tab === key ? 'active' : ''} key={key} onClick={() => setTab(key)} aria-pressed={tab === key}>{label}</button>
            ))}
          </div>
        )}
        {filtered.length > 0 && (
          <>
            <div className="task-columns" aria-hidden="true">
              <span>Tâche</span><span>Priorité</span><span>Échéance {sort === 'due' && <ArrowDown size={12} />}</span>
            </div>
            <ul className="task-list">
              {filtered.map((task) => <TaskRow key={task.id} task={task} onEdit={onEdit} onToggle={onToggle} busy={busyTask === task.id} />)}
            </ul>
          </>
        )}
        {filtered.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon"><ClipboardList size={23} /></span>
            <p>{loading ? 'Chargement des tâches…' : loadError || 'Aucune tâche à afficher'}</p>
            {loadError && <button className="subtle-button" onClick={onReload}>Réessayer</button>}
            {!loading && !loadError && tasks.length === 0 && <button className="subtle-button" onClick={onCreate}><Plus size={15} /> Ajouter une tâche</button>}
            {!loading && !loadError && tasks.length > 0 && <button className="text-button" onClick={() => { setTab('all'); setPriority('all') }}>Afficher toutes les tâches</button>}
          </div>
        )}
      </div>
    </section>
  )
}

export function Progress({ tasks }) {
  const completed = tasks.filter((task) => task.status === 'completed').length
  const current = tasks.filter((task) => task.status === 'in_progress').length
  const pending = tasks.length - completed - current
  const percentage = tasks.length ? Math.round(completed / tasks.length * 100) : 0

  return (
    <section className="progress-card surface">
      <div className="card-heading">
        <span className="card-icon progress-icon"><CircleCheck size={17} /></span><h2>Ta progression</h2>
      </div>
      <div className="progress-content">
        <div className="progress-ring" style={{ '--progress': `${percentage}%` }} role="img" aria-label={`${percentage} % des tâches terminées`}>
          <div><strong>{percentage}<span>%</span></strong></div>
        </div>
        <div className="progress-summary"><strong>{completed} sur {tasks.length}</strong><span>tâches terminées</span></div>
      </div>
      <ul className="progress-legend">
        <li><i className="legend-done" />Terminées <strong>{completed}</strong></li>
        <li><i className="legend-current" />En cours <strong>{current}</strong></li>
        <li><i className="legend-pending" />À faire <strong>{pending}</strong></li>
      </ul>
    </section>
  )
}

export function Upcoming({ tasks, onEdit, onCalendar }) {
  const next = tasks
    .filter((task) => task.status !== 'completed' && task.due_date > dateKey())
    .sort(sorters.due)
    .slice(0, 3)

  return (
    <section className="upcoming-card surface">
      <div className="card-heading">
        <span className="card-icon upcoming-icon"><CalendarDays size={17} /></span><h2>À venir</h2>
        <button className="icon-button" onClick={onCalendar} aria-label="Ouvrir le calendrier"><ArrowRight size={17} /></button>
      </div>
      {next.length > 0 ? (
        <ul className="upcoming-list">
          {next.map((task) => (
            <li key={task.id}>
              <button onClick={() => onEdit(task)}>
                <span className="date-tile"><strong>{Number(task.due_date.slice(-2))}</strong><span>{formatMonth(task.due_date)}</span></span>
                <span className="upcoming-title">{task.title}<small>{statuses[task.status]}</small></span>
                <ChevronRight size={15} />
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="muted upcoming-empty">Aucune échéance à venir.</p>}
    </section>
  )
}

const week = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
const monthFormat = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })

export function Calendar({ tasks, selected, onSelect }) {
  const [month, setMonth] = useState(() => new Date(`${selected.slice(0, 7)}-01T12:00:00`))
  const first = new Date(month.getFullYear(), month.getMonth(), 1, 12)
  const offset = (first.getDay() + 6) % 7
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const length = Math.ceil((days + offset) / 7) * 7
  const tasksByDate = new Map()
  for (const task of tasks) {
    if (!task.due_date) continue
    const dailyTasks = tasksByDate.get(task.due_date) || []
    dailyTasks.push(task)
    tasksByDate.set(task.due_date, dailyTasks)
  }

  function changeMonth(amount) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + amount, 1, 12))
  }

  return (
    <section className="calendar surface" aria-label="Calendrier des tâches">
      <div className="calendar-heading">
        <h2>{monthFormat.format(month)}</h2>
        <div>
          <button className="icon-button" aria-label="Mois précédent" onClick={() => changeMonth(-1)}><ChevronLeft size={20} /></button>
          <button className="subtle-button" onClick={() => { setMonth(new Date()); onSelect(dateKey()) }}>Aujourd’hui</button>
          <button className="icon-button" aria-label="Mois suivant" onClick={() => changeMonth(1)}><ChevronRight size={20} /></button>
        </div>
      </div>
      <div className="calendar-grid">
        {week.map((day) => <span className="calendar-day-label" key={day}>{day}</span>)}
        {Array.from({ length }, (_, index) => {
          const day = new Date(month.getFullYear(), month.getMonth(), index - offset + 1, 12)
          const key = dateKey(day)
          const count = tasksByDate.get(key)?.length || 0
          const isOutside = day.getMonth() !== month.getMonth()
          return (
            <button key={key} aria-label={`${formatLongDate(day)}, ${count} tâche${count === 1 ? '' : 's'}`} aria-pressed={selected === key} aria-current={key === dateKey() ? 'date' : undefined}
              className={`calendar-day ${isOutside ? 'day-outside' : ''}`}
              onClick={() => { if (isOutside) setMonth(day); onSelect(key) }}>
              {day.getDate()}
              {count > 0 && <span className="day-count">{count} <span>tâche{count !== 1 ? 's' : ''}</span></span>}
            </button>
          )
        })}
      </div>
    </section>
  )
}

export function TodayDetails({ tasks }) {
  const completed = tasks.filter((task) => task.status === 'completed').length
  return (
    <section className="surface day-summary">
      <div className="card-heading"><span className="card-icon upcoming-icon"><Clock3 size={17} /></span><h2>Résumé du jour</h2></div>
      <p><ListTodo size={18} /> {tasks.length - completed} à faire</p>
      <p><CircleCheck size={18} /> {completed} terminée{completed === 1 ? '' : 's'}</p>
    </section>
  )
}
