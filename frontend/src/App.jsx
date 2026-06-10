import { useEffect, useState } from 'react';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Report from './pages/Report.jsx';
import './index.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('epms_token') || '');
  const [view, setView] = useState('dashboard');

  useEffect(() => {
    if (token) {
      localStorage.setItem('epms_token', token);
    } else {
      localStorage.removeItem('epms_token');
    }
  }, [token]);

  if (!token) {
    return <Login onLogin={setToken} />;
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <strong>DAB Enterprise LTD</strong>
          <div className="app-subtitle">Employee Payroll Management System</div>
        </div>
        <div className="nav-actions">
          <button className={view === 'dashboard' ? 'active' : ''} onClick={() => setView('dashboard')}>
            Employees
          </button>
          <button className={view === 'report' ? 'active' : ''} onClick={() => setView('report')}>
            Payroll Report
          </button>
          <button className="logout-button" onClick={() => setToken('')}>
            Logout
          </button>
        </div>
      </header>

      <main className="app-main">
        {view === 'dashboard' ? <Dashboard token={token} /> : <Report token={token} />}
      </main>
    </div>
  );
}

export default App;
