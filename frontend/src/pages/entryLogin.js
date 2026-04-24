import { useState } from 'react'
import { supabase } from '../lib/supabase'
import bcrypt from 'bcryptjs'

export default function EntryLogin({ setPage }) {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const login = async () => {
    if (phone.trim().length !== 10) {
      alert("Enter valid 10-digit phone number")
      return
    }

    setLoading(true)

    try {
      const { data } = await supabase
        .from('entry_users')
        .select('*')
        .eq('phone', phone.trim())

      if (!data || data.length === 0) {
        alert("User not found")
        setLoading(false)
        return
      }

      const user = data[0]
      const isMatch = await bcrypt.compare(password, user.password)

      if (!isMatch) {
        alert("Wrong password")
        setLoading(false)
        return
      }

      if (!user.is_active) {
        alert("This account is currently disabled")
        setLoading(false)
        return
      }

      localStorage.setItem('entryUser', JSON.stringify(user))
      setPage('entryDashboard')

    } catch (err) {
      console.error(err)
      alert("Something went wrong with the server connection")
    }

    setLoading(false)
  }

  return (
    <div style={containerStyle}>
      {/* LOGO */}
      <img
        src="/logo.png"
        alt="logo"
        style={logoStyle}
      />

      {/* COMPANY NAME */}
      <h1 style={headerStyle}>
        SRI GURUPRASAD TRANSPORT
      </h1>

      {/* LOGIN CARD */}
      <div style={cardStyle}>
        <h3 style={titleStyle}>Entry Access</h3>

        <input
          placeholder="Phone Number"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          style={inputStyle}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />

        <button
          onClick={login}
          disabled={loading}
          style={{
            ...buttonStyle,
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
          }}
          onMouseDown={(e) => !loading && (e.currentTarget.style.transform = 'scale(0.98)')}
          onMouseUp={(e) => !loading && (e.currentTarget.style.transform = 'scale(1)')}
        >
          {loading ? "Verifying..." : "Login"}
        </button>

        <div style={{ marginTop: '25px' }}>
          <button
            onClick={() => setPage('home')}
            style={backButtonStyle}
          >
            Back to Home
          </button>
        </div>
      </div>

      <footer style={footerStyle}>
        Authorized Personnel Only
      </footer>
    </div>
  )
}

// STYLES
const containerStyle = {
  textAlign: 'center',
  padding: '40px 20px',
  background: '#f8f9fa',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: "'Segoe UI', Roboto, sans-serif",
  boxSizing: 'border-box'
}

const logoStyle = {
  width: 'clamp(80px, 15vw, 110px)',
  borderRadius: '50%',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  marginBottom: '20px'
}

const headerStyle = {
  fontSize: 'clamp(1.2rem, 5vw, 2rem)',
  fontWeight: 'bold',
  color: '#222',
  margin: '0 0 10px 0',
  textTransform: 'uppercase'
}

const cardStyle = {
  background: 'white',
  padding: 'clamp(20px, 5vw, 40px)',
  borderRadius: '24px',
  width: '100%',
  maxWidth: '380px',
  boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
  boxSizing: 'border-box',
  marginTop: '20px'
}

const titleStyle = {
  marginBottom: '25px',
  color: '#444',
  fontSize: '1.2rem'
}

const inputStyle = {
  width: '100%',
  padding: '14px',
  marginBottom: '15px',
  borderRadius: '12px',
  border: '1px solid #eee',
  background: '#fcfcfc',
  fontSize: '16px',
  boxSizing: 'border-box',
  outline: 'none'
}

const buttonStyle = {
  width: '100%',
  padding: '14px',
  background: 'linear-gradient(135deg, #28a745 0%, #1e7e34 100%)', // GREEN THEME
  color: 'white',
  border: 'none',
  borderRadius: '12px',
  fontWeight: 'bold',
  fontSize: '16px',
  transition: 'transform 0.2s'
}

const backButtonStyle = {
  background: 'transparent',
  border: 'none',
  color: '#999',
  cursor: 'pointer',
  textDecoration: 'underline',
  fontSize: '14px'
}

const footerStyle = {
  marginTop: '40px',
  color: '#ccc',
  fontSize: '12px'
}