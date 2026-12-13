import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import AppShell from '../components/AppShell.jsx'
import Icon from '../components/Icon.jsx'
import * as mockApi from '../services/mockApi.js'
import { Dashboard } from './Workspace.jsx'

export default function LogoutConfirmation() {
  const location = useLocation()
  const navigate = useNavigate()
  const dialogRef = useRef(null)
  const previousFocus = useRef(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const returnTo = location.state?.returnTo || '/dashboard'
  function cancel() { navigate(returnTo, { replace: true }) }
  useEffect(() => {
    previousFocus.current = document.activeElement
    const cancelButton = dialogRef.current?.querySelector('.logout-cancel')
    cancelButton?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); cancel(); return }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = [...dialogRef.current.querySelectorAll('button:not(:disabled), [href], input:not(:disabled), [tabindex]:not([tabindex="-1"])')]
      if (!focusable.length) return
      const first = focusable[0], last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKeyDown)
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKeyDown); document.body.style.overflow = oldOverflow; previousFocus.current?.focus?.() }
  }, [])
  async function confirm() {
    setLoading(true); setError('')
    try { await mockApi.logout(); navigate('/dashboard', { replace: true }) }
    catch (problem) { setError(problem.message || 'You could not be signed out. Please try again.') }
    finally { setLoading(false) }
  }
  return <>
    <div className="logout-background" inert=""><Dashboard/></div>
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) cancel() }}>
      <section className="logout-dialog" role="dialog" aria-modal="true" aria-labelledby="logout-title" aria-describedby="logout-description" ref={dialogRef}>
        <button className="modal-close" onClick={cancel} aria-label="Close logout confirmation"><Icon name="close" size={24}/></button>
        <div className="logout-main"><span className="logout-emblem"><span className="logout-arrow-ring"><Icon name="arrow" size={31}/></span></span><div><h2 id="logout-title">Log Out of PRESENTRA?</h2><p id="logout-description">Are you sure you want to log out? You will need to sign in again to access your workspace.</p></div></div>
        {error && <p className="logout-error" role="alert">{error}</p>}
        <div className="logout-actions"><button type="button" className="outline-button logout-cancel" onClick={cancel} disabled={loading}>Cancel</button><button type="button" className="gradient-button logout-confirm" onClick={confirm} disabled={loading}><Icon name="logout" size={22}/>{loading ? 'Logging out…' : 'Log Out'}</button></div>
      </section>
    </div>
  </>
}
