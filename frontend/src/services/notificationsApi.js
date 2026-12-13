import { API_BASE_URL, apiRequest } from './api.js'
import * as mockApi from './mockApi.js'

const mockMode = import.meta.env.DEV && !API_BASE_URL
const allowedLinks = new Set([
  '/dashboard', '/settings', '/help-support', '/notifications', '/app/notifications',
  '/create', '/presentations', '/history',
])

export function isAllowedNotificationLink(link) {
  return typeof link === 'string' && allowedLinks.has(link)
}

function relativeTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000))
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function normalizeNotification(item) {
  if (!item || (typeof item.id !== 'string' && typeof item.id !== 'number') || typeof item.title !== 'string' || typeof item.body !== 'string') {
    throw new Error('Notifications could not be loaded. Please try again.')
  }
  const createdAt = item.createdAt || null
  return {
    id: String(item.id),
    type: typeof item.type === 'string' ? item.type : 'document',
    title: item.title,
    body: item.body,
    link: typeof item.link === 'string' ? item.link : '',
    read: typeof item.read === 'boolean' ? item.read : item.readAt != null,
    readAt: item.readAt || null,
    createdAt,
    time: typeof item.time === 'string' ? item.time : relativeTime(createdAt),
  }
}

function unwrapList(payload) {
  const entries = Array.isArray(payload) ? payload : payload?.notifications
  if (!Array.isArray(entries)) throw new Error('Notifications could not be loaded. Please try again.')
  return entries.map(normalizeNotification)
}

export async function getNotifications({ signal } = {}) {
  if (mockMode) return mockApi.getNotifications()
  return unwrapList(await apiRequest('/api/notifications', { signal }))
}

export async function markNotificationRead(id) {
  if (mockMode) return mockApi.markNotificationRead(id)
  const payload = await apiRequest(`/api/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' })
  const updatedNotification = payload?.notification || payload
  if (updatedNotification?.id != null && typeof updatedNotification.title === 'string' && typeof updatedNotification.body === 'string') {
    return normalizeNotification(updatedNotification)
  }
  const current = await getNotifications()
  const updated = current.find((item) => item.id === String(id))
  if (!updated) throw new Error('This notification is no longer available.')
  return updated
}

export async function markAllNotificationsRead() {
  if (mockMode) return mockApi.markAllNotificationsRead()
  const payload = await apiRequest('/api/notifications/read-all', { method: 'POST' })
  if (payload == null) return getNotifications()
  try {
    return unwrapList(payload)
  } catch {
    return getNotifications()
  }
}
