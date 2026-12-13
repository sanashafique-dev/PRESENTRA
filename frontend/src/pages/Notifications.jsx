import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppShell, { NotificationPageContent } from '../components/AppShell.jsx'
import * as notificationsApi from '../services/notificationsApi.js'

export default function Notifications() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const requestId = useRef(0)
  const activeController = useRef(null)
  const navigate = useNavigate()

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current
    activeController.current?.abort()
    const controller = new AbortController()
    activeController.current = controller
    setLoading(true)
    setLoadError('')
    setActionError('')
    setStatus('')
    try {
      const result = await notificationsApi.getNotifications({ signal: controller.signal })
      if (requestId.current === currentRequest) setItems(result)
    } catch (problem) {
      if (!controller.signal.aborted && requestId.current === currentRequest) setLoadError(problem.message || 'Notifications could not be loaded. Please try again.')
    } finally {
      if (requestId.current === currentRequest) setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    return () => { requestId.current += 1; activeController.current?.abort() }
  }, [load])

  async function open(item) {
    setActionError('')
    setStatus('')
    if (!item.read) {
      try {
        const updated = await notificationsApi.markNotificationRead(item.id)
        setItems((current) => current.map((entry) => entry.id === item.id ? updated : entry))
      } catch (problem) {
        setActionError(problem.message || 'This notification could not be updated. Please try again.')
        return
      }
    }
    if (notificationsApi.isAllowedNotificationLink(item.link)) navigate(item.link)
  }

  async function markAll() {
    if (busy || !items.some((item) => !item.read)) return
    setBusy(true)
    setActionError('')
    setStatus('')
    try {
      const updated = await notificationsApi.markAllNotificationsRead()
      setItems(updated)
      setStatus('All notifications are marked as read.')
    } catch (problem) {
      setActionError(problem.message || 'Notifications could not be updated. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return <AppShell activeKey="notifications" title="Notifications" subtitle="Stay up to date with your presentations and account.">
    {actionError && <p className="notification-action-error" role="alert">{actionError}</p>}
    <NotificationPageContent notifications={items} loading={loading} error={loadError} status={status} onRetry={load} onOpen={open} onMarkAll={markAll} busy={busy}/>
  </AppShell>
}
