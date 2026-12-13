// TEMPORARY MOCK API CONTRACTS. Replace each function body with the real api.js client later.
// GET /api/faqs?query=
// POST /api/support/tickets
// GET /api/notifications
// PATCH /api/notifications/:id/read
// POST /api/notifications/read-all
// POST /api/auth/logout
// GET /api/me
// PATCH /api/me
// GET/PATCH /api/me/preferences
// POST /api/auth/change-password

const wait = (ms = 380) => new Promise((resolve) => setTimeout(resolve, ms))

const faqs = [
  { id: 'create', question: 'How do I create a presentation?', answer: 'Select Create Presentation, choose your mode, upload a PDF or DOCX file or enter a topic, select a duration, and generate your slides and speaker script.' },
  { id: 'formats', question: 'Which document formats are supported?', answer: 'You can upload PDF and DOCX documents. You can also start with a topic when you do not have a document to upload.' },
  { id: 'edit', question: 'Can I edit generated slides and speaker scripts?', answer: 'Yes. Open a generated presentation to review and edit its slides and speaker notes before you present or download it.' },
  { id: 'voice', question: 'How does AI voice narration work?', answer: 'PRESENTRA converts your speaker script into a natural-sounding voice narration, which you can use for a timed, automated presentation.' },
  { id: 'qa', question: 'How does Live Q&A answer audience questions?', answer: 'Live Q&A uses your presentation content to prepare relevant answers while you present. Review suggested answers before sharing them with your audience.' },
  { id: 'ppt', question: 'Can I download my presentation as PowerPoint?', answer: 'Yes. Open a completed presentation and choose Download PowerPoint to save a copy of your slides.' },
]

let profile = { name: 'Alex Morgan', email: 'alex@example.com', emailVerified: true }
let preferences = { emailNotifications: true, presentationNotifications: true }
let notifications = [
  { id: 'ready', type: 'document', title: 'Presentation Ready', body: 'Your presentation “Smart Campus Management System” is ready to review.', time: '2 minutes ago', link: '/presentations', read: false },
  { id: 'completed', type: 'complete', title: 'Presentation Completed', body: 'Your presentation session has finished successfully.', time: '1 hour ago', link: '/history', read: false },
  { id: 'password', type: 'security', title: 'Password Updated', body: 'Your account password was changed successfully.', time: 'Yesterday', link: '/settings', read: true },
  { id: 'email', type: 'email', title: 'Email Verified', body: 'Your email address has been verified successfully.', time: '3 days ago', link: '/settings', read: true },
]

const notificationsStorageKey = 'presentra:mock:notifications'
function persistMockNotifications() {
  try { localStorage.setItem(notificationsStorageKey, JSON.stringify(notifications)) } catch { /* Mock persistence is best effort when storage is unavailable. */ }
}
try {
  const savedNotifications = localStorage.getItem(notificationsStorageKey)
  if (savedNotifications) {
    const parsedNotifications = JSON.parse(savedNotifications)
    if (Array.isArray(parsedNotifications)) notifications = parsedNotifications
  }
} catch { /* Use the initial demo notifications if saved data is invalid. */ }

export async function getFaqs(query = '') {
  await wait(220)
  if (query.toLowerCase().includes('[error]')) throw new Error('Help articles could not be loaded. Please try again.')
  const term = query.trim().toLowerCase()
  return faqs.filter((faq) => !term || `${faq.question} ${faq.answer}`.toLowerCase().includes(term))
}

export async function createSupportTicket(payload) {
  await wait(750)
  if (payload.email.toLowerCase() === 'fail@example.com' || payload.message.includes('[fail]')) throw new Error('Your message could not be sent right now. Please retry.')
  return { id: `SUP-${Date.now()}`, received: true }
}

export async function getNotifications() {
  await wait(260)
  if (sessionStorage.getItem('presentra:mock-notification-error') === '1') throw new Error('Notifications could not be loaded.')
  return notifications.map((item) => ({ ...item }))
}

export async function markNotificationRead(id) {
  await wait(170)
  if (!notifications.some((item) => item.id === id)) throw new Error('This notification is no longer available.')
  notifications = notifications.map((item) => item.id === id ? { ...item, read: true } : item)
  persistMockNotifications()
  window.dispatchEvent(new Event('presentra:notifications-updated'))
  return notifications.find((item) => item.id === id)
}

export async function markAllNotificationsRead() {
  await wait(220)
  notifications = notifications.map((item) => ({ ...item, read: true }))
  persistMockNotifications()
  window.dispatchEvent(new Event('presentra:notifications-updated'))
  return notifications.map((item) => ({ ...item }))
}

export async function getSettings() {
  await wait(250)
  return { profile: { ...profile }, preferences: { ...preferences } }
}

export async function saveProfile(values) {
  await wait()
  profile = { ...profile, ...values }
  return { ...profile }
}

export async function updatePassword({ currentPassword, newPassword }) {
  await wait()
  if (currentPassword === 'error') throw new Error('The current password is incorrect.')
  if (!newPassword) throw new Error('Enter a new password.')
  return { ok: true }
}

export async function savePreferences(values) {
  await wait(220)
  preferences = { ...preferences, ...values }
  return { ...preferences }
}

export async function logout() {
  await wait(400)
  if (sessionStorage.getItem('presentra:mock-logout-error') === '1') throw new Error('You could not be signed out. Please retry.')
  notifications = []
  persistMockNotifications()
  window.dispatchEvent(new Event('presentra:notifications-updated'))
  preferences = { emailNotifications: true, presentationNotifications: true }
  profile = { name: 'Alex Morgan', email: 'alex@example.com', emailVerified: true }
  for (const key of Object.keys(localStorage)) {
    if (/presentra|auth|token|query|user/i.test(key)) localStorage.removeItem(key)
  }
  sessionStorage.clear()
  return { ok: true }
}
