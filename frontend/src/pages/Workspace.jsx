import { Link } from 'react-router-dom'
import AppShell from '../components/AppShell.jsx'
import Icon from '../components/Icon.jsx'

const content = {
  create: { title: 'Create Presentation', subtitle: 'Choose a mode to start building your presentation.', heading: 'Choose your workspace', body: 'Select a presentation mode and add a topic or source document to get started.' },
  presentations: { title: 'My Presentations', subtitle: 'Your generated presentations in one place.', heading: 'Your library', body: 'New presentations will appear here when they are ready.' },
  history: { title: 'Presentation History', subtitle: 'Review your recent presentation sessions.', heading: 'Recent activity', body: 'Your completed presentation sessions will appear here.' },
}

const modes = [['cap', 'Student', 'Project slides, viva Q&A and feedback'], ['book', 'Teacher', 'Lecture slides, Q&A, quiz and summary'], ['flask', 'Researcher', 'Research-based slides and conference talk']]
const recent = [['Smart Campus Management System', 'Student', '10 min', 'Dec 06, 2026', 'cap'], ['AI in Physiotherapy Education', 'Teacher', '15 min', 'Dec 05, 2026', 'book'], ['Neck Pain: Manual Therapy Comparison', 'Researcher', '10 min', 'Dec 04, 2026', 'flask']]

export function Dashboard() {
  return <AppShell activeKey="dashboard" title="Dashboard" subtitle="Welcome back, Alex! Create, manage and present with PRESENTRA.">
    <section className="dashboard-modes"><h2>Create a New Presentation</h2><div className="mode-grid">{modes.map(([icon, title, desc]) => <Link className="mode-card" to="/create" key={title}><span className="mode-symbol"><Icon name={icon} size={43} gradient/></span><h3>{title}</h3><p>{desc}</p></Link>)}</div></section>
    <section className="dashboard-recent"><h2>Recent Presentations</h2><div className="recent-table"><div className="recent-head"><span>Title</span><span>Mode</span><span>Duration</span><span>Created</span><span>Actions</span></div>{recent.map(([title, mode, duration, date, icon]) => <div className="recent-row" key={title}><span className="recent-title"><b className="recent-icon"><Icon name="presentation" size={28}/></b><span>{title}</span></span><span><span className={`mode-badge mode-${mode.toLowerCase()}`}><Icon name={icon} size={20} gradient/>{mode}</span></span><span>{duration}</span><span>{date}</span><button type="button" className="recent-more" aria-label={`More actions for ${title}`}>•••</button></div>)}</div></section>
  </AppShell>
}

export default function Workspace({ page }) {
  const item = content[page]
  return <AppShell activeKey={page} title={item.title} subtitle={item.subtitle}><section className="workspace-placeholder"><h2>{item.heading}</h2><p>{item.body}</p></section></AppShell>
}
