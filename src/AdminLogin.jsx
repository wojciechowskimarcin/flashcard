import { useState } from 'react'

export default function AdminLogin({ onLogin, error, loading }) {
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [show, setShow] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!user.trim() || !pass.trim()) return
    onLogin(user.trim(), pass)
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <div className="admin-login-icon">🔐</div>
        <h2 className="admin-login-title">Panel administracyjny</h2>
        <p className="admin-login-sub">Tylko dla autoryzowanych użytkowników</p>

        <form onSubmit={handleSubmit} className="admin-login-form">
          <div className="admin-field">
            <label className="admin-label">Login</label>
            <input
              className="input"
              type="text"
              value={user}
              onChange={e => setUser(e.target.value)}
              placeholder="nazwa użytkownika"
              autoComplete="username"
              autoCapitalize="none"
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">Hasło</label>
            <div style={{ position: 'relative' }}>
              <input
                className="input"
                type={show ? 'text' : 'password'}
                value={pass}
                onChange={e => setPass(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                className="pass-toggle"
                onClick={() => setShow(s => !s)}
                tabIndex={-1}
              >
                {show ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          {error && <div className="admin-error">{error}</div>}

          <button
            type="submit"
            className="start-btn"
            disabled={loading || !user || !pass}
            style={{ marginTop: 4 }}
          >
            {loading ? 'Sprawdzam...' : 'Zaloguj się'}
          </button>
        </form>
      </div>
    </div>
  )
}
