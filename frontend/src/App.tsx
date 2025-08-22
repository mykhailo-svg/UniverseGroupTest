import React, { useEffect, useState } from 'react'
import Login from './pages/Login'
import Register from './pages/Register'
import Projects from './pages/Projects'

type View = 'login' | 'register' | 'projects';

export default function App() {
  const [view, setView] = useState<View>('login');

  useEffect(() => {
    if (localStorage.getItem('token')) {
      setView('projects');
    }
  }, []);

  return (
    <div style={{maxWidth: 960, margin: '0 auto', padding: 24}}>
      <h1>GitHub Public Projects CRM</h1>
      <nav style={{display: 'flex', gap: 8, marginBottom: 16}}>
        <button onClick={() => setView('login')}>Login</button>
        <button onClick={() => setView('register')}>Register</button>
        <button onClick={() => setView('projects')}>Projects</button>
      </nav>
      {view === 'login' && <Login onSuccess={() => setView('projects')} />}
      {view === 'register' && <Register onSuccess={() => setView('login')} />}
      {view === 'projects' && <Projects />}
    </div>
  )
}
