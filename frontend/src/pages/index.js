import { useState } from 'react'
import { supabase } from '../lib/supabase'
import bcrypt from 'bcryptjs'

export default function Login({ setPage }) {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const login = async () => {
    if (phone.trim().length !== 10) {
      alert("Enter valid phone number")
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase
        .from('admins')
        .select('*')
        .eq('phone', phone.trim())

      if (error || !data || data.length === 0) {
        alert("Invalid login")
        setLoading(false)
        return
      }

      const user = data[0]
      const isMatch = await bcrypt.compare(password, user.password)

      if (!isMatch) {
        alert("Invalid login")
        setLoading(false)
        return
      }

      localStorage.setItem('admin', 'true')
      setPage('admin')

    } catch (err) {
      alert("Something went wrong")
    }

    setLoading(false)
  }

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
      fontFamily: "'Segoe UI', Roboto, sans-serif",
      boxSizing: 'border-box'
    }}>

      {/* LOGO - Scales with screen size */}
      <img
        src="/logo.png"
        alt="logo"
        style={{
          width: 'clamp(80px, 15vw, 110px)',
          borderRadius: '50%',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          marginBottom: '20px'
        }}
      />

      {/* TITLE - Fluid typography */}
      <h1 style={{
        fontSize: 'clamp(1.2rem, 5vw, 2rem)',
        fontWeight: 'bold',
        color: '#222',
        margin: '0 0 10px 0',
        textTransform: 'uppercase'
      }}>
        SRI GURUPRASAD TRANSPORT
      </h1>

      {/* LOGIN BOX - Fluid width for mobile, capped for laptop */}
      <div style={{
        background: 'white',
        padding: 'clamp(20px, 5vw, 40px)',
        borderRadius: '24px',
        width: '100%',
        maxWidth: '380px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
        boxSizing: 'border-box',
        marginTop: '20px'
      }}>
        <h3 style={{ 
          marginBottom: '25px', 
          color: '#444',
          fontSize: '1.2rem'
        }}>Admin Login</h3>

        <input
          placeholder="Phone Number"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          style={{
            width: '100%',
            padding: '14px',
            marginBottom: '15px',
            borderRadius: '12px',
            border: '1px solid #eee',
            background: '#fcfcfc',
            fontSize: '16px', // Prevents iOS zoom-on-focus
            boxSizing: 'border-box',
            outline: 'none'
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: '100%',
            padding: '14px',
            marginBottom: '25px',
            borderRadius: '12px',
            border: '1px solid #eee',
            background: '#fcfcfc',
            fontSize: '16px',
            boxSizing: 'border-box',
            outline: 'none'
          }}
        />

        <button
          onClick={login}
          disabled={loading}
          style={{
            width: '100%',
            padding: '14px',
            background: 'linear-gradient(135deg, #ff4d4d 0%, #cc0000 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontWeight: 'bold',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
            fontSize: '16px',
            transition: 'transform 0.2s'
          }}
          onMouseDown={(e) => !loading && (e.currentTarget.style.transform = 'scale(0.98)')}
          onMouseUp={(e) => !loading && (e.currentTarget.style.transform = 'scale(1)')}
        >
          {loading ? "Verifying..." : "Login"}
        </button>

        <div style={{ marginTop: '25px' }}>
          <button
            onClick={() => setPage('home')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#999',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontSize: '14px'
            }}
          >
            Back to Home
          </button>
        </div>
      </div>

      <footer style={{ marginTop: '40px', color: '#ccc', fontSize: '12px' }}>
        Secure Admin Access Only
      </footer>
    </div>
  )
}