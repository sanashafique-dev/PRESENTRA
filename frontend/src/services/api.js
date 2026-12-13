const configuredBase = import.meta.env.VITE_API_BASE_URL?.trim()
export const API_BASE_URL = configuredBase ? configuredBase.replace(/\/$/, '') : ''

function getAccessToken() {
  try {
    return localStorage.getItem('presentra:access-token') || localStorage.getItem('access_token')
  } catch {
    return null
  }
}

function publicError(status) {
  if (status === 401) return 'Your session has expired. Sign in again to continue.'
  if (status === 403) return 'You do not have permission to access these notifications.'
  if (status === 404) return 'This notification is no longer available.'
  if (status === 429) return 'Too many requests. Please try again shortly.'
  return 'Notifications could not be updated. Please try again.'
}

export class ApiError extends Error {
  constructor(status, message = publicError(status)) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest(path, { method = 'GET', body, signal } = {}) {
  const token = getAccessToken()
  const headers = new Headers({ Accept: 'application/json' })
  if (body !== undefined) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch {
    throw new ApiError(0)
  }

  if (response.status === 204) return null
  if (!response.ok) throw new ApiError(response.status)
  if (response.status === 205) return null
  try {
    return await response.json()
  } catch {
    throw new ApiError(502)
  }
}
