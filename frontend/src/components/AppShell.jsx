import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import Icon from './Icon.jsx'
import logo from '../assets/presentra-logo.png'
import * as mockApi from '../services/mockApi.js'
import * as notificationsApi from '../services/notificationsApi.js'

const mainLinks = [
  { to: '/dashboard', icon: 'home', label: 'Dashboard', key: 'dashboard' },
  { to: '/create', icon: 'add', label: 'Create Presentation', key: 'create' },
  { to: '/presentations', icon: 'folder', label: 'My Presentations', key: 'presentations' },
  { to: '/history', icon: 'history', label: 'Presentation History', key: 'history' },
]
const utilityLinks = [
  { to: '/settings', icon: 'settings', label: 'Settings', key: 'settings' },
  { to: '/help-support', icon: 'help', label: 'Help & Support', key: 'help' },
]
const internalRoutes = new Set(['/dashboard', '/settings', '/help-support', '/notifications', '/app/notifications', '/presentations', '/history', '/create'])

function Brand() {
  return <Link className="brand" to="/dashboard" aria-label="PRESENTRA"><img className="brand-logo" src={logo} alt="PRESENTRA" /></Link>
}

function NotificationItem({ item, onOpen }) {
  const icons = { document: 'document', complete: 'complete', security: 'shield', email: 'mail' }
  return <button type="button" onClick={() => onOpen(item)} className={`notification-item ${item.read ? 'is-read' : 'is-unread'}`} aria-label={`${item.title}, ${item.read ? 'read' : 'unread'}`}>
    <span className="notification-icon"><Icon name={icons[item.type] || 'document'} size={26}/></span>
    <span className="notification-content"><strong>{item.title}</strong><span>{item.body}</span><small>{item.time}</small></span>
    {!item.read && <span className="unread-dot" aria-hidden="true"/>}
  </button>
}

function NotificationSkeleton({ count = 4 }) {
  return <div className="notification-skeleton-list" aria-hidden="true">{Array.from({ length: count }, (_, index) => <div className="notification-skeleton" key={index}><span/><div><i/><i/><i/></div></div>)}</div>
}

export function NotificationPageContent({ notifications, loading, error, status, onRetry, onOpen, onMarkAll, busy }) {
  return <section className="notification-page-card">
    <div className="notification-page-heading"><div><h2>All Notifications</h2><p>Stay up to date with your presentations and account.</p></div><button className="text-button" type="button" onClick={onMarkAll} disabled={busy || loading || !notifications.some((item) => !item.read)}>Mark all as read</button></div>
    {status && !error && <p className="notification-status" role="status">{status}</p>}
    {loading && <div className="notification-loading" role="status" aria-label="Loading notifications" aria-busy="true"><NotificationSkeleton/></div>}
    {!loading && error && <div className="state-panel error-state" role="alert">{error}<button className="outline-button retry-button" onClick={onRetry}>Try again</button></div>}
    {!loading && !error && notifications.length === 0 && <div className="state-panel empty-state"><span className="empty-bell"><Icon name="bell" size={32}/></span><strong>You’re all caught up</strong><span>New updates about your account and presentations will appear here.</span></div>}
    {!loading && !error && notifications.length > 0 && <div className="notification-list">{notifications.map((item) => <NotificationItem key={item.id} item={item} onOpen={onOpen}/>)}</div>}
  </section>
}

