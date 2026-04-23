import { useState } from 'react'
import Login from './pages/index'
import Admin from './pages/admin'

function App() {
  const [page, setPage] = useState('login')

  return (
    <>
      {page === 'login' && <Login setPage={setPage} />}
      {page === 'admin' && <Admin />}
    </>
  )
}

export default App