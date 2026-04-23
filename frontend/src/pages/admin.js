import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function Admin({ setPage }) {
  const [tab, setTab] = useState('dashboard')
  const [companies, setCompanies] = useState([])
  const [companyInput, setCompanyInput] = useState('')
  const [isMobile, setIsMobile] = useState(false)

  // 📱 Detect screen size for responsive UI
  useEffect(() => {
    const checkSize = () => setIsMobile(window.innerWidth < 768)
    checkSize()
    window.addEventListener('resize', checkSize)
    return () => window.removeEventListener('resize', checkSize)
  }, [])

  // 🔄 Fetch all companies
  const fetchCompanies = async () => {
    const { data } = await supabase
      .from('companies')
      .select('*')
      .order('name', { ascending: true })
    setCompanies(data || [])
  }

  useEffect(() => {
    fetchCompanies()
  }, [])

  const addCompany = async () => {
    const name = companyInput.trim()
    if (!name) return

    const isDuplicate = companies.some(
      (c) => c.name.toLowerCase() === name.toLowerCase()
    )

    if (isDuplicate) {
      alert("This company name already exists!")
      return
    }

    const { error } = await supabase.from('companies').insert([{ name }])
    if (error) alert("Error adding company")
    else {
      setCompanyInput('')
      fetchCompanies()
    }
  }

  const toggleCompany = async (id, currentStatus) => {
    const { error } = await supabase
      .from('companies')
      .update({ is_active: !currentStatus })
      .eq('id', id)
    
    if (error) alert("Error updating status")
    else fetchCompanies()
  }

  const logout = () => {
    localStorage.removeItem('admin')
    setPage('home')
  }

  // Sidebar/Nav Item Component
  const MenuItem = ({ id, label, icon }) => (
    <div
      onClick={() => setTab(id)}
      style={{
        padding: isMobile ? '10px 12px' : '12px 20px',
        margin: isMobile ? '0 5px' : '8px 0',
        borderRadius: '10px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        background: tab === id ? 'linear-gradient(to right, #ff4d4d, #cc0000)' : 'transparent',
        color: tab === id ? 'white' : isMobile ? '#333' : '#fff',
        transition: '0.3s',
        fontSize: isMobile ? '13px' : '15px',
        whiteSpace: 'nowrap'
      }}
    >
      <span style={{ marginRight: isMobile ? '5px' : '10px' }}>{icon}</span>
      {label}
    </div>
  )

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: isMobile ? 'column' : 'row', 
      height: '100vh', 
      fontFamily: "'Segoe UI', Roboto, sans-serif", 
      background: '#f0f2f5' 
    }}>

      {/* --- SIDEBAR / TOPBAR --- */}
      <div style={{
        width: isMobile ? '100%' : '260px',
        background: isMobile ? '#fff' : '#1a1a1a',
        color: isMobile ? '#333' : '#fff',
        padding: '15px',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        zIndex: 10
      }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: isMobile ? 'space-between' : 'center',
          flexDirection: isMobile ? 'row' : 'column',
          marginBottom: isMobile ? '15px' : '30px' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', flexDirection: isMobile ? 'row' : 'column' }}>
            <img src="/logo.png" style={{ width: '40px', borderRadius: '50%', marginRight: isMobile ? '10px' : '0' }} alt="logo" />
            <div style={{ textAlign: isMobile ? 'left' : 'center' }}>
              <h3 style={{ fontSize: '14px', margin: 0 }}>GURUPRASAD</h3>
              {!isMobile && <div style={{ fontSize: '10px', color: '#888' }}>ADMIN CONTROL</div>}
            </div>
          </div>
          {isMobile && <button onClick={logout} style={{ border: 'none', background: 'none', color: 'red', fontWeight: 'bold' }}>Logout</button>}
        </div>

        <div style={{ 
          display: 'flex', 
          flexDirection: isMobile ? 'row' : 'column', 
          flex: 1, 
          overflowX: isMobile ? 'auto' : 'visible',
          paddingBottom: isMobile ? '5px' : '0'
        }}>
          <MenuItem id="dashboard" label="Dash" icon="📊" />
          <MenuItem id="entry" label="Entry" icon="📝" />
          <MenuItem id="companies" label="Cos" icon="🏢" />
          <MenuItem id="drivers" label="Drivers" icon="🚛" />
          <MenuItem id="helpers" label="Helpers" icon="👥" />
        </div>

        {!isMobile && (
          <button onClick={logout} style={logoutButtonStyle}>Logout Session</button>
        )}
      </div>

      {/* --- MAIN CONTENT AREA --- */}
      <div style={{ 
        flex: 1, 
        padding: isMobile ? '15px' : '40px', 
        overflowY: 'auto',
        boxSizing: 'border-box'
      }}>
        
        {/* DASHBOARD TAB */}
        {tab === 'dashboard' && (
          <div className="fade-in">
            <h2 style={{ marginBottom: '20px', color: '#333' }}>Business Overview</h2>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', 
              gap: '15px' 
            }}>
              <div style={cardStyle}>
                <h4 style={{ color: '#888', margin: 0 }}>Total Companies</h4>
                <h1 style={{ fontSize: '32px', margin: '10px 0', color: '#cc0000' }}>{companies.length}</h1>
              </div>
              <div style={cardStyle}>
                <h4 style={{ color: '#888', margin: 0 }}>Active Now</h4>
                <h1 style={{ fontSize: '32px', margin: '10px 0', color: '#28a745' }}>
                  {companies.filter(c => c.is_active).length}
                </h1>
              </div>
            </div>
          </div>
        )}

        {/* COMPANIES TAB */}
        {tab === 'companies' && (
          <div className="fade-in">
            <h2 style={{ marginBottom: '20px', color: '#333' }}>Manage Companies</h2>
            <div style={{ ...cardStyle, display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '10px', marginBottom: '20px' }}>
              <input
                placeholder="Enter Company Name"
                value={companyInput}
                onChange={(e) => setCompanyInput(e.target.value)}
                style={inputStyle}
              />
              <button onClick={addCompany} style={buttonStyle}>Add Company</button>
            </div>
            <div style={{ ...cardStyle, padding: '10px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '2px solid #f0f0f0', color: '#888', fontSize: '13px' }}>
                    <th style={{ padding: '12px' }}>Company Name</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {companies.map(c => (
                    <tr key={c.id} style={{ borderBottom: '1px solid #f0f0f0', opacity: c.is_active ? 1 : 0.6 }}>
                      <td style={{ padding: '12px', fontSize: '14px' }}>{c.name}</td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        <button 
                          onClick={() => toggleCompany(c.id, c.is_active)}
                          style={{ 
                            background: c.is_active ? '#ffebeb' : '#ebffeb', 
                            border: `1px solid ${c.is_active ? '#ff4d4d' : '#28a745'}`, 
                            color: c.is_active ? '#ff4d4d' : '#28a745', 
                            padding: '6px 12px',
                            borderRadius: '8px',
                            cursor: 'pointer', fontSize: '12px'
                          }}
                        >
                          {c.is_active ? 'Disable' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CONSTRUCTION PLACEHOLDERS */}
        {(tab === 'entry' || tab === 'drivers' || tab === 'helpers') && (
          <div style={{ textAlign: 'center', marginTop: '80px', color: '#888' }} className="fade-in">
            <div style={{ fontSize: '50px', marginBottom: '10px' }}>🚧</div>
            <h2 style={{ margin: 0, color: '#444' }}>{tab.toUpperCase()}</h2>
            <p>This module is under construction</p>
          </div>
        )}

      </div>

      <style>{`
        .fade-in { animation: fadeIn 0.4s ease-out; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        ::-webkit-scrollbar { height: 4px; width: 6px; }
        ::-webkit-scrollbar-thumb { background: #ddd; border-radius: 10px; }
      `}</style>
    </div>
  )
}

const cardStyle = {
  background: '#fff',
  padding: '20px',
  borderRadius: '12px',
  boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
  boxSizing: 'border-box'
}

const inputStyle = {
  flex: 1,
  padding: '12px',
  borderRadius: '8px',
  border: '1px solid #ddd',
  outline: 'none',
  fontSize: '16px'
}

const buttonStyle = {
  padding: '12px 20px',
  background: '#cc0000',
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  fontWeight: 'bold',
  cursor: 'pointer'
}

const logoutButtonStyle = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  color: '#ff4d4d',
  padding: '12px',
  borderRadius: '10px',
  cursor: 'pointer',
  fontWeight: 'bold',
  marginTop: 'auto'
}