export default function AppShell({ title, subtitle, activeKey, children }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [profile, setProfile] = useState({ name: 'Alex Morgan' })
  const [notifications, setNotifications] = useState([])
  const [notificationsLoading, setNotificationsLoading] = useState(true)
  const [notificationsError, setNotificationsError] = useState('')
  const [notificationsStatus, setNotificationsStatus] = useState('')
  const [popoverOpen, setPopoverOpen] = useState(location.pathname === '/dashboard' && window.matchMedia('(max-width: 760px)').matches)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const mobileNotificationTriggerRef = useRef(null)
  const desktopNotificationTriggerRef = useRef(null)

  async function loadNotifications() {
    setNotificationsLoading(true)
    setNotificationsError('')
    setNotificationsStatus('')
    try { setNotifications(await notificationsApi.getNotifications()) }
    catch (error) { setNotificationsError(error.message || 'Notifications could not be loaded.') }
    finally { setNotificationsLoading(false) }
  }
  useEffect(() => {
    let mounted = true
    mockApi.getSettings().then((data) => { if (mounted) setProfile(data.profile) }).catch(() => {})
    notificationsApi.getNotifications().then((data) => { if (mounted) setNotifications(data) }).catch((error) => { if (mounted) setNotificationsError(error.message || 'Notifications could not be loaded.') }).finally(() => { if (mounted) setNotificationsLoading(false) })
    return () => { mounted = false }
  }, [])
  useEffect(() => {
    const refresh = () => notificationsApi.getNotifications().then((data) => setNotifications(data)).catch((error) => setNotificationsError(error.message || 'Notifications could not be loaded.'))
    window.addEventListener('presentra:notifications-updated', refresh)
    return () => window.removeEventListener('presentra:notifications-updated', refresh)
  }, [])
  useEffect(() => { setMobileNavOpen(false) }, [location.pathname])
  useEffect(() => {
    if (!popoverOpen && !mobileNavOpen) return undefined
    const onPointerDown = (event) => { if (popoverOpen && !event.target.closest('.notification-trigger, .mobile-notification-trigger, .notification-popover')) setPopoverOpen(false) }
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      if (popoverOpen) {
        setPopoverOpen(false)
        ;(window.matchMedia('(max-width: 760px)').matches ? mobileNotificationTriggerRef : desktopNotificationTriggerRef).current?.focus()
      }
      if (mobileNavOpen) setMobileNavOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => { document.removeEventListener('pointerdown', onPointerDown); document.removeEventListener('keydown', onKeyDown) }
  }, [popoverOpen, mobileNavOpen])

  const unreadCount = notifications.filter((item) => !item.read).length
  async function openNotification(item) {
    if (!item.read) {
      try {
        const updated = await notificationsApi.markNotificationRead(item.id)
        setNotifications((current) => current.map((entry) => entry.id === item.id ? updated : entry))
      } catch (error) {
        setNotificationsError(error.message || 'This notification could not be updated. Please try again.')
        return
      }
    }
    setNotificationsError('')
    setPopoverOpen(false)
    if (internalRoutes.has(item.link)) navigate(item.link)
  }
  async function markAll() {
    if (busy) return
    setBusy(true)
    setNotificationsError('')
    setNotificationsStatus('')
    try {
      setNotifications(await notificationsApi.markAllNotificationsRead())
      setNotificationsStatus('All notifications are marked as read.')
    } catch (error) { setNotificationsError(error.message || 'Could not update notifications.') }
    finally { setBusy(false) }
  }

  return <div className="app-shell" data-page={activeKey}>
    {mobileNavOpen && <button className="mobile-nav-scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}/>}
    <aside className={`sidebar ${mobileNavOpen ? 'is-open' : ''}`}>
      <Brand/><div className="side-label">WORKSPACE</div>
      <nav className="side-nav">{mainLinks.map((item) => <NavLink to={item.to} key={item.key} className={({ isActive }) => `nav-link ${activeKey === item.key || isActive ? 'active' : ''}`} onClick={() => setMobileNavOpen(false)}><Icon name={item.icon}/>{item.label}</NavLink>)}</nav>
      <nav className="side-nav side-nav-bottom">{utilityLinks.map((item) => <NavLink to={item.to} key={item.key} className={({ isActive }) => `nav-link ${activeKey === item.key || isActive ? 'active' : ''}`} onClick={() => setMobileNavOpen(false)}><Icon name={item.icon}/>{item.label === 'Help & Support' ? 'Help' : item.label}</NavLink>)}
        <button type="button" className="nav-link" onClick={() => { setMobileNavOpen(false); navigate('/logout-confirmation', { state: { returnTo: location.pathname } }) }}><Icon name="logout"/>Log Out</button>
      </nav>
      <button type="button" className="workspace-switch" onClick={() => navigate('/settings')}><span className="avatar-small">{profile.name.split(/\s+/).map((part) => part[0]).slice(0,2).join('').toUpperCase()}</span><span><b>{profile.name}</b><small>Personal Workspace</small></span><span className="chevrons">⌃<br/>⌄</span></button>
    </aside>

    <main className="main-content">
      <header className="mobile-header"><Brand/><button ref={mobileNotificationTriggerRef} type="button" className="icon-button mobile-notification-trigger" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} aria-controls="notification-popover" aria-expanded={popoverOpen} onClick={() => { setPopoverOpen((value) => !value); if (notificationsError) loadNotifications() }}><Icon name="bell" size={26}/>{unreadCount > 0 && <span className="bell-indicator" aria-hidden="true"/>}</button><button type="button" className="icon-button menu-button" aria-label="Open menu" aria-expanded={mobileNavOpen} onClick={() => { setPopoverOpen(false); setMobileNavOpen(true) }}><Icon name="menu" size={26}/></button></header>
      <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div><div className="desktop-actions">
        <button ref={desktopNotificationTriggerRef} type="button" className={`icon-button notification-trigger ${popoverOpen ? 'selected' : ''}`} aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} aria-controls="notification-popover" aria-expanded={popoverOpen} onClick={() => { setPopoverOpen((value) => !value); if (notificationsError) loadNotifications() }}><Icon name="bell" size={25}/>{unreadCount > 0 && <span className="bell-indicator" aria-hidden="true"/>}</button>
        <button type="button" className="icon-button account-trigger" aria-label="Account settings" onClick={() => navigate('/settings')}><Icon name="user" size={25}/></button>
      </div></div>
      {children}
      {popoverOpen && <>
        <button type="button" className="notification-scrim" aria-label="Close notifications" onClick={() => setPopoverOpen(false)}/>
        <section id="notification-popover" className="notification-popover" aria-label="Notifications" aria-live="polite">
          <div className="popover-heading"><h2><Link to="/notifications" onClick={() => setPopoverOpen(false)}>Notifications</Link></h2><button type="button" className="text-button" onClick={markAll} disabled={busy || notificationsLoading || !unreadCount}>Mark all as read</button></div>
          {notificationsStatus && !notificationsError && <p className="notification-status" role="status">{notificationsStatus}</p>}
          {notificationsLoading && <div className="popover-loading" role="status" aria-label="Loading notifications" aria-busy="true"><NotificationSkeleton count={3}/></div>}
          {!notificationsLoading && notificationsError && <div className="popover-state error-state" role="alert">{notificationsError}<button className="text-button" onClick={loadNotifications}>Retry</button></div>}
          {!notificationsLoading && !notificationsError && notifications.length === 0 && <div className="popover-state">You’re all caught up.</div>}
          {!notificationsLoading && !notificationsError && notifications.length > 0 && <div className="popover-list">{notifications.map((item) => <NotificationItem key={item.id} item={item} onOpen={openNotification}/>)}</div>}
        </section>
      </>}
    </main>
  </div>
}
