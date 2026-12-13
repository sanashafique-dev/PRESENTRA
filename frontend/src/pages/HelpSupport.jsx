import { useEffect, useRef, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import Icon from '../components/Icon.jsx'
import * as mockApi from '../services/mockApi.js'

function FaqSearch({ query, onChange, onClear }) {
  return <label className="faq-search"><Icon name="search" size={27}/><input value={query} onChange={(event) => onChange(event.target.value)} placeholder="Search help articles and FAQs…" aria-label="Search help articles and FAQs"/>{query && <button type="button" onClick={onClear} aria-label="Clear search"><Icon name="close" size={21}/></button>}</label>
}

function FaqAccordion({ items, openId, onToggle }) {
  if (!items.length) return <div className="faq-empty"><span><Icon name="search" size={25}/></span><strong>No matching questions</strong><p>Try another search, or send our support team a message.</p></div>
  return <div className="faq-list">{items.map((faq) => <article className={`faq-item ${openId === faq.id ? 'expanded' : ''}`} key={faq.id}>
    <button type="button" className="faq-question" aria-expanded={openId === faq.id} onClick={() => onToggle(faq.id)}><span className="faq-q-icon"><Icon name="question" size={22}/></span><strong>{faq.question}</strong><Icon name="chevron" size={22} className="faq-chevron"/></button>
    {openId === faq.id && <p className="faq-answer">{faq.answer}</p>}
  </article>)}</div>
}

function SupportForm() {
  const [values, setValues] = useState({ email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const emailRef = useRef(null)
  function update(key, value) {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
    if (result === 'error') setResult('idle')
  }
  function validate() {
    const trimmed = { email: values.email.trim(), subject: values.subject.trim(), message: values.message.trim() }
    const next = {}
    if (!trimmed.email) next.email = 'Enter your email address.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed.email)) next.email = 'Please enter a valid email address.'
    if (!trimmed.subject) next.subject = 'Enter a subject.'
    else if (trimmed.subject.length < 3) next.subject = 'Subject must be at least 3 characters.'
    if (!trimmed.message) next.message = 'Enter a message.'
    else if (trimmed.message.length < 10) next.message = 'Message must be at least 10 characters.'
    return { trimmed, next }
  }
  async function submit(event) {
    event?.preventDefault()
    const { trimmed, next } = validate()
    setErrors(next)
    if (Object.keys(next).length) { setResult('idle'); if (next.email) emailRef.current?.focus(); return }
    setSending(true); setResult('sending'); setErrorMessage('')
    try { await mockApi.createSupportTicket(trimmed); setResult('success') }
    catch (error) { setErrorMessage(error.message || 'Your message could not be sent.'); setResult('error') }
    finally { setSending(false) }
  }
  if (result === 'success') return <div className="support-success" role="status"><span className="success-icon"><Icon name="check" size={28}/></span><h3>Message sent</h3><p>Thanks for contacting us. A member of our support team will reply to <strong>{values.email.trim()}</strong>.</p><button type="button" className="text-button" onClick={() => { setValues({ email: '', subject: '', message: '' }); setErrors({}); setResult('idle') }}>Send another message</button></div>
  return <form className="support-form" onSubmit={submit} noValidate>
    <label className="support-field"><span>Your Email <b>*</b></span><input ref={emailRef} type="email" autoComplete="email" placeholder="Enter your email" value={values.email} onChange={(event) => update('email', event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'support-email-error' : undefined}/>{errors.email && <small id="support-email-error" className="field-error">{errors.email}</small>}</label>
    <label className="support-field"><span>Subject <b>*</b></span><input placeholder="Enter subject" value={values.subject} onChange={(event) => update('subject', event.target.value)} aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? 'support-subject-error' : undefined}/>{errors.subject && <small id="support-subject-error" className="field-error">{errors.subject}</small>}</label>
    <label className="support-field"><span>Message <b>*</b></span><textarea placeholder="Type your message here…" rows="3" value={values.message} onChange={(event) => update('message', event.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'support-message-error' : undefined}/>{errors.message && <small id="support-message-error" className="field-error">{errors.message}</small>}</label>
    {result === 'error' && <div className="support-error" role="alert"><span>{errorMessage}</span><button type="button" onClick={() => submit()}>Retry</button></div>}
    <button type="submit" className="gradient-button support-submit" disabled={sending}><Icon name="send" size={21}/>{sending ? 'Sending…' : 'Send Message'}</button>
  </form>
}

export default function HelpSupport() {
  const [query, setQuery] = useState('')
  const [items, setItems] = useState([])
  const [openId, setOpenId] = useState('create')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const timer = useRef(null)
  async function load(term) {
    setLoading(true); setError('')
    try { const result = await mockApi.getFaqs(term); setItems(result); setOpenId((current) => result.some((item) => item.id === current) ? current : (result[0]?.id || null)) }
    catch (problem) { setError(problem.message || 'FAQs could not be loaded.') }
    finally { setLoading(false) }
  }
  useEffect(() => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => load(query), 300)
    return () => clearTimeout(timer.current)
  }, [query])
  return <AppShell activeKey="help" title="Help & Support" subtitle="Find answers and get help using PRESENTRA.">
    <FaqSearch query={query} onChange={setQuery} onClear={() => setQuery('')}/>
    <section className="help-faq-card"><h2>Frequently Asked Questions</h2>
      {loading && <div className="faq-loading" role="status"><span className="spinner"/> Loading FAQs…</div>}
      {!loading && error && <div className="faq-load-error" role="alert">{error}<button type="button" onClick={() => load(query)}>Try again</button></div>}
      {!loading && !error && <FaqAccordion items={items} openId={openId} onToggle={(id) => setOpenId((current) => current === id ? null : id)}/>}
    </section>
    <section className="support-card"><div className="support-intro"><span className="support-envelope"><Icon name="mail" size={43}/></span><span className="support-divider"/><div><h2>Need More Help?</h2><p>Can’t find what you’re looking for?<br/>Send us a message.</p></div></div><span className="support-main-divider"/><SupportForm/></section>
  </AppShell>
}
