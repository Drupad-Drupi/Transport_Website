import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase' 

export default function EntryDashboard({ setPage }) {
  const user = JSON.parse(localStorage.getItem('entryUser'))
  const [tab, setTab] = useState('loading')
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkSize = () => setIsMobile(window.innerWidth < 768)
    checkSize()
    window.addEventListener('resize', checkSize)
    return () => window.removeEventListener('resize', checkSize)
  }, [])

  if (!user) {
    setPage('home')
    return null
  }

  const handleLogout = () => {
    localStorage.removeItem('entryUser')
    setPage('home')
  }

  return (
    <div style={layoutStyle(isMobile)}>
      <div style={sidebarStyle(isMobile)}>
        <div style={logoSectionStyle(isMobile)}>
          <div style={avatarStyle}>{user.name[0].toUpperCase()}</div>
          {!isMobile && (
            <div style={{ marginLeft: '12px' }}>
              <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{user.name}</div>
              <div style={{ fontSize: '11px', color: '#888' }}>Entry Operator</div>
            </div>
          )}
        </div>

        <nav style={navLinksStyle(isMobile)}>
          <MenuItem id="loading" label="Loading" icon="🚛" tab={tab} setTab={setTab} isMobile={isMobile} />
          <MenuItem id="unloading" label="Unloading" icon="📦" tab={tab} setTab={setTab} isMobile={isMobile} />
          <MenuItem id="diesel" label="Diesel" icon="⛽" tab={tab} setTab={setTab} isMobile={isMobile} />
        </nav>

        <button onClick={handleLogout} style={logoutButtonStyle(isMobile)}>
          {isMobile ? 'Logout' : '🚪 Logout Session'}
        </button>
      </div>

      <div style={contentAreaStyle(isMobile)}>
        <header style={headerStyle}>
          <div>
            <h2 style={{ margin: 0, fontSize: '22px', color: '#1a1a1a' }}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)} Entry
            </h2>
            <p style={{ margin: '4px 0 0', color: '#666', fontSize: '14px' }}>
              Manage your daily {tab} logs here.
            </p>
          </div>
          {!isMobile && <div style={dateBadgeStyle}>{new Date().toLocaleDateString()}</div>}
        </header>

        <main className="fade-in" style={formContainerStyle}>
          <EntryForm 
            key={tab} 
            title={tab === 'loading' ? "Truck Loading" : tab === 'unloading' ? "Goods Unloading" : "Diesel Refill"} 
            icon={tab === 'loading' ? "🚛" : tab === 'unloading' ? "📦" : "⛽"} 
            color={tab === 'loading' ? "#007bff" : tab === 'unloading' ? "#28a745" : "#ffc107"} 
          />
        </main>
      </div>

      <style>{`
        .fade-in { animation: fadeIn 0.3s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        input:focus, select:focus { border-color: #cc0000 !important; outline: none; box-shadow: 0 0 0 3px rgba(204, 0, 0, 0.1); }
        select:disabled { background: #f0f0f0 !important; cursor: not-allowed; }
      `}</style>
    </div>
  )
}

