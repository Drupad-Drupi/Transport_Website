export default function Admin({ setPage }) {
  
  const handleLogout = () => {
    localStorage.removeItem('admin')
    setPage('login') // Returns to login view without reloading
  }

  return (
    <div style={{ textAlign: 'center', marginTop: '100px' }}>
      <h2>Admin Dashboard</h2>
      <p>Login successful bro 💀🔥</p>

      <button 
        onClick={handleLogout}
        style={{ marginTop: '20px', cursor: 'pointer' }}
      >
        Logout
      </button>
    </div>
  )
}