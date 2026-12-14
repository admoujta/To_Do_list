const longDate = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
})
const shortDate = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const shortMonth = new Intl.DateTimeFormat('fr-FR', { month: 'short' })

export const statuses = {
  pending: 'À faire',
  in_progress: 'En cours',
  completed: 'Terminée',
}

export const priorities = {
  high: 'Haute',
  medium: 'Moyenne',
  low: 'Basse',
}

export function dateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function parseDate(key) {
  return new Date(`${key}T12:00:00`)
}

export function formatLongDate(date) {
  const formatted = longDate.format(date)
  return formatted[0].toLocaleUpperCase('fr-FR') + formatted.slice(1)
}

export function formatDueDate(key) {
  if (!key) return 'Aucune échéance'
  if (key === dateKey()) return 'Aujourd’hui'
  return shortDate.format(parseDate(key))
}

export function formatMonth(key) {
  return shortMonth.format(parseDate(key)).replace('.', '')
}

export function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function makeDemoTasks() {
  const examples = [
    ['Finaliser la présentation', 'Relire les slides et préparer la version à partager.', 'in_progress', 'high', 0],
    ['Préparer la réunion d’équipe', 'Mettre à jour l’ordre du jour et inviter l’équipe.', 'pending', 'medium', 1],
    ['Relire le brief créatif', 'Rassembler les retours avant la prochaine itération.', 'pending', 'high', 2],
    ['Mettre à jour le portfolio', 'Sélectionner les derniers projets à publier.', 'in_progress', 'low', 4],
    ['Envoyer le compte rendu', 'Partager les décisions et les prochaines étapes.', 'completed', 'medium', 0],
    ['Valider la palette de couleurs', 'Choisir les couleurs de la prochaine collection.', 'completed', 'low', -1],
    ['Planifier la semaine', 'Réserver des créneaux pour les tâches prioritaires.', 'completed', 'medium', -2],
    ['Classer les notes de projet', 'Centraliser les notes dans le dossier partagé.', 'completed', 'low', -2],
  ]

  return examples.map(([title, description, status, priority, offset], index) => {
    const due = new Date()
    due.setDate(due.getDate() + offset)
    return { id: `demo-${index}`, title, description, status, priority, due_date: dateKey(due) }
  })
}