const EntryForm = ({ title, icon, color }) => {
  const [companies, setCompanies] = useState([])
  const [routes, setRoutes] = useState([])
  const [drivers, setDrivers] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [helpers, setHelpers] = useState([])
  
  // States for form inputs
  const [selectedCompany, setSelectedCompany] = useState('')
  const [selectedRoute, setSelectedRoute] = useState('')
  const [selectedDriver, setSelectedDriver] = useState('')
  const [selectedVehicle, setSelectedVehicle] = useState('')
  const [money, setMoney] = useState('')
  const [selectedHelpers, setSelectedHelpers] = useState([])
  const [extraAmount, setExtraAmount] = useState('')

  // 🧱 STEP 1: ADD DIESEL STATES
  const [liters, setLiters] = useState('')
  const [dieselAmount, setDieselAmount] = useState('')
  const [kilometer, setKilometer] = useState('')

  useEffect(() => {
    loadInitial()
  }, [])

  const loadInitial = async () => {
    const { data: co } = await supabase.from('companies').select('*').eq('is_active', true)
    const { data: dr } = await supabase.from('drivers').select('*').eq('is_active', true)
    const { data: ve } = await supabase.from('vehicles').select('*').eq('is_active', true)
    const { data: he } = await supabase.from('helpers').select('*').eq('is_active', true)

    setCompanies(co || [])
    setDrivers(dr || [])
    setVehicles(ve || [])
    setHelpers(he || [])
  }

  // 🧱 STEP 3: HANDLE DIESEL SUBMIT
  const handleDieselSubmit = async () => {
    if (!selectedVehicle || !liters || !dieselAmount || !kilometer) {
      alert("Fill all fields")
      return
    }

    const { error } = await supabase.from('diesel_entries').insert([{
      vehicle_id: selectedVehicle,
      liters: liters,
      amount: dieselAmount,
      kilometer: kilometer
    }])

    if (error) {
      alert("Error saving: " + error.message)
    } else {
      alert("Diesel entry saved ⛽")
      setSelectedVehicle('')
      setLiters('')
      setDieselAmount('')
      setKilometer('')
    }
  }

  const handleHelperToggle = (helper) => {
    const exists = selectedHelpers.find(h => h.id === helper.id)
    if (exists) {
      setSelectedHelpers(selectedHelpers.filter(h => h.id !== helper.id))
    } else {
      setSelectedHelpers([...selectedHelpers, { ...helper, amount: '' }])
    }
  }

  const handleHelperAmountChange = (id, value) => {
    setSelectedHelpers(selectedHelpers.map(h =>
      h.id === id ? { ...h, amount: value } : h
    ))
  }

  const handleCompanyChange = async (id) => {
    setSelectedCompany(id)
    setSelectedRoute('')
    if(!id) { setRoutes([]); return; }
    const { data } = await supabase.from('routes').select('*').eq('company_id', id)
    setRoutes(data || [])
  }

  const handleSubmit = async () => {
    if (!selectedCompany || !selectedRoute || !selectedDriver || !selectedVehicle || !money) {
      alert("Please fill all fields")
      return
    }

    const helperData = selectedHelpers.map(h => ({
      helper_id: h.id,
      amount: Number(h.amount || 0)
    }))

    let result;
    if (title.includes("Unloading")) {
      result = await supabase.from('unloading_entries').insert([{
        company_id: selectedCompany,
        route_id: selectedRoute,
        driver_id: selectedDriver,
        vehicle_id: selectedVehicle,
        driver_amount: money,
        helpers: helperData,
        extra_amount: extraAmount
      }])
    } else {
      result = await supabase.from('loading_entries').insert([{
        company_id: selectedCompany,
        route_id: selectedRoute,
        driver_id: selectedDriver,
        vehicle_id: selectedVehicle,
        driver_amount: money
      }])
    }

    if (result.error) {
      alert("Error saving: " + result.error.message)
    } else {
      alert(`${title} entry saved 🔥`)
      setSelectedCompany(''); setSelectedRoute(''); setSelectedDriver('');
      setSelectedVehicle(''); setRoutes([]); setMoney('');
      setSelectedHelpers([]); setExtraAmount('');
    }
  }

  // 🧱 STEP 2: CREATE DIESEL UI (CONDITIONAL RETURN)
  if (title.includes("Diesel")) {
    return (
      <div style={{ padding: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px' }}>
          <div style={{ background: color, width: '4px', height: '24px', borderRadius: '2px', marginRight: '12px' }}></div>
          <h3 style={{ margin: 0 }}>{icon} New Diesel Entry</h3>
        </div>

        <div style={gridStyle}>
          {/* VEHICLE */}
          <div style={inputGroup}>
            <label style={labelStyle}>Vehicle</label>
            <select
              style={fieldStyle}
              value={selectedVehicle}
              onChange={e => setSelectedVehicle(e.target.value)}
            >
              <option value="">Select Vehicle</option>
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>
                  {v.vehicle_number}
                </option>
              ))}
            </select>
          </div>

          {/* LITERS */}
          <div style={inputGroup}>
            <label style={labelStyle}>Liters</label>
            <input
              type="number"
              value={liters}
              onChange={e => setLiters(e.target.value)}
              style={fieldStyle}
              placeholder="Enter liters"
            />
          </div>

          {/* AMOUNT */}
          <div style={inputGroup}>
            <label style={labelStyle}>Amount</label>
            <input
              type="number"
              value={dieselAmount}
              onChange={e => setDieselAmount(e.target.value)}
              style={fieldStyle}
              placeholder="Enter amount"
            />
          </div>

          {/* KILOMETER */}
          <div style={inputGroup}>
            <label style={labelStyle}>Kilometer</label>
            <input
              type="number"
              value={kilometer}
              onChange={e => setKilometer(e.target.value)}
              style={fieldStyle}
              placeholder="Enter KM"
            />
          </div>
        </div>

        <button style={submitButtonStyle} onClick={handleDieselSubmit}>
          Save Diesel Entry
        </button>
      </div>
    )
  }

  // DEFAULT UI FOR LOADING / UNLOADING
  return (
    <div style={{ padding: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px' }}>
        <div style={{ background: color, width: '4px', height: '24px', borderRadius: '2px', marginRight: '12px' }}></div>
        <h3 style={{ margin: 0 }}>{icon} New {title}</h3>
      </div>

      <div style={gridStyle}>
        <div style={inputGroup}>
          <label style={labelStyle}>Company</label>
          <select style={fieldStyle} value={selectedCompany} onChange={e => handleCompanyChange(e.target.value)}>
            <option value="">Select Company</option>
            {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div style={inputGroup}>
          <label style={labelStyle}>Route</label>
          <select style={fieldStyle} value={selectedRoute} disabled={!selectedCompany} onChange={e => setSelectedRoute(e.target.value)}>
            <option value="">{selectedCompany ? "Select Route" : "Select Company First"}</option>
            {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>

        <div style={inputGroup}>
          <label style={labelStyle}>Driver</label>
          <select style={fieldStyle} value={selectedDriver} onChange={e => setSelectedDriver(e.target.value)}>
            <option value="">Select Driver</option>
            {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>

        <div style={inputGroup}>
          <label style={labelStyle}>Vehicle</label>
          <select style={fieldStyle} value={selectedVehicle} onChange={e => setSelectedVehicle(e.target.value)}>
            <option value="">Select Vehicle</option>
            {vehicles.map(v => <option key={v.id} value={v.id}>{v.vehicle_number}</option>)}
          </select>
        </div>

        <div style={inputGroup}>
          <label style={labelStyle}>Driver Amount</label>
          <input type="number" style={fieldStyle} value={money} onChange={e => setMoney(e.target.value)} placeholder="Enter amount" />
        </div>

        {title.includes("Unloading") && (
          <div style={{ gridColumn: '1 / -1', marginTop: '15px' }}>
            <div style={inputGroup}>
              <label style={labelStyle}>Helpers Assignment</label>
              <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '8px', border: '1px solid #eee' }}>
                {helpers.map(h => {
                  const selected = selectedHelpers.find(sh => sh.id === h.id)
                  return (
                    <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '8px' }}>
                      <input type="checkbox" checked={!!selected} onChange={() => handleHelperToggle(h)} />
                      <span style={{ width: '120px', fontSize: '14px' }}>{h.name}</span>
                      {selected && (
                        <input
                          type="number"
                          placeholder="Amount"
                          value={selected.amount}
                          onChange={(e) => handleHelperAmountChange(h.id, e.target.value)}
                          style={{ width: '120px', padding: '6px', borderRadius: '4px', border: '1px solid #ddd' }}
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            <div style={{ ...inputGroup, marginTop: '20px' }}>
              <label style={labelStyle}>Extra Charges (Fastag / Others)</label>
              <input type="number" value={extraAmount} onChange={e => setExtraAmount(e.target.value)} style={fieldStyle} placeholder="Enter extra charges" />
            </div>
          </div>
        )}
      </div>

      <button style={submitButtonStyle} onClick={handleSubmit}>Save {title} Record</button>
    </div>
  )
}

// --- STYLES (Keep existing styles below) ---
const MenuItem = ({ id, label, icon, tab, setTab, isMobile }) => {
  const active = tab === id
  return (
    <div onClick={() => setTab(id)} style={{ padding: isMobile ? '10px' : '12px 15px', marginBottom: isMobile ? '0' : '8px', marginRight: isMobile ? '5px' : '0', cursor: 'pointer', background: active ? 'linear-gradient(135deg, #cc0000 0%, #990000 100%)' : 'transparent', color: active ? 'white' : isMobile ? '#666' : '#bbb', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: isMobile ? 'center' : 'flex-start', transition: '0.2s all', flex: isMobile ? 1 : 'none', fontSize: isMobile ? '12px' : '15px', fontWeight: active ? '600' : '400', boxShadow: active ? '0 4px 12px rgba(204, 0, 0, 0.2)' : 'none' }}>
      <span style={{ marginRight: isMobile ? '4px' : '12px', fontSize: '18px' }}>{icon}</span>
      {label}
    </div>
  )
}

const layoutStyle = (isMobile) => ({ display: 'flex', flexDirection: isMobile ? 'column' : 'row', height: '100vh', background: '#f8f9fa', fontFamily: "'Inter', sans-serif" })
const sidebarStyle = (isMobile) => ({ width: isMobile ? '100%' : '240px', background: isMobile ? '#fff' : '#121212', color: isMobile ? '#1a1a1a' : 'white', padding: '20px', display: 'flex', flexDirection: isMobile ? 'row' : 'column', zIndex: 100, boxSizing: 'border-box' })
const logoSectionStyle = (isMobile) => ({ display: 'flex', alignItems: 'center', marginBottom: isMobile ? '0' : '40px', marginRight: isMobile ? '15px' : '0' })
const avatarStyle = { width: '35px', height: '35px', background: '#cc0000', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'white' }
const navLinksStyle = (isMobile) => ({ display: 'flex', flexDirection: isMobile ? 'row' : 'column', flex: 1, width: isMobile ? 'auto' : '100%' })
const contentAreaStyle = (isMobile) => ({ flex: 1, padding: isMobile ? '15px' : '40px', overflowY: 'auto' })
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }
const dateBadgeStyle = { background: 'white', padding: '8px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '600', color: '#666' }
const formContainerStyle = { background: 'white', borderRadius: '16px', padding: '25px', boxShadow: '0 10px 30px rgba(0,0,0,0.04)', maxWidth: '900px' }
const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '30px' }
const inputGroup = { display: 'flex', flexDirection: 'column', gap: '8px' }
const labelStyle = { fontSize: '13px', fontWeight: '600', color: '#888' }
const fieldStyle = { padding: '12px', borderRadius: '8px', border: '1px solid #eee', background: '#fcfcfc', fontSize: '15px' }
const submitButtonStyle = { background: '#1a1a1a', color: 'white', border: 'none', padding: '14px 28px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', width: '100%' }
const logoutButtonStyle = (isMobile) => ({ marginTop: isMobile ? '0' : 'auto', padding: '10px 15px', background: isMobile ? 'transparent' : 'rgba(255,255,255,0.05)', color: '#cc0000', border: isMobile ? 'none' : '1px solid rgba(204,0,0,0.2)', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' })