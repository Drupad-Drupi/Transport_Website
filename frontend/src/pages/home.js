import React from 'react'

export default function Home({ setPage }) {
  return (
    <div style={{
      textAlign: 'center',
      padding: '40px 20px', // Horizontal padding prevents text touching edges on mobile
      background: '#f8f9fa',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center', // Centers content vertically
      fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      boxSizing: 'border-box'
    }}>

      {/* LOGO - Responsive scaling */}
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

      {/* COMPANY NAME - Responsive font size */}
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
            width: '90%',          // Fluid on mobile
            maxWidth: '400px',     // Fixed on laptop
            padding: '35px 25px',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, #ff4d4d 0%, #cc0000 100%)',
            color: 'white',
            cursor: 'pointer',
            boxShadow: '0 12px 30px rgba(204, 0, 0, 0.25)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            boxSizing: 'border-box',
            textAlign: 'left',
            position: 'relative',
            overflow: 'hidden'
          }}
          onClick={() => setPage('login')}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)'
            e.currentTarget.style.boxShadow = '0 15px 35px rgba(204, 0, 0, 0.35)'
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = '0 12px 30px rgba(204, 0, 0, 0.25)'
          }}
        >
          {/* Decorative Icon Background */}
          <span style={{ 
            position: 'absolute', 
            right: '-10px', 
            bottom: '-10px', 
            fontSize: '100px', 
            opacity: '0.15',
            pointerEvents: 'none' 
          }}>
            🛡️
          </span>

          <h2 style={{ 
            margin: '0', 
            fontSize: 'clamp(1.2rem, 4vw, 1.6rem)', 
            fontWeight: '700' 
          }}>
            Admin Login
          </h2>
          <p style={{ 
            margin: '8px 0 0 0', 
            opacity: '0.9', 
            fontSize: '0.95rem' 
          }}>
            Access fleet management and reports
          </p>
        </div>

        {/* You can add a Driver/User card here easily in the future */}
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