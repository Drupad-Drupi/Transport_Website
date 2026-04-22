import Login from './pages/index'
import Admin from './pages/admin'

function App() {
  const path = window.location.pathname

  if (path === '/admin') {
    return <Admin />
  }

  return <Login />
}

export default App