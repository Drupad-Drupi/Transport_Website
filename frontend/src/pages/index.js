import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login({ setPage }) {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')

  const login = async () => {
    if (phone.length !== 10) {
      alert("Enter valid phone number")
      return
    }

    // Querying with plain text password as per development requirements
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
    
    // Using prop-based navigation
    setPage('admin')
  }

  return (
    <div style={{ textAlign: 'center', marginTop: '100px' }}>
      <h2>Admin Login</h2>

      <input
        placeholder="Phone Number"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      /><br /><br />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      /><br /><br />

      <button onClick={login}>Login</button>
      
      <br /><br />
      
      {/* Navigation back button positioned below login */}
      <button 
        onClick={() => setPage('home')} 
        style={{ backgroundColor: 'transparent', border: '1px solid #ccc', cursor: 'pointer' }}
      >
        Back
      </button>
    </div>
  )
}