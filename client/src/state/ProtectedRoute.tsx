import { Navigate } from 'react-router-dom'

import AppShell from '../components/AppShell'
import { useAuth } from './AuthContext'

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth()

  if (loading) return <div className="container">Loading…</div>
  if (!token) return <Navigate to="/login" replace />

  return <AppShell>{children}</AppShell>
}
