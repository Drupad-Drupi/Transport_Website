import React from 'react'

export default function Home({ setPage }) {
  return (
    <div style={{
      textAlign: 'center',
      padding: '40px 20px',
      background: '#f8f9fa',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      boxSizing: 'border-box'
    }}>

      {/* LOGO */}
      <img
        src="/logo.png"
        alt="logo"
        style={{
          width: 'clamp(100px, 15vw, 140px)', 
          borderRadius: '50%',
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          marginBottom: '20px'
        }}
      />

      {/* COMPANY NAME */}
      <h1 style={{ 
        margin: '0',
        fontSize: 'clamp(1.5rem, 5vw, 2.5rem)', 
        fontWeight: '800',
        color: '#1a1a1a',
        letterSpacing: '-0.5px',
        lineHeight: '1.2'
      }}>
        SRI GURUPRASAD TRANSPORT
      </h1>

      <p style={{ 
        color: '#6c757d', 
        fontSize: 'clamp(0.9rem, 3vw, 1.1rem)', 
        marginTop: '10px' 
      }}>
        Select your role to continue
      </p>

      {/* ROLE SELECTION CONTAINER */}
      <div style={{
        marginTop: '50px',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px'
      }}>
        
        {/* ADMIN CARD */}
        <div
          style={{
            ...cardStyle,
            background: 'linear-gradient(135deg, #ff4d4d 0%, #cc0000 100%)',
            boxShadow: '0 12px 30px rgba(204, 0, 0, 0.25)',
          }}
          onClick={() => setPage('adminLogin')}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)'
            e.currentTarget.style.boxShadow = '0 15px 35px rgba(204, 0, 0, 0.35)'
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = '0 12px 30px rgba(204, 0, 0, 0.25)'
          }}
        >
          <span style={iconBgStyle}>🛡️</span>
          <h2 style={cardTitleStyle}>Admin Login</h2>
          <p style={cardDescStyle}>Access fleet management and reports</p>
        </div>

        {/* ENTRY USER CARD */}
        <div
          style={{
            ...cardStyle,
            background: 'linear-gradient(135deg, #28a745 0%, #1e7e34 100%)',
            boxShadow: '0 12px 30px rgba(40, 167, 69, 0.25)',
          }}
          onClick={() => setPage('entryLogin')}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)'
            e.currentTarget.style.boxShadow = '0 15px 35px rgba(40, 167, 69, 0.35)'
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = '0 12px 30px rgba(40, 167, 69, 0.25)'
          }}
        >
          <span style={iconBgStyle}>📝</span>
          <h2 style={cardTitleStyle}>Entry User Login</h2>
          <p style={cardDescStyle}>Access data entry system</p>
        </div>

        {/* ACCOUNTANT CARD */}
        <div
          style={{
            ...cardStyle,
            background: 'linear-gradient(135deg, #007bff 0%, #0056b3 100%)',
            boxShadow: '0 12px 30px rgba(0, 123, 255, 0.25)',
          }}
          onClick={() => setPage('accountantLogin')}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)'
            e.currentTarget.style.boxShadow = '0 15px 35px rgba(0, 123, 255, 0.35)'
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = '0 12px 30px rgba(0, 123, 255, 0.25)'
          }}
        >
          <span style={iconBgStyle}>💼</span>
          <h2 style={cardTitleStyle}>Accountant Login</h2>
          <p style={cardDescStyle}>Access financial records & reports</p>
        </div>

      </div>

      {/* FOOTER */}
      <footer style={{ 
        marginTop: '60px', 
        color: '#adb5bd', 
        fontSize: '13px',
        fontWeight: '500'
      }}>
        © {new Date().getFullYear()} Sri Guruprasad Transport • Built for Efficiency
      </footer>

    </div>
  )
}

// Styles
const cardStyle = {
  width: '90%',
  maxWidth: '400px',
  padding: '35px 25px',
  borderRadius: '24px',
  color: 'white',
  cursor: 'pointer',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  boxSizing: 'border-box',
  textAlign: 'left',
  position: 'relative',
  overflow: 'hidden'
}

const cardTitleStyle = {
  margin: '0',
  fontSize: 'clamp(1.2rem, 4vw, 1.6rem)',
  fontWeight: '700'
}

const cardDescStyle = {
  margin: '8px 0 0 0',
  opacity: '0.9',
  fontSize: '0.95rem'
}

const iconBgStyle = {
  position: 'absolute',
  right: '-10px',
  bottom: '-10px',
  fontSize: '100px',
  opacity: '0.15',
  pointerEvents: 'none',
  transform: 'rotate(-15deg)'
}