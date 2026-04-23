import { useState } from 'react'
import { supabase } from '../lib/supabase'
import bcrypt from 'bcryptjs'

export default function Login({ setPage }) {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')

  const login = async () => {
    // 1. Validation
    if (phone.length !== 10) {
      alert("Enter valid phone number")
      return
    }

    // 2. Fetch User from Supabase
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .eq('phone', phone)

    if (error || !data || data.length === 0) {
      alert('Invalid login')
      return
    }

    const user = data[0]

    // 3. Debug Logs & Password Comparison
    console.log("Entered:", password)
    console.log("DB hash:", user.password)
    
    const isMatch = await bcrypt.compare(password, user.password)
    console.log("Match:", isMatch)

    // 4. Handle Result
    if (!isMatch) {
      alert('Invalid login')
      return
    }

    // Success
    localStorage.setItem('admin', 'true')
    setPage('admin')
  }

  return (
    <div style={{
      textAlign: 'center',
      padding: '40px',
      background: '#f5f5f5',
      minHeight: '100vh',
      fontFamily: 'sans-serif'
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
        fontWeight: 'bold',
        color: '#222'
      }}>
        SRI GURUPRASAD TRANSPORT
      </h1>

      {/* LOGIN BOX */}
      <div style={{
        background: 'white',
        padding: '30px',
        borderRadius: '15px',
        width: '320px',
        margin: '40px auto',
        boxShadow: '0 5px 15px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginBottom: '20px', color: '#333' }}>Admin Login</h3>

        <input
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          style={{ 
            width: '100%', 
            padding: '12px', 
            marginBottom: '15px', 
            boxSizing: 'border-box', 
            borderRadius: '5px', 
            border: '1px solid #ddd' 
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ 
            width: '100%', 
            padding: '12px', 
            marginBottom: '20px', 
            boxSizing: 'border-box', 
            borderRadius: '5px', 
            border: '1px solid #ddd' 
          }}
        />

        <button
          onClick={login}
          style={{
            width: '100%',
            padding: '12px',
            background: 'linear-gradient(to right, #ff4d4d, #cc0000)',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            fontWeight: 'bold',
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          Login
        </button>

        <br /><br />

        <button
          onClick={() => setPage('home')}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#888',
            cursor: 'pointer',
            textDecoration: 'underline',
            fontSize: '14px'
          }}
        >
          Back to Home
        </button>
      </div>

    </div>
  )
}