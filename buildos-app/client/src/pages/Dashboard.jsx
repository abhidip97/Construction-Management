import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import AdminDashboard from '../components/AdminDashboard.jsx'
import FieldDashboard from '../components/FieldDashboard.jsx'

// One route, three views: admin/PM get management analytics, client/engineer get their own projects.
export default function Dashboard() {
  const { user, token } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => { api('/dashboard', { token }).then(setData).catch((e) => setError(e.message)) }, [token])

  if (error) return <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
  if (!data) return <p className="text-sm text-mute">Loading dashboard...</p>
  return ['admin', 'project_manager'].includes(user.role) ? <AdminDashboard data={data} user={user} /> : <FieldDashboard data={data} user={user} />
}
