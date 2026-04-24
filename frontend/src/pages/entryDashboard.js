export default function EntryDashboard({ setPage }) {
  const user = JSON.parse(localStorage.getItem('entryUser'))

  if (!user) {
    setPage('home')
    return null
  }

  return (
    <div style={{ padding: '40px' }}>
      <h2>Entry Dashboard</h2>
      <p>Welcome, {user.name}</p>
      <p>Assigned Company ID: {user.company_id}</p>

      <button onClick={() => {
        localStorage.removeItem('entryUser')
        setPage('home')
      }}>
        Logout
      </button>
    </div>
  )
}