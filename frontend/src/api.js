const apiBase = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

export async function request(path, { token, method = 'GET', data, signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (data !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${apiBase}${path}`, {
      method, headers, body: data === undefined ? undefined : JSON.stringify(data), signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('Impossible de joindre le serveur. Réessaie dans un instant.')
  }

  if (response.status === 204) return null
  const body = await response.json().catch(() => null)
  if (!response.ok || body === null) {
    const detail = body?.error || body?.detail || Object.values(body || {}).flat().find(
      (value) => typeof value === 'string',
    )
    throw new ApiError(detail || 'Une erreur est survenue. Réessaie dans un instant.', response.status)
  }
  return body
}
