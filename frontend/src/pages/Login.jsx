import { useState } from 'react';
import api from '../api.js';

function Login({ onLogin }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.login(username.trim(), password);
      onLogin(data.token);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell" style={{ paddingTop: '80px' }}>
      <div className="page-panel" style={{ maxWidth: '420px', margin: '0 auto' }}>
        <h2>Login to EPMS</h2>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '14px' }}>
          <div className="input-group">
            <label>Username</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="admin"
            />
          </div>
          <button className="button-primary" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
          {error && <div className="status-message">{error}</div>}
          <div style={{ color: '#6b7280', fontSize: '0.95rem' }}>
            Use <strong>admin</strong> / <strong>admin</strong> to test.
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
