import { useState, useEffect } from 'react'
import bcrypt from 'bcryptjs'
import { companyService } from '../services/companyService'
import { entryUserService } from '../services/entryUserService'
import { driverService } from '../services/driverService'
import { routeService } from '../services/routeService'
import { helperService } from '../services/helperService'
import { vehicleService } from '../services/vehicleService'
// 🔥 1. IMPORT ACCOUNTANT SERVICE
import { accountantService } from '../services/accountantService'

export default function Admin({ setPage }) {
  // --- 1. STATE MANAGEMENT ---
  const [tab, setTab] = useState('dashboard')
  const [isMobile, setIsMobile] = useState(false)

  const [companies, setCompanies] = useState([])
  const [companyInput, setCompanyInput] = useState('')

  const [entryUsers, setEntryUsers] = useState([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')

  const [drivers, setDrivers] = useState([])
  const [driverName, setDriverName] = useState('')
  const [driverPhone, setDriverPhone] = useState('')
  const [license, setLicense] = useState('')

  const [helpers, setHelpers] = useState([])
  const [helperName, setHelperName] = useState('')
  const [helperPhone, setHelperPhone] = useState('')

  const [vehicles, setVehicles] = useState([])
  const [vehicleNumber, setVehicleNumber] = useState('')

  // 🔥 2. STATE FOR ACCOUNTANTS
  const [accountants, setAccountants] = useState([])
  const [accName, setAccName] = useState('')
  const [accPhone, setAccPhone] = useState('')
  const [accPassword, setAccPassword] = useState('')

  const [selectedCompany, setSelectedCompany] = useState(null)
  const [routes, setRoutes] = useState([])
  const [fromLoc, setFromLoc] = useState('')
  const [toLoc, setToLoc] = useState('')

  // --- 2. LOAD DATA ---
  const loadData = async () => {
    try {
      // 👉 Included accountantService in Promise.all
      const [coData, userData, driverData, helperData, vehicleData, accData] = await Promise.all([
        companyService.getAll(),
        entryUserService.getAll(),
        driverService.getAll(),
        helperService.getAll(),
        vehicleService.getAll(),
        accountantService.getAll()
      ])
      setCompanies(coData)
      setEntryUsers(userData)
      setDrivers(driverData)
      setHelpers(helperData)
      setVehicles(vehicleData)
      setAccountants(accData)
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

  // 🔥 3. ADD ACCOUNTANT ACTION
  const handleAddAccountant = async () => {
    if (!accName || !accPhone || !accPassword) {
      alert("Fill all fields")
      return
    }
    try {
      const hashedPassword = await bcrypt.hash(accPassword, 10)
      await accountantService.create({
        name: accName,
        phone: accPhone,
        password: hashedPassword,
        is_active: true
      })
      alert("Accountant added")
      setAccName(''); setAccPhone(''); setAccPassword('');
      loadData()
    } catch {
      alert("Error adding accountant")
    }
  }

  // 🔥 4. TOGGLE ACCOUNTANT STATUS
  const handleToggleAccountant = async (id, status) => {
    try {
      await accountantService.toggleStatus(id, status)
      loadData()
    } catch {
      alert("Error updating accountant")
    }
  }

  const handleAddVehicle = async () => {
    if (!vehicleNumber) {
      alert("Enter vehicle number")
      return
    }
    try {
      await vehicleService.create({ vehicle_number: vehicleNumber, is_active: true })
      alert("Vehicle added")
      setVehicleNumber('')
      loadData()
    } catch { alert("Error adding vehicle") }
  }

  const handleToggleVehicle = async (id, status) => {
    try {
      await vehicleService.toggleStatus(id, status)
      loadData()
    } catch { alert("Error updating vehicle") }
  }

  const handleAddHelper = async () => {
    if (!helperName || !helperPhone) {
      alert("Fill all fields")
      return
    }
    try {
      await helperService.create({ name: helperName, phone: helperPhone, is_active: true })
      alert("Helper added")
      setHelperName(''); setHelperPhone('');
      loadData()
    } catch { alert("Error adding helper") }
  }

  const handleToggleHelper = async (id, status) => {
    try {
      await helperService.toggleStatus(id, status)
      loadData()
    } catch { alert("Error updating helper") }
  }

  const openRoutes = async (company) => {
    try {
      setSelectedCompany(company)
      const data = await routeService.getByCompany(company.id)
      setRoutes(data || [])
    } catch (err) { alert("Error fetching routes") }
  }

  const handleAddRoute = async () => {
    if (!fromLoc || !toLoc) {
      alert("Enter both From and To locations")
      return
    }
    const autoRouteName = `Route ${routes.length + 1}`
    try {
      await routeService.create({
        company_id: selectedCompany.id,
        name: autoRouteName,
        from_location: fromLoc,
        to_location: toLoc
      })
      setFromLoc(''); setToLoc('');
      openRoutes(selectedCompany)
    } catch (err) { alert("Error adding route") }
  }

  const handleAddCompany = async () => {
    const nameStr = companyInput.trim()
    if (!nameStr) return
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

  const handleCreateEntryUser = async () => {
    if (!name || !phone || !password) {
      alert("Fill all fields")
      return
    }
    try {
      const hashedPassword = await bcrypt.hash(password, 10)
      await entryUserService.create({ name, phone, password: hashedPassword, is_active: true })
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

  const handleAddDriver = async () => {
    if (!driverName || !driverPhone || !license) {
      alert("Fill all fields")
      return
    }
    try {
      await driverService.create({ name: driverName, phone: driverPhone, license_number: license, is_active: true })
      alert("Driver added")
      setDriverName(''); setDriverPhone(''); setLicense('');
      loadData()
    } catch { alert("Error adding driver") }
  }

  const handleToggleDriver = async (id, status) => {
    try {
      await driverService.toggleStatus(id, status)
      loadData()
    } catch { alert("Error updating driver") }
  }

  const logout = () => {
    localStorage.removeItem('admin')
    setPage('home')
  }

  // --- 4. UI COMPONENTS ---
  const MenuItem = ({ id, label, icon }) => (
    <div
      onClick={() => { setTab(id); setSelectedCompany(null); }}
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
          <MenuItem id="vehicles" label="Vehicles" icon="🚗" />
          {/* 🔥 5. SIDEBAR ITEM FOR ACCOUNTANTS */}
          <MenuItem id="accountants" label="Accountants" icon="💼" />
        </div>
        {!isMobile && <button onClick={logout} style={logoutButtonStyle}>Logout Session</button>}
      </div>

      <div style={contentAreaStyle(isMobile)}>
        {selectedCompany ? (
          <div className="fade-in">
            <button onClick={() => setSelectedCompany(null)} style={{ marginBottom: '15px', border: 'none', background: '#ddd', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer' }}>
              ← Back to Companies
            </button>
            <h2>Routes: {selectedCompany.name}</h2>
            <div style={{ ...cardStyle, marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <input placeholder="From Location" value={fromLoc} onChange={e => setFromLoc(e.target.value)} style={inputStyle} />
              <input placeholder="To Location" value={toLoc} onChange={e => setToLoc(e.target.value)} style={inputStyle} />
              <button onClick={handleAddRoute} style={{ ...buttonStyle, background: '#28a745' }}>Add Route</button>
            </div>
            <div style={cardStyle}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '2px solid #f0f0f0', color: '#888' }}>
                    <th style={{ padding: '12px' }}>Route Name</th>
                    <th style={{ padding: '12px' }}>From</th>
                    <th style={{ padding: '12px' }}>To</th>
                  </tr>
                </thead>
                <tbody>
                  {routes.map(r => (
                    <tr key={r.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '12px', fontWeight: 'bold' }}>{r.name}</td><td>{r.from_location}</td><td>{r.to_location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <>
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

            {/* 🔥 6. NEW UI TAB FOR ACCOUNTANTS */}
            {tab === 'accountants' && (
              <div className="fade-in">
                <h2 style={{ marginBottom: '20px', color: '#333' }}>Manage Accountants</h2>
                <div style={{ ...cardStyle, marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <input placeholder="Name" value={accName} onChange={e => setAccName(e.target.value)} style={inputStyle} />
                    <input placeholder="Phone" value={accPhone} onChange={e => setAccPhone(e.target.value)} style={inputStyle} />
                    <input type="password" placeholder="Password" value={accPassword} onChange={e => setAccPassword(e.target.value)} style={inputStyle} />
                  </div>
                  <button onClick={handleAddAccountant} style={buttonStyle}>Add Accountant</button>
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
                      {accountants.map(a => (
                        <tr key={a.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                          <td style={{ padding: '12px', fontSize: '14px' }}>{a.name}</td>
                          <td style={{ padding: '12px', fontSize: '14px' }}>{a.phone}</td>
                          <td style={{ padding: '12px', textAlign: 'right' }}>
                            <button onClick={() => handleToggleAccountant(a.id, a.is_active)} style={statusButtonStyle(a.is_active)}>
                              {a.is_active ? 'Disable' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ... other existing tabs (entry, companies, drivers, helpers, vehicles) ... */}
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
                            <button onClick={() => handleToggleEntryUser(u.id, u.is_active)} style={statusButtonStyle(u.is_active)}>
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
                  <input placeholder="Enter Company Name" value={companyInput} onChange={(e) => setCompanyInput(e.target.value)} style={inputStyle} />
                  <button onClick={handleAddCompany} style={buttonStyle}>Add Company</button>
                </div>
                <div style={{ ...cardStyle, padding: '10px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: '2px solid #f0f0f0', color: '#888', fontSize: '13px' }}>
                        <th style={{ padding: '12px' }}>Company Name</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {companies.map(c => (
                        <tr key={c.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                          <td style={{ padding: '12px', fontSize: '14px' }}>{c.name}</td>
                          <td style={{ padding: '12px', textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                            <button onClick={() => openRoutes(c)} style={{ ...statusButtonStyle(false), borderColor: '#007bff', color: '#007bff', background: '#f0f7ff' }}>Routes</button>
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

            {tab === 'drivers' && (
              <div className="fade-in">
                <h2 style={{ marginBottom: '20px', color: '#333' }}>Manage Drivers</h2>
                <div style={{ ...cardStyle, marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <input placeholder="Name" value={driverName} onChange={e => setDriverName(e.target.value)} style={inputStyle} />
                    <input placeholder="Phone" value={driverPhone} onChange={e => setDriverPhone(e.target.value)} style={inputStyle} />
                    <input placeholder="License No" value={license} onChange={e => setLicense(e.target.value)} style={inputStyle} />
                  </div>
                  <button onClick={handleAddDriver} style={buttonStyle}>Add Driver</button>
                </div>
                <div style={{ ...cardStyle, padding: '10px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: '2px solid #f0f0f0', color: '#888', fontSize: '13px' }}>
                        <th style={{ padding: '12px' }}>Name</th>
                        <th style={{ padding: '12px' }}>Phone</th>
                        <th style={{ padding: '12px' }}>License</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {drivers.map(d => (
                        <tr key={d.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                          <td style={{ padding: '12px', fontSize: '14px' }}>{d.name}</td>
                          <td style={{ padding: '12px', fontSize: '14px' }}>{d.phone}</td>
                          <td style={{ padding: '12px', fontSize: '14px' }}>{d.license_number}</td>
                          <td style={{ padding: '12px', textAlign: 'right' }}>
                            <button onClick={() => handleToggleDriver(d.id, d.is_active)} style={statusButtonStyle(d.is_active)}>
                              {d.is_active ? 'Disable' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'helpers' && (
              <div className="fade-in">
                <h2 style={{ marginBottom: '20px', color: '#333' }}>Manage Helpers</h2>
                <div style={{ ...cardStyle, marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <input placeholder="Name" value={helperName} onChange={e => setHelperName(e.target.value)} style={inputStyle} />
                    <input placeholder="Phone" value={helperPhone} onChange={e => setHelperPhone(e.target.value)} style={inputStyle} />
                  </div>
                  <button onClick={handleAddHelper} style={buttonStyle}>Add Helper</button>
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
                      {helpers.map(h => (
                        <tr key={h.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                          <td style={{ padding: '12px', fontSize: '14px' }}>{h.name}</td>
                          <td style={{ padding: '12px', fontSize: '14px' }}>{h.phone}</td>
                          <td style={{ padding: '12px', textAlign: 'right' }}>
                            <button onClick={() => handleToggleHelper(h.id, h.is_active)} style={statusButtonStyle(h.is_active)}>
                              {h.is_active ? 'Disable' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'vehicles' && (
              <div className="fade-in">
                <h2 style={{ marginBottom: '20px', color: '#333' }}>Manage Vehicles</h2>
                <div style={{ ...cardStyle, marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <input
                      placeholder="Vehicle Number (e.g. KA01AB1234)"
                      value={vehicleNumber}
                      onChange={e => setVehicleNumber(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <button onClick={handleAddVehicle} style={buttonStyle}>Add Vehicle</button>
                </div>
                <div style={{ ...cardStyle, padding: '10px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: '2px solid #f0f0f0', color: '#888', fontSize: '13px' }}>
                        <th style={{ padding: '12px' }}>Vehicle Number</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vehicles.map(v => (
                        <tr key={v.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                          <td style={{ padding: '12px', fontSize: '14px', fontWeight: 'bold' }}>{v.vehicle_number}</td>
                          <td style={{ padding: '12px', textAlign: 'right' }}>
                            <button onClick={() => handleToggleVehicle(v.id, v.is_active)} style={statusButtonStyle(v.is_active)}>
                              {v.is_active ? 'Disable' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        .fade-in { animation: fadeIn 0.4s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  )
}

// --- Styles (Existing styles retained) ---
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