import { useEffect } from 'react'

export default function Admin() {

  useEffect(() => {
    const isAdmin = localStorage.getItem('admin')

    if (!isAdmin) {
      window.location.href = "/"
    }
  }, [])

  return (
    <div style={{textAlign:'center', marginTop:'100px'}}>
      <h2>Admin Dashboard</h2>
      <p>Login successful bro 💀🔥</p>

      <button onClick={()=>{
        localStorage.removeItem('admin')
        window.location.href = "/"
      }}>
        Logout
      </button>
    </div>
  )
}