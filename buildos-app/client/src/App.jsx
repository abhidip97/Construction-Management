import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import LandingPage from './pages/LandingPage.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Team from './pages/Team.jsx'
import Projects from './pages/Projects.jsx'
import ProjectForm from './pages/ProjectForm.jsx'
import ProjectDetails from './pages/ProjectDetails.jsx'
import Platform from './pages/Platform.jsx'
import AppLayout from './components/AppLayout.jsx'
import { useAuth } from './context/AuthContext.jsx'

function Protected({ roles, children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="grid min-h-screen place-items-center text-mute">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />
  return children
}

// Company pages are not for the platform superadmin.
function CompanyOnly() {
  const { user } = useAuth()
  return user.role === 'superadmin' ? <Navigate to="/platform" replace /> : <Outlet />
}

export default function App() {
  const staff = ['admin', 'project_manager']
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Protected><AppLayout /></Protected>}>
        <Route path="/platform" element={<Protected roles={['superadmin']}><Platform /></Protected>} />
        <Route element={<CompanyOnly />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/new" element={<Protected roles={staff}><ProjectForm /></Protected>} />
          <Route path="/projects/:id" element={<ProjectDetails />} />
          <Route path="/projects/:id/edit" element={<Protected roles={staff}><ProjectForm /></Protected>} />
          <Route path="/team" element={<Protected roles={['admin']}><Team /></Protected>} />
        </Route>
      </Route>
    </Routes>
  )
}
