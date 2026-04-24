import { useState } from 'react'
import Home from './pages/home'
import Login from './pages/index'
import EntryLogin from './pages/entryLogin'
import Admin from './pages/admin'
import EntryDashboard from './pages/entryDashboard'

export default function App() {
  const [page, setPage] = useState('home')

  if (page === 'home') return <Home setPage={setPage} />

  if (page === 'adminLogin') return <Login setPage={setPage} />

  if (page === 'entryLogin') return <EntryLogin setPage={setPage} />

  if (page === 'admin') return <Admin setPage={setPage} />

  if (page === 'entryDashboard') return <EntryDashboard setPage={setPage} />

  return <Home setPage={setPage} /> // fallback
}