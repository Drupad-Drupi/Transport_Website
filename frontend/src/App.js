import { useState } from 'react'
import Home from './pages/home'
import Login from './pages/index'
import Admin from './pages/admin'

function App() {
  const [page, setPage] = useState('home')

  return (
    <>
      {page === 'home' && <Home setPage={setPage} />}
      {page === 'login' && <Login setPage={setPage} />}
      {page === 'admin' && <Admin setPage={setPage} />}
    </>
  )
}

export default App