import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CalendarDays, Eye, EyeOff, ListTodo, Search, Trash2, X } from 'lucide-react'
import { dateKey, formatDueDate, priorities, statuses } from './task-data'

function Modal({ title, children, onClose, className = '', locked = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={ref} className={`modal ${className}`} aria-labelledby="modal-title"
      onCancel={(event) => { event.preventDefault(); if (!locked) onClose() }}
      onClick={(event) => { if (event.target === event.currentTarget && !locked) onClose() }}>
      <div className="modal-content">
        <div className="modal-heading">
          <h2 id="modal-title">{title}</h2>
          <button className="icon-button" disabled={locked} onClick={onClose} aria-label="Fermer"><X size={20} /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function TaskDialog({ task, initialDate, onClose, onSave, onDelete }) {
  const [fields, setFields] = useState({
    title: task?.title || '',
    description: task?.description || '',
    due_date: task?.due_date || initialDate || '',
    priority: task?.priority || 'medium',
    status: task?.status || 'pending',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)

  function field(key) {
    return { value: fields[key], onChange: (event) => setFields({ ...fields, [key]: event.target.value }) }
  }

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    if (!fields.title.trim()) {
      setError('Saisis un titre pour cette tâche.')
      return
    }
    setSaving(true)
    setError('')
    try {
      if (confirming) {
        await onDelete(task)
      } else {
        await onSave({ ...fields, title: fields.title.trim(), due_date: fields.due_date || null }, task)
      }
      onClose()
    } catch (failure) {
      setError(failure.message)
      setSaving(false)
    }
  }

  return (
    <Modal title={confirming ? 'Supprimer la tâche ?' : task ? 'Modifier la tâche' : 'Nouvelle tâche'} onClose={onClose} locked={saving}>
      <form className="modal-form" onSubmit={submit}>
        {confirming ? <p className="muted">« {task.title} » sera supprimée définitivement.</p> : (
          <>
            <label>Titre<input autoFocus required maxLength={200} placeholder="Ex. Préparer la réunion" {...field('title')} /></label>
            <label>Description <span className="optional">Facultatif</span>
              <textarea rows={3} placeholder="Ajoute quelques détails…" {...field('description')} />
            </label>
            <div className="form-pair">
              <label>Priorité<select {...field('priority')}>{Object.entries(priorities).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
              <label>Statut<select {...field('status')}>{Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
            </div>
            <label>Échéance<input type="date" {...field('due_date')} /></label>
          </>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions">
          {task && !confirming && <button className="danger-link" type="button" disabled={saving} onClick={() => { setError(''); setConfirming(true) }}><Trash2 size={17} /> Supprimer</button>}
          <button className="subtle-button" type="button" disabled={saving} onClick={confirming ? () => setConfirming(false) : onClose}>Annuler</button>
          <button className={confirming ? 'danger-button' : 'primary-button'} type="submit" disabled={saving}>
            {saving ? 'En cours…' : confirming ? 'Supprimer' : task ? 'Enregistrer' : 'Créer la tâche'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function AuthDialog({ initialMode, onClose, onAuth }) {
  const [mode, setMode] = useState(initialMode)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [visible, setVisible] = useState(false)
  const register = mode === 'register'

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setError('')
    const form = new FormData(event.currentTarget)
    try {
      await onAuth(mode, { username: form.get('username').trim(), password: form.get('password') })
      onClose()
    } catch (failure) {
      setError(failure.message)
      setSaving(false)
    }
  }

  return (
    <Modal title={register ? 'Créer un compte' : 'Se connecter'} onClose={onClose} locked={saving}>
      <form className="modal-form" onSubmit={submit}>
        <label>Nom d’utilisateur<input autoFocus required name="username" autoComplete="username" maxLength={150} /></label>
        <label>Mot de passe
          <span className="password-field">
            <input required name="password" type={visible ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'} />
            <button type="button" className="icon-button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </span>
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions auth-actions">
          <button type="button" className="text-button" disabled={saving} onClick={() => { setError(''); setMode(register ? 'login' : 'register') }}>{register ? 'J’ai déjà un compte' : 'Créer un compte'}</button>
          <button className="primary-button" type="submit" disabled={saving}>{saving ? 'En cours…' : register ? 'Créer mon compte' : 'Se connecter'}<ArrowRight size={16} /></button>
        </div>
      </form>
    </Modal>
  )
}

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

export function SearchDialog({ tasks, onClose, onSelect }) {
  const [search, setSearch] = useState('')
  const query = normalize(search.trim())
  const matches = tasks.filter((task) => normalize(`${task.title} ${task.description}`).includes(query))

  return (
    <Modal title="Rechercher une tâche" onClose={onClose} className="search-modal">
      <label className="search-field"><Search size={19} /><input aria-label="Rechercher une tâche" autoFocus type="search" placeholder="Saisis un titre ou un mot-clé…" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
      <ul className="search-results">
        {matches.slice(0, 10).map((task) => <li key={task.id}><button onClick={() => onSelect(task)}><ListTodo size={17} /><span>{task.title}</span>{task.due_date && <small><CalendarDays size={13} />{formatDueDate(task.due_date)}</small>}<ArrowRight size={16} /></button></li>)}
      </ul>
      {matches.length === 0 && <p className="search-empty muted">{query ? 'Aucune tâche ne correspond à ta recherche.' : 'Aucune tâche à rechercher.'}</p>}
    </Modal>
  )
}

export function defaultTaskDate(page, selectedDate) {
  if (page === 'today') return dateKey()
  if (page === 'calendar') return selectedDate
  return ''
}
