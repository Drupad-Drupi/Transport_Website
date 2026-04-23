import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function Admin({ setPage }) {

  const [company, setCompany] = useState('')
  const [companies, setCompanies] = useState([])

  // 🔄 Fetch companies
  const fetchCompanies = async () => {
    const { data } = await supabase
      .from('companies')
      .select('*')

    setCompanies(data || [])
  }

  useEffect(() => {
    fetchCompanies()
  }, [])

  // ➕ Add company
  const addCompany = async () => {
    if (!company.trim()) {
      alert("Enter company name")
      return
    }

    await supabase
      .from('companies')
      .insert([{ name: company }])

    setCompany('')
    fetchCompanies()
  }

  return (
    <div style={{ padding: '30px', fontFamily: 'sans-serif' }}>

      <h2>Admin Dashboard</h2>

      {/* ADD COMPANY */}
      <div style={{
        marginTop: '20px',
        padding: '20px',
        background: '#f5f5f5',
        borderRadius: '10px'
      }}>
        <h3>Add Company</h3>

        <input
          placeholder="Company Name"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          style={{ padding: '10px', marginRight: '10px' }}
        />

        <button onClick={addCompany}>
          Add
        </button>
      </div>

      {/* COMPANY LIST */}
      <div style={{ marginTop: '30px' }}>
        <h3>Companies</h3>

        {companies.map((c) => (
          <div key={c.id} style={{
            padding: '10px',
            borderBottom: '1px solid #ddd'
          }}>
            {c.name}
          </div>
        ))}
      </div>

      {/* LOGOUT */}
      <button
        onClick={() => {
          localStorage.removeItem('admin')
          setPage('home')
        }}
        style={{ marginTop: '30px' }}
      >
        Logout
      </button>

    </div>
  )
}