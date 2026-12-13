import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import Icon from '../components/Icon.jsx'
import * as mockApi from '../services/mockApi.js'

function Status({ status }) {
  if (!status) return null
  return <p className={`form-status ${status.type}`} role="status">{status.message}</p>
}

function ShieldLock() {
  return <div className="shield-icon" aria-hidden="true"><svg viewBox="0 0 100 110" fill="none">
    <defs><linearGradient id="shield-gradient" x1="8" y1="8" x2="94" y2="100" gradientUnits="userSpaceOnUse"><stop stopColor="#00A8E8"/><stop offset="1" stopColor="#FF2A85"/></linearGradient></defs>
    <path d="M50 4C37 12 23 12 9 16v47c0 16 16 28 41 43 25-15 41-27 41-43V16C77 12 63 12 50 4Z" stroke="url(#shield-gradient)" strokeWidth="3.6" strokeLinejoin="round"/>
    <rect x="37" y="49" width="26" height="23" rx="5" stroke="white" strokeWidth="2.7"/><path d="M42 49v-7a8 8 0 0 1 16 0v7" stroke="white" strokeWidth="2.7" strokeLinecap="round"/><circle cx="50" cy="59" r="2" fill="white"/><path d="M50 61v5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
  </svg></div>
}

function ProfileForm({ profile, onSave }) {
  const [name, setName] = useState(profile.name)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(null)
  useEffect(() => setName(profile.name), [profile.name])
  async function submit(event) {
    event.preventDefault(); setStatus(null)
    if (!name.trim()) { setStatus({ type: 'error', message: 'Please enter your full name.' }); return }
    setSaving(true)
    try { const result = await onSave({ name: name.trim() }); setName(result.name); setStatus({ type: 'success', message: 'Profile updated successfully.' }) }
    catch (error) { setStatus({ type: 'error', message: error.message || 'Could not update profile.' }) }
    finally { setSaving(false) }
  }
  return <form onSubmit={submit} className="profile-form">
    <div className="profile-avatar">{profile.name.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div>
    <div className="profile-fields">
      <label className="field"><span>Full Name</span><input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" disabled={saving}/></label>
      <label className="field"><span>Email Address</span><span className="email-row"><input value={profile.email} readOnly aria-label="Email Address"/><span className="verified"><Icon name="check" size={17}/> Email Verified</span></span></label>
    </div>
    <div className="profile-action"><button className="outline-button" disabled={saving}><Icon name="edit"/> {saving ? 'Saving…' : 'Edit Profile'}</button><Status status={status}/></div>
  </form>
}

function PasswordForm({ onSave }) {
  const [values, setValues] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [show, setShow] = useState({})
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(null)
  function change(key, value) { setValues((current) => ({ ...current, [key]: value })); setStatus(null) }
  async function submit(event) {
    event.preventDefault(); setStatus(null)
    if (!values.currentPassword || !values.newPassword || !values.confirmPassword) { setStatus({ type: 'error', message: 'Complete all password fields to continue.' }); return }
    if (values.newPassword !== values.confirmPassword) { setStatus({ type: 'error', message: 'New password and confirmation do not match.' }); return }
    if (values.newPassword.length < 8) { setStatus({ type: 'error', message: 'Use at least 8 characters for your new password.' }); return }
    setSaving(true)
    try { await onSave(values); setValues({ currentPassword: '', newPassword: '', confirmPassword: '' }); setStatus({ type: 'success', message: 'Password updated successfully.' }) }
    catch (error) { setStatus({ type: 'error', message: error.message || 'Could not update your password.' }) }
    finally { setSaving(false) }
  }
  const fields = [['currentPassword', 'Current Password', 'Enter your current password'], ['newPassword', 'New Password', 'Enter your new password'], ['confirmPassword', 'Confirm New Password', 'Confirm your new password']]
  return <form className="password-form" onSubmit={submit}>
    {fields.map(([key, label, placeholder]) => <label className="field password-field" key={key}><span>{label}</span><span className="password-input"><input type={show[key] ? 'text' : 'password'} placeholder={placeholder} autoComplete={key === 'currentPassword' ? 'current-password' : 'new-password'} value={values[key]} onChange={(event) => change(key, event.target.value)} disabled={saving}/><button className="show-password" type="button" onClick={() => setShow((current) => ({ ...current, [key]: !current[key] }))} aria-label={`${show[key] ? 'Hide' : 'Show'} ${label.toLowerCase()}`}><Icon name="eye"/></button></span></label>)}
    <button className="gradient-button" disabled={saving}>{saving ? 'Updating…' : 'Update Password'}</button><Status status={status}/>
  </form>
}

function PreferenceToggle({ icon, title, description, checked, busy, onChange }) {
  return <div className="preference-row"><div className="preference-icon"><Icon name={icon} size={29}/></div><div className="preference-copy"><strong>{title}</strong><p>{description}</p></div><button type="button" role="switch" aria-checked={checked} aria-label={title} disabled={busy} onClick={() => onChange(!checked)} className={`toggle ${checked ? 'on' : ''}`}><span/></button></div>
}

export default function Settings() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [preferenceBusy, setPreferenceBusy] = useState(false)
  const [preferenceStatus, setPreferenceStatus] = useState(null)
  async function load() {
    setLoading(true); setLoadError('')
    try { setData(await mockApi.getSettings()) }
    catch (error) { setLoadError(error.message || 'Unable to load your settings.') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  async function saveProfile(values) { const profile = await mockApi.saveProfile(values); setData((current) => ({ ...current, profile })); return profile }
  async function updatePreference(key, value) {
    setPreferenceBusy(true); setPreferenceStatus(null)
    try { const preferences = await mockApi.savePreferences({ ...data.preferences, [key]: value }); setData((current) => ({ ...current, preferences })); setPreferenceStatus({ type: 'success', message: 'Preferences saved.' }) }
    catch (error) { setPreferenceStatus({ type: 'error', message: error.message || 'Could not save preferences.' }) }
    finally { setPreferenceBusy(false) }
  }
  return <AppShell activeKey="settings" title="Settings" subtitle="Manage your profile and account security.">
    {loading && <div className="loading-panel" role="status"><span className="spinner"/>Loading your settings…</div>}
    {loadError && <div className="load-error" role="alert">{loadError}<button onClick={load}>Try again</button></div>}
    {data && <div className="settings-stack">
      <section className="settings-card profile-card"><h2>Profile Information</h2><ProfileForm profile={data.profile} onSave={saveProfile}/></section>
      <section className="settings-card security-card"><h2>Account Security</h2><div className="security-content"><div className="security-intro"><ShieldLock/><div><h3>Change Password</h3><p>Update your password to keep<br className="desktop-only"/> your account secure.</p></div></div><div className="security-divider"/><PasswordForm onSave={mockApi.updatePassword}/></div></section>
      <section className="settings-card preferences-card"><h2>Preferences</h2><PreferenceToggle icon="mail" title="Email Notifications" description="Receive important updates about your account and presentations." checked={data.preferences.emailNotifications} busy={preferenceBusy} onChange={(value) => updatePreference('emailNotifications', value)}/><PreferenceToggle icon="bell" title="Presentation Completion Notifications" description="Get notified when your presentation is generated and ready to review." checked={data.preferences.presentationNotifications} busy={preferenceBusy} onChange={(value) => updatePreference('presentationNotifications', value)}/><Status status={preferenceStatus}/></section>
    </div>}
  </AppShell>
}
