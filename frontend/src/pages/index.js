import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login({ setPage }) {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showLogin, setShowLogin] = useState(false)

  const login = async () => {
    if (phone.length !== 10) {
      alert("Enter valid phone number")
      return
    }

    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .eq('phone', phone)
      .eq('password', password)
      .single()

    if (error || !data) {
      alert('Invalid login')
      return
    }

    localStorage.setItem('admin', 'true')
    setPage('admin')
  }

  return (
    <div style={{
      textAlign: 'center',
      padding: '40px',
      background: '#f5f5f5',
      minHeight: '100vh'
    }}>

      {/* LOGO */}
      <img
        src="/logo.png"
        alt="logo"
        style={{
          width: '120px',
          borderRadius: '50%',
          boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
        }}
      />

      {/* TITLE */}
      <h1 style={{
        marginTop: '20px',
        fontSize: '32px',
        fontWeight: 'bold'
      }}>
        SRI GURUPRASAD TRANSPORT
      </h1>

      <p style={{ color: '#555' }}>
        Select your role to continue
      </p>

      {/* ADMIN CARD */}
      <div
        style={{
          margin: '40px auto',
          width: '350px',
          padding: '30px',
          borderRadius: '20px',
          background: 'linear-gradient(to right, #ff4d4d, #cc0000)',
          color: 'white',
          boxShadow: '0 5px 15px rgba(0,0,0,0.2)',
          cursor: 'pointer',
          transition: '0.3s'
        }}
        onClick={() => setShowLogin(true)}
        onMouseOver={(e) => e.currentTarget.style.transform = "scale(1.05)"}
        onMouseOut={(e) => e.currentTarget.style.transform = "scale(1)"}
      >
        <h2>Admin Login</h2>
        <p>Admin control panel</p>
      </div>

      {/* LOGIN FORM */}
      {showLogin && (
        <div style={{
          background: 'white',
          padding: '20px',
          borderRadius: '10px',
          width: '300px',
          margin: 'auto',
          boxShadow: '0 5px 15px rgba(0,0,0,0.2)'
        }}>
          <h3>Login</h3>

          <input
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={{ width: '100%', padding: '10px', marginBottom: '10px', boxSizing: 'border-box' }}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', padding: '10px', marginBottom: '10px', boxSizing: 'border-box' }}
          />

          <button
            onClick={login}
            style={{
              width: '100%',
              padding: '10px',
              background: '#cc0000',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Login
          </button>

          <br /><br />

          <button
            onClick={() => setShowLogin(false)}
            style={{
              background: 'transparent',
              border: '1px solid #ccc',
              padding: '5px 10px',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
        </div>
      )}

    </div>
  )
}