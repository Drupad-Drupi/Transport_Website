export default function Admin({ setPage }) {
  
  const handleLogout = () => {
    // Clear the session so they stay logged out
    localStorage.removeItem('admin')
    // Navigate back to the login screen
    setPage('login') 
  }

  return (
    <div style={{ textAlign: 'center', marginTop: '100px' }}>
      <h2>Admin Dashboard</h2>
      <p style={{ color: '#555', fontSize: '18px' }}>Login successful bro 💀🔥</p>

      <button 
        onClick={handleLogout}
        style={{ 
          marginTop: '20px', 
          padding: '10px 20px',
          backgroundColor: '#cc0000',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          fontWeight: 'bold'
        }}
      >
        Logout
      </button>
    </div>
  )
}