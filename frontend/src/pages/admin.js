import { useState, useEffect } from 'react'
import bcrypt from 'bcryptjs'
import { companyService } from '../services/companyService'
import { entryUserService } from '../services/entryUserService'

export default function Admin({ setPage }) {
  // --- 1. STATE MANAGEMENT ---
  const [tab, setTab] = useState('dashboard')
  const [isMobile, setIsMobile] = useState(false)
  
  // Companies State
  const [companies, setCompanies] = useState([])
  const [companyInput, setCompanyInput] = useState('')

  // Entry Users State
  const [entryUsers, setEntryUsers] = useState([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')

  // --- 2. LOAD DATA ---
  const loadData = async () => {
    try {
      const coData = await companyService.getAll()
      setCompanies(coData)

      const userData = await entryUserService.getAll()
      setEntryUsers(userData)
    } catch (err) {
      alert("Error loading data from server")
    }
  }

  useEffect(() => {
    loadData()
    const checkSize = () => setIsMobile(window.innerWidth < 768)
    checkSize()
    window.addEventListener('resize', checkSize)
    return () => window.removeEventListener('resize', checkSize)
  }, [])

  // --- 3. ACTIONS ---

  const handleAddCompany = async () => {
    const nameStr = companyInput.trim()
    if (!nameStr) return
    if (companies.some(c => c.name.toLowerCase() === nameStr.toLowerCase())) {
      alert("This company name already exists!")
      return
    }
    try {
      await companyService.create(nameStr)
      setCompanyInput('')
      loadData()
    } catch (err) { alert("Error adding company") }
  }

  const handleToggle = async (id, status) => {
    try {
      await companyService.toggleStatus(id, status)
      loadData()
    } catch (err) { alert("Error updating status") }
  }

  // --- ENTRY USER ACTIONS (Simplified) ---
  const handleCreateEntryUser = async () => {
    if (!name || !phone || !password) {
      alert("Fill all fields (Name, Phone, Password)")
      return
    }
    try {
      const hashedPassword = await bcrypt.hash(password, 10)
      await entryUserService.create({
        name,
        phone,
        password: hashedPassword,
        is_active: true
      })
      alert("Entry user created")
      setName(''); setPhone(''); setPassword('');
      loadData()
    } catch (err) { alert("Error creating user") }
  }

  const handleToggleEntryUser = async (id, status) => {
    try {
      await entryUserService.toggleStatus(id, status)
      loadData()
    } catch { alert("Error updating user") }
  }

  const logout = () => {
    localStorage.removeItem('admin')
    setPage('home')
  }

  // --- 4. UI COMPONENTS ---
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
    <div style={layoutStyle(isMobile)}>
      {/* Sidebar */}
      <div style={sidebarStyle(isMobile)}>
        <div style={logoAreaStyle(isMobile)}>
          <div style={{ display: 'flex', alignItems: 'center', flexDirection: isMobile ? 'row' : 'column' }}>
            <img src="/logo.png" style={{ width: '40px', borderRadius: '50%', marginRight: isMobile ? '10px' : '0' }} alt="logo" />
            <div style={{ textAlign: isMobile ? 'left' : 'center' }}>
              <h3 style={{ fontSize: '14px', margin: 0 }}>GURUPRASAD</h3>
              {!isMobile && <div style={{ fontSize: '10px', color: '#888' }}>ADMIN CONTROL</div>}
            </div>
          </div>
          {isMobile && <button onClick={logout} style={{ border: 'none', background: 'none', color: 'red', fontWeight: 'bold' }}>Logout</button>}
        </div>

        <div style={navLinksStyle(isMobile)}>
          <MenuItem id="dashboard" label="Dash" icon="📊" />
          <MenuItem id="entry" label="Entry" icon="📝" />
          <MenuItem id="companies" label="Cos" icon="🏢" />
          <MenuItem id="drivers" label="Drivers" icon="🚛" />
          <MenuItem id="helpers" label="Helpers" icon="👥" />
        </div>
        {!isMobile && <button onClick={logout} style={logoutButtonStyle}>Logout Session</button>}
      </div>

      {/* Main Content */}
      <div style={contentAreaStyle(isMobile)}>
        
        {tab === 'dashboard' && (
          <div className="fade-in">
            <h2 style={{ marginBottom: '20px', color: '#333' }}>Business Overview</h2>
            <div style={dashboardGrid(isMobile)}>
              <div style={cardStyle}>
                <h4 style={{ color: '#888', margin: 0 }}>Total Companies</h4>
                <h1 style={{ fontSize: '32px', margin: '10px 0', color: '#cc0000' }}>{companies.length}</h1>
              </div>
              <div style={cardStyle}>
                <h4 style={{ color: '#888', margin: 0 }}>Entry Users</h4>
                <h1 style={{ fontSize: '32px', margin: '10px 0', color: '#28a745' }}>{entryUsers.length}</h1>
              </div>
            </div>
          </div>
        )}

        {/* --- ENTRY USERS TAB (No Company Dropdown) --- */}
        {tab === 'entry' && (
          <div className="fade-in">
            <h2 style={{ marginBottom: '20px', color: '#333' }}>Manage Entry Users</h2>
            
            <div style={{ ...cardStyle, marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} style={inputStyle} />
                <input placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} style={inputStyle} />
                <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} />
              </div>
              <button onClick={handleCreateEntryUser} style={buttonStyle}>Add Entry User</button>
            </div>

            <div style={{ ...cardStyle, padding: '10px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '2px solid #f0f0f0', color: '#888', fontSize: '13px' }}>
                    <th style={{ padding: '12px' }}>Name</th>
                    <th style={{ padding: '12px' }}>Phone</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {entryUsers.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '12px', fontSize: '14px' }}>{u.name}</td>
                      <td style={{ padding: '12px', fontSize: '14px' }}>{u.phone}</td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        <button
                          onClick={() => handleToggleEntryUser(u.id, u.is_active)}
                          style={statusButtonStyle(u.is_active)}
                        >
                          {u.is_active ? 'Disable' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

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
              <button onClick={handleAddCompany} style={buttonStyle}>Add Company</button>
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
                        <button onClick={() => handleToggle(c.id, c.is_active)} style={statusButtonStyle(c.is_active)}>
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
      </div>

      <style>{`
        .fade-in { animation: fadeIn 0.4s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  )
}

// --- Style Objects (Consistent with Dashboard) ---
const layoutStyle = (isMobile) => ({ display: 'flex', flexDirection: isMobile ? 'column' : 'row', height: '100vh', fontFamily: "'Segoe UI', Roboto, sans-serif", background: '#f0f2f5' })
const sidebarStyle = (isMobile) => ({ width: isMobile ? '100%' : '260px', background: isMobile ? '#fff' : '#1a1a1a', color: isMobile ? '#333' : '#fff', padding: '15px', display: 'flex', flexDirection: 'column', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', zIndex: 10 })
const logoAreaStyle = (isMobile) => ({ display: 'flex', alignItems: 'center', justifyContent: isMobile ? 'space-between' : 'center', flexDirection: isMobile ? 'row' : 'column', marginBottom: isMobile ? '15px' : '30px' })
const navLinksStyle = (isMobile) => ({ display: 'flex', flexDirection: isMobile ? 'row' : 'column', flex: 1, overflowX: isMobile ? 'auto' : 'visible', paddingBottom: isMobile ? '5px' : '0' })
const contentAreaStyle = (isMobile) => ({ flex: 1, padding: isMobile ? '15px' : '40px', overflowY: 'auto', boxSizing: 'border-box' })
const dashboardGrid = (isMobile) => ({ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', gap: '15px' })
const cardStyle = { background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', boxSizing: 'border-box' }
const inputStyle = { flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #ddd', outline: 'none', fontSize: '16px', minWidth: '200px' }
const buttonStyle = { padding: '12px 20px', background: '#cc0000', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }
const statusButtonStyle = (isActive) => ({ background: isActive ? '#ffebeb' : '#ebffeb', border: `1px solid ${isActive ? '#ff4d4d' : '#28a745'}`, color: isActive ? '#ff4d4d' : '#28a745', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' })
const logoutButtonStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#ff4d4d', padding: '12px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', marginTop: 'auto' }