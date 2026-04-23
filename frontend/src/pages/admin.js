import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function Admin({ setPage }) {

  const [tab, setTab] = useState('dashboard')
  const [companies, setCompanies] = useState([])
  const [companyInput, setCompanyInput] = useState('')

  // 🔄 Fetch companies
  const fetchCompanies = async () => {
    const { data } = await supabase.from('companies').select('*')
    setCompanies(data || [])
  }

  useEffect(() => {
    fetchCompanies()
  }, [])

  // ➕ Add company
  const addCompany = async () => {
    if (!companyInput.trim()) return

    await supabase.from('companies').insert([{ name: companyInput }])
    setCompanyInput('')
    fetchCompanies()
  }

  // ❌ Delete company
  const deleteCompany = async (id) => {
    await supabase.from('companies').delete().eq('id', id)
    fetchCompanies()
  }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif' }}>

      {/* SIDEBAR */}
      <div style={{
        width: '220px',
        background: '#111',
        color: 'white',
        padding: '20px'
      }}>
        <h3>Admin Panel</h3>

        <p style={{ cursor: 'pointer' }} onClick={() => setTab('dashboard')}>Dashboard</p>
        <p style={{ cursor: 'pointer' }} onClick={() => setTab('companies')}>Companies</p>
        <p style={{ cursor: 'pointer' }} onClick={() => setTab('drivers')}>Drivers</p>
        <p style={{ cursor: 'pointer' }} onClick={() => setTab('helpers')}>Helpers</p>
        <p style={{ cursor: 'pointer' }} onClick={() => setTab('entry')}>Entry Users</p>

        <hr />

        <p
          style={{ cursor: 'pointer', color: 'red' }}
          onClick={() => {
            localStorage.removeItem('admin')
            setPage('home')
          }}
        >
          Logout
        </p>
      </div>

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, padding: '30px', background: '#f5f5f5' }}>

        {/* DASHBOARD */}
        {tab === 'dashboard' && (
          <>
            <h2>Dashboard</h2>

            <div style={{
              background: 'white',
              padding: '20px',
              borderRadius: '10px',
              marginTop: '20px'
            }}>
              <h3>Total Companies: {companies.length}</h3>

              {companies.map(c => (
                <div key={c.id}>{c.name}</div>
              ))}
            </div>
          </>
        )}

        {/* COMPANIES */}
        {tab === 'companies' && (
          <>
            <h2>Companies</h2>

            <div style={{
              background: 'white',
              padding: '20px',
              borderRadius: '10px'
            }}>
              <input
                placeholder="Company Name"
                value={companyInput}
                onChange={(e) => setCompanyInput(e.target.value)}
              />

              <button onClick={addCompany} style={{ marginLeft: '10px' }}>
                Add
              </button>

              <div style={{ marginTop: '20px' }}>
                {companies.map(c => (
                  <div key={c.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px',
                    borderBottom: '1px solid #ddd'
                  }}>
                    {c.name}

                    <button onClick={() => deleteCompany(c.id)}>
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* PLACEHOLDERS */}
        {tab === 'drivers' && <h2>Drivers (Next Step)</h2>}
        {tab === 'helpers' && <h2>Helpers (Next Step)</h2>}
        {tab === 'entry' && <h2>Entry Users (Next Step)</h2>}

      </div>
    </div>
  )
}