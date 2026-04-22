import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')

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
    window.location.href = "/admin"
  }

  return (
    <div style={{textAlign:'center', marginTop:'100px'}}>
      <h2>Admin Login</h2>

      <input
        placeholder="Phone Number"
        onChange={(e)=>setPhone(e.target.value)}
      /><br/><br/>

      <input
        type="password"
        placeholder="Password"
        onChange={(e)=>setPassword(e.target.value)}
      /><br/><br/>

      <button onClick={login}>Login</button>
    </div>
  )
}