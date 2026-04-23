export default function Home({ setPage }) {
  return (
    <div style={{
      textAlign: 'center',
      padding: '40px',
      background: '#f5f5f5',
      minHeight: '100vh'
    }}>

      <img
        src="/logo.png"
        alt="logo"
        style={{
          width: '120px',
          borderRadius: '50%',
          boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
        }}
      />

      <h1 style={{ marginTop: '20px' }}>
        SRI GURUPRASAD TRANSPORT
      </h1>

      <p>Select your role to continue</p>

      {/* ADMIN CARD */}
      <div
        style={{
          margin: '40px auto',
          width: '350px',
          padding: '30px',
          borderRadius: '20px',
          background: 'linear-gradient(to right, #ff4d4d, #cc0000)',
          color: 'white',
          cursor: 'pointer'
        }}
        onClick={() => setPage('login')}
      >
        <h2>Admin Login</h2>
        <p>Admin control panel</p>
      </div>

    </div>
  )
}