import { Navigate, Route, Routes } from 'react-router-dom'
import HelpSupport from './pages/HelpSupport.jsx'
import LogoutConfirmation from './pages/LogoutConfirmation.jsx'
import Notifications from './pages/Notifications.jsx'
import Settings from './pages/Settings.jsx'
import { Dashboard } from './pages/Workspace.jsx'
import Workspace from './pages/Workspace.jsx'

export default function App() {
  return <Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace/>}/>
    <Route path="/dashboard" element={<Dashboard/>}/>
    <Route path="/settings" element={<Settings/>}/>
    <Route path="/help-support" element={<HelpSupport/>}/>
    <Route path="/help" element={<Navigate to="/help-support" replace/>}/>
    <Route path="/notifications" element={<Notifications/>}/>
    <Route path="/app/notifications" element={<Notifications/>}/>
    <Route path="/logout-confirmation" element={<LogoutConfirmation/>}/>
    <Route path="/login" element={<Navigate to="/dashboard" replace/>}/>
    <Route path="/create" element={<Workspace page="create"/>}/>
    <Route path="/presentations" element={<Workspace page="presentations"/>}/>
    <Route path="/history" element={<Workspace page="history"/>}/>
    <Route path="*" element={<Navigate to="/dashboard" replace/>}/>
  </Routes>
}
