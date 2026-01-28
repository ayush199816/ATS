import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { register } from '../api'
import { useAuth } from '../state/AuthContext'

export default function RegisterPage() {
  const { setAuth } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const data = await register({ name, email, password })
      setAuth(data)
      navigate('/checker')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <div className="card narrow">
        <h1>Create account</h1>
        <p className="muted">Make an account to save your scan history.</p>

        <form onSubmit={onSubmit} className="form">
          <label className="label">
            Full name
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="label">
            Email
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          </label>
          <label className="label">
            Password
            <input
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              minLength={6}
            />
          </label>

          {error ? <div className="error">{error}</div> : null}

          <button className="btn" disabled={loading} type="submit">
            {loading ? 'Creating…' : 'Create account'}
          </button>
        </form>

        <div className="muted" style={{ marginTop: 12 }}>
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </div>
    </div>
  )
}
