import { useState } from 'react'
import { supabase } from '../lib/supabase'
import bcrypt from 'bcryptjs'

export default function Login({ setPage }) {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const login = async () => {
    // 🔐 Validation
    if (phone.trim().length !== 10) {
      alert("Enter valid phone number")
      return
    }

    setLoading(true)

    try {
      // 📡 Fetch user
      const { data, error } = await supabase
        .from('admins')
        .select('*')
        .eq('phone', phone.trim())

      console.log("DATA:", data)
      console.log("ERROR:", error)

      if (error) {
        alert("Database error")
        setLoading(false)
        return
      }

      if (!data || data.length === 0) {
        alert("User not found")
        setLoading(false)
        return
      }

      const user = data[0]

      // 🔍 Debug logs (VERY IMPORTANT)
      console.log("Entered:", password)
      console.log("DB Hash:", user.password)

      // 🔑 Compare password
      const isMatch = await bcrypt.compare(password, user.password)

      console.log("Match:", isMatch)

      if (!isMatch) {
        alert("Wrong password")
        setLoading(false)
        return
      }

      // ✅ Success
      localStorage.setItem('admin', 'true')
      setPage('admin')

    } catch (err) {
      console.error(err)
      alert("Something went wrong")
    }

    setLoading(false)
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
            borderRadius: '5px',
            border: '1px solid #ddd'
          }}
        />

        <button
          onClick={login}
          disabled={loading}
          style={{
            width: '100%',
            padding: '12px',
            background: 'linear-gradient(to right, #ff4d4d, #cc0000)',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <br /><br />

        <button
          onClick={() => setPage('home')}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#888',
            cursor: 'pointer',
            textDecoration: 'underline'
          }}
        >
          Back to Home
        </button>
      </div>

    </div>
  )
}