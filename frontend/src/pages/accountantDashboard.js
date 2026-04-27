import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

// ✅ UPDATED IMPORTS
import { 
  downloadDriverFullPDF, 
  downloadSelectedDriverPDF, 
  downloadHelperFullPDF, 
  downloadSelectedHelperPDF,
  downloadVehicleFullPDF,
  downloadSelectedVehiclePDF,
  downloadCompanyFullPDF,
  downloadSelectedCompanyPDF,
  downloadDieselFullPDF,        
  downloadSelectedDieselPDF     
} from '../services/pdfService'

// Import sub-components
import DriverReport from '../components/accountant/DriverReport'
import HelperReport from '../components/accountant/HelperReport'
import VehicleReport from '../components/accountant/VehicleReport'
import CompanyReport from '../components/accountant/CompanyReport'
import DieselReport from '../components/accountant/DieselReport'

export default function AccountantDashboard({ setPage }) {
  const user = JSON.parse(localStorage.getItem('accountant'))
  const [isMobile, setIsMobile] = useState(false)
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState('driver')

  // Data States
  const [driverData, setDriverData] = useState([])
  const [helperData, setHelperData] = useState([])
  const [dieselData, setDieselData] = useState([])
  const [dieselSummary, setDieselSummary] = useState({ total_liters: 0, total_amount: 0, total_def: 0 })
  const [vehicleTrips, setVehicleTrips] = useState([])
  const [companyLoads, setCompanyLoads] = useState([])
  const [driverHistory, setDriverHistory] = useState([])
  const [helperHistory, setHelperHistory] = useState([])
  const [nameMaps, setNameMaps] = useState({ drivers: {}, helpers: {}, vehicles: {}, companies: {} })
  
  // Selection States
  const [selectedDriver, setSelectedDriver] = useState('')
  const [selectedHelper, setSelectedHelper] = useState('')
  const [selectedVehicle, setSelectedVehicle] = useState('')
  const [selectedCompany, setSelectedCompany] = useState('') 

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
    localStorage.removeItem('accountant')
    setPage('home')
  }

  const loadReports = async () => {
    if (!fromDate || !toDate) {
      alert("Please select both From and To dates")
      return
    }
    setLoading(true)
    try {
      const start = `${fromDate}T00:00:00Z`
      const end = `${toDate}T23:59:59Z`

      const [driversRes, helpersRes, vehiclesRes, companiesRes] = await Promise.all([
        supabase.from('drivers').select('id, name'),
        supabase.from('helpers').select('id, name'),
        supabase.from('vehicles').select('id, vehicle_number'),
        supabase.from('companies').select('id, name')
      ])

      const dMap = {}; driversRes.data?.forEach(d => dMap[d.id] = d.name)
      const hMap = {}; helpersRes.data?.forEach(h => hMap[h.id] = h.name)
      const vMap = {}; vehiclesRes.data?.forEach(v => vMap[v.id] = v.vehicle_number)
      const cMap = {}; companiesRes.data?.forEach(c => cMap[c.id] = c.name)
      setNameMaps({ drivers: dMap, helpers: hMap, vehicles: vMap, companies: cMap })

      const [loadingEntries, unloadingEntries, dieselEntries] = await Promise.all([
        supabase.from('loading_entries').select('*').gte('created_at', start).lte('created_at', end),
        supabase.from('unloading_entries').select('*').gte('created_at', start).lte('created_at', end),
        supabase.from('diesel_entries').select('*').gte('created_at', start).lte('created_at', end)
      ])

      const lData = loadingEntries.data || []
      const uData = unloadingEntries.data || []
      const dieselRaw = dieselEntries.data || []

      const driverTotals = {}
      const helperTotals = {}
      const dHistory = []
      const hHistory = []

      lData.forEach(r => {
        if (r.driver_id) driverTotals[r.driver_id] = (driverTotals[r.driver_id] || 0) + Number(r.driver_amount || 0)
        dHistory.push({ driver_id: r.driver_id, type: 'Loading', date: r.created_at, amount: r.driver_amount, vehicle_id: r.vehicle_id, company_id: r.company_id })
      })

      uData.forEach(r => {
        if (r.driver_id) driverTotals[r.driver_id] = (driverTotals[r.driver_id] || 0) + Number(r.driver_amount || 0)
        dHistory.push({ driver_id: r.driver_id, type: 'Unloading', date: r.created_at, amount: r.driver_amount, vehicle_id: r.vehicle_id, company_id: r.company_id })
        if (r.helpers) {
          r.helpers.forEach(h => {
            helperTotals[h.helper_id] = (helperTotals[h.helper_id] || 0) + Number(h.amount || 0)
            hHistory.push({ helper_id: h.helper_id, amount: h.amount, date: r.created_at, vehicle_id: r.vehicle_id, company_id: r.company_id, driver_id: r.driver_id })
          })
        }
      })

      setDriverHistory(dHistory)
      setHelperHistory(hHistory)
      setDriverData(Object.entries(driverTotals).map(([id, amount]) => ({ name: dMap[id] || 'Unknown', amount })))
      setHelperData(Object.entries(helperTotals).map(([id, amount]) => ({ name: hMap[id] || 'Unknown', amount })))
      
      const dieselMap = {}
      dieselRaw.forEach(d => {
        const vehicle = vMap[d.vehicle_id] || 'Unknown'
        if (!dieselMap[vehicle]) {
          dieselMap[vehicle] = { vehicle_name: vehicle, total_liters: 0, total_amount: 0, total_def: 0 }
        }
        dieselMap[vehicle].total_liters += Number(d.liters || 0)
        dieselMap[vehicle].total_amount += Number(d.amount || 0)
        dieselMap[vehicle].total_def += d.adblue_def ? 1 : 0
      })
      setDieselData(Object.values(dieselMap))

      const totalSummary = { total_liters: 0, total_amount: 0, total_def: 0 }
      Object.values(dieselMap).forEach(d => {
        totalSummary.total_liters += d.total_liters
        totalSummary.total_amount += d.total_amount
        totalSummary.total_def += d.total_def
      })
      setDieselSummary(totalSummary)

      const vehicleDetailed = []
      lData.forEach(l => {
        vehicleDetailed.push({ vehicle: vMap[l.vehicle_id] || 'Unknown', company: cMap[l.company_id] || 'Unknown', date: l.created_at, tons: l.tons || 0 })
      })
      setVehicleTrips(vehicleDetailed)

      const companyDetailed = []
      lData.forEach(l => {
        companyDetailed.push({ company_name: cMap[l.company_id] || 'Unknown', vehicle_name: vMap[l.vehicle_id] || 'Unknown', date: l.created_at, tons: l.tons || 0, driver_name: dMap[l.driver_id] || 'Unknown' })
      })
      setCompanyLoads(companyDetailed)

    } catch (err) {
      console.error(err); alert("Error fetching reports")
    }
    setLoading(false)
  }

  const styles = { 
    cardStyle, 
    tableTitleStyle, 
    tableStyle, 
    thStyle, 
    tdStyle, 
    badgeStyle,
    tableContainer: { overflowX: 'auto', width: '100%' } 
  };

  return (
    <div style={layoutStyle(isMobile)}>
      {/* Sidebar */}
      <div style={sidebarStyle(isMobile)}>
        <div style={logoSectionStyle(isMobile)}>
          <div style={avatarStyle}>{user.name[0].toUpperCase()}</div>
          {!isMobile && (
            <div style={{ marginLeft: '12px' }}>
              <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{user.name}</div>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Accountant</div>
            </div>
          )}
        </div>
        
        <div style={menuContainerStyle(isMobile)}>
          <div onClick={() => setTab('driver')} style={menuItemStyle(tab === 'driver', isMobile)}>🚚 {isMobile ? 'Drivers' : 'Driver Reports'}</div>
          <div onClick={() => setTab('helper')} style={menuItemStyle(tab === 'helper', isMobile)}>🤝 {isMobile ? 'Helpers' : 'Helper Reports'}</div>
          <div onClick={() => setTab('vehicle')} style={menuItemStyle(tab === 'vehicle', isMobile)}>🚛 {isMobile ? 'Vehicles' : 'Vehicle Trips'}</div>
          <div onClick={() => setTab('company')} style={menuItemStyle(tab === 'company', isMobile)}>🏢 {isMobile ? 'Companies' : 'Company Loads'}</div>
          <div onClick={() => setTab('diesel')} style={menuItemStyle(tab === 'diesel', isMobile)}>⛽ {isMobile ? 'Diesel' : 'Diesel Summary'}</div>
        </div>
        
        {!isMobile && <button onClick={handleLogout} style={logoutButtonStyle}>Logout</button>}
      </div>

      {/* Main Content Area */}
      <div style={contentAreaStyle(isMobile)}>
        <div style={headerStyle(isMobile)}>
          <h2 style={{ margin: 0, fontSize: isMobile ? '18px' : '24px' }}>{tab.toUpperCase()} Panel</h2>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={dateBadgeStyle(isMobile)}>{new Date().toLocaleDateString()}</div>
            {isMobile && <button onClick={handleLogout} style={mobileLogoutStyle}>Log out</button>}
          </div>
        </div>

        {/* Filter Section */}
        <div style={cardStyle}>
          <div style={filterGridStyle(isMobile)}>
            
            {/* From Date */}
            <div style={inputGroup}>
              <label style={labelStyle}>From</label>
              <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} style={fieldStyle} />
            </div>

            {/* To Date */}
            <div style={inputGroup}>
              <label style={labelStyle}>To</label>
              <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} style={fieldStyle} />
            </div>

            {/* EXTRA FILTER (ONLY WHEN NEEDED) */}
            {(tab === 'company' || tab === 'diesel') && (
              <div style={inputGroup}>
                <label style={labelStyle}>
                  {tab === 'company' ? 'Company' : 'Vehicle'}
                </label>
                <select 
                  value={tab === 'company' ? selectedCompany : selectedVehicle}
                  onChange={(e) => tab === 'company' 
                    ? setSelectedCompany(e.target.value) 
                    : setSelectedVehicle(e.target.value)
                  }
                  style={fieldStyle}
                >
                  <option value="">Select {tab === 'company' ? 'Company' : 'Vehicle'}</option>
                  {(tab === 'company'
                    ? [...new Set(companyLoads.map(c => c.company_name))]
                    : [...new Set(dieselData.map(d => d.vehicle_name))]
                  ).map((name, i) => (
                    <option key={i} value={name}>{name}</option>
                  ))}
                </select>
              </div>
            )}
            
            {/* BUTTON ROW */}
            <div style={buttonRowStyle(isMobile)}>
              <button onClick={loadReports} style={primaryButtonStyle(isMobile)}>{loading ? "..." : "Search"}</button>
              
              {tab === 'driver' && (
                <>
                  <button onClick={() => downloadDriverFullPDF(fromDate, toDate, driverData, driverHistory, nameMaps)} style={secondaryButtonStyle(isMobile)}>Full PDF</button>
                  <button onClick={() => { if(!selectedDriver) return alert("Select a driver"); downloadSelectedDriverPDF(selectedDriver, fromDate, toDate, driverHistory, nameMaps)}} style={purpleButton(isMobile)}>Driver PDF</button>
                </>
              )}

              {tab === 'helper' && (
                <>
                  <button onClick={() => downloadHelperFullPDF(fromDate, toDate, helperData, helperHistory, nameMaps)} style={secondaryButtonStyle(isMobile)}>Full PDF</button>
                  <button onClick={() => { if(!selectedHelper) return alert("Select a helper"); downloadSelectedHelperPDF(selectedHelper, fromDate, toDate, helperHistory, nameMaps)}} style={purpleButton(isMobile)}>Helper PDF</button>
                </>
              )}

              {tab === 'vehicle' && (
                <>
                  <button onClick={() => downloadVehicleFullPDF(fromDate, toDate, vehicleTrips)} style={secondaryButtonStyle(isMobile)}>Full PDF</button>
                  <button onClick={() => { if (!selectedVehicle) return alert("Select a vehicle"); downloadSelectedVehiclePDF(selectedVehicle, fromDate, toDate, vehicleTrips)}} style={purpleButton(isMobile)}>Vehicle PDF</button>
                </>
              )}

              {tab === 'company' && (
                <>
                  <button onClick={() => downloadCompanyFullPDF(fromDate, toDate, companyLoads)} style={secondaryButtonStyle(isMobile)}>Full PDF</button>
                  <button onClick={() => { if (!selectedCompany) return alert("Select a company"); downloadSelectedCompanyPDF(selectedCompany, fromDate, toDate, companyLoads); }} style={purpleButton(isMobile)}>Company PDF</button>
                </>
              )}

              {tab === 'diesel' && (
                <>
                  <button onClick={() => downloadDieselFullPDF(fromDate, toDate, dieselData)} style={secondaryButtonStyle(isMobile)}>Full PDF</button>
                  <button onClick={() => { if (!selectedVehicle) return alert("Select a vehicle"); downloadSelectedDieselPDF(selectedVehicle, fromDate, toDate, dieselData) }} style={purpleButton(isMobile)}>Vehicle PDF</button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Data Display Area */}
        <div style={{ marginTop: '20px', overflowX: 'auto' }}>
          {tab === 'driver' && <DriverReport driverData={driverData} driverHistory={driverHistory} nameMaps={nameMaps} styles={styles} selectedDriver={selectedDriver} setSelectedDriver={setSelectedDriver} />}
          {tab === 'helper' && <HelperReport helperData={helperData} helperHistory={helperHistory} nameMaps={nameMaps} styles={styles} selectedHelper={selectedHelper} setSelectedHelper={setSelectedHelper} />}
          {tab === 'vehicle' && <VehicleReport vehicleTrips={vehicleTrips} styles={styles} selectedVehicle={selectedVehicle} setSelectedVehicle={setSelectedVehicle} />}
          {tab === 'company' && <CompanyReport companyLoads={companyLoads} styles={styles} selectedCompany={selectedCompany} />}
          {tab === 'diesel' && <DieselReport dieselData={dieselData} dieselSummary={dieselSummary} styles={styles} selectedVehicle={selectedVehicle} setSelectedVehicle={setSelectedVehicle} />}
        </div>
      </div>
    </div>
  )
}

// STYLES
const layoutStyle = (isMobile) => ({ 
  display: 'flex', 
  flexDirection: isMobile ? 'column' : 'row', 
  height: '100vh', 
  background: '#f8fafc',
  overflow: 'hidden'
})

const sidebarStyle = (isMobile) => ({ 
  width: isMobile ? '100%' : '260px', 
  height: isMobile ? 'auto' : '100vh',
  background: '#0f172a', 
  color: 'white', 
  padding: isMobile ? '10px 15px' : '20px', 
  display: 'flex', 
  flexDirection: isMobile ? 'row' : 'column',
  justifyContent: 'space-between',
  alignItems: 'center',
  zIndex: 100
})

const menuContainerStyle = (isMobile) => ({ 
  display: 'flex', 
  flexDirection: isMobile ? 'row' : 'column', 
  flex: 1, 
  width: isMobile ? 'auto' : '100%',
  overflowX: isMobile ? 'auto' : 'visible',
  gap: isMobile ? '10px' : '4px',
  padding: isMobile ? '5px 0' : '0'
})

const menuItemStyle = (active, isMobile) => ({ 
  background: active ? '#2563eb' : 'transparent', 
  color: active ? 'white' : '#94a3b8', 
  padding: isMobile ? '8px 12px' : '12px 16px', 
  borderRadius: '8px', 
  cursor: 'pointer',
  fontSize: isMobile ? '12px' : '14px',
  whiteSpace: 'nowrap',
  transition: 'all 0.2s ease'
})

const contentAreaStyle = (isMobile) => ({ 
  flex: 1, 
  padding: isMobile ? '15px' : '30px', 
  overflowY: 'auto',
  width: '100%'
})

const headerStyle = (isMobile) => ({ 
  display: 'flex', 
  justifyContent: 'space-between', 
  alignItems: 'center', 
  marginBottom: '20px' 
})

// ✅ FIX 3: Balanced Column Gap and Start Alignment
const filterGridStyle = (isMobile) => ({
  display: 'grid',
  gridTemplateColumns: isMobile 
    ? '1fr'
    : 'repeat(auto-fit, minmax(250px, 1fr))',
  columnGap: '20px',   
  rowGap: '15px',
  alignItems: 'start'   // ✅ Proper vertical alignment
})

// FULL WIDTH BUTTON ROW
const buttonRowStyle = (isMobile) => ({
  gridColumn: '1 / -1',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '10px',
  justifyContent: isMobile ? 'center' : 'flex-start',
  marginTop: '5px'
})

const logoSectionStyle = (isMobile) => ({ 
  display: 'flex', 
  alignItems: 'center', 
  marginRight: isMobile ? '15px' : '0',
  marginBottom: isMobile ? '0' : '30px' 
})

const avatarStyle = { 
  width: '36px', 
  height: '36px', 
  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', 
  borderRadius: '10px', 
  display: 'flex', 
  alignItems: 'center', 
  justifyContent: 'center', 
  fontWeight: 'bold',
  fontSize: '14px'
}

// ✅ FIX 2: Simplified Input Width
const fieldStyle = { 
  padding: '10px', 
  borderRadius: '8px', 
  border: '1px solid #e2e8f0',
  fontSize: '13px',
  width: '100%',
  maxWidth: '100%',
  outline: 'none'
}

// ✅ FIX 1: Maximum constraint for Input Groups
const inputGroup = { 
  display: 'flex', 
  flexDirection: 'column', 
  gap: '5px',
  width: '100%',
  maxWidth: '280px'   
}

const primaryButtonStyle = (isMobile) => ({ 
  background: '#2563eb', 
  color: 'white', 
  border: 'none', 
  padding: '10px 18px', 
  borderRadius: '8px', 
  cursor: 'pointer',
  fontSize: '13px',
  fontWeight: '600',
  minWidth: isMobile ? '120px' : '140px',
  textAlign: 'center'
})

const secondaryButtonStyle = (isMobile) => ({ 
  background: '#059669', 
  color: 'white', 
  border: 'none', 
  padding: '10px 18px', 
  borderRadius: '8px', 
  cursor: 'pointer',
  fontSize: '13px',
  fontWeight: '600',
  minWidth: isMobile ? '120px' : '140px',
  textAlign: 'center'
})

const purpleButton = (isMobile) => ({
  background: '#7c3aed',
  color: 'white',
  border: 'none',
  padding: '10px 18px', 
  borderRadius: '8px', 
  cursor: 'pointer',
  fontSize: '13px',
  fontWeight: '600',
  minWidth: isMobile ? '120px' : '140px',
  textAlign: 'center'
})

const mobileLogoutStyle = {
  background: '#fef2f2',
  color: '#dc2626',
  border: '1px solid #fee2e2',
  padding: '6px 12px',
  borderRadius: '20px',
  fontSize: '12px',
  cursor: 'pointer'
}

const logoutButtonStyle = { 
  background: 'rgba(248, 113, 113, 0.1)', 
  border: 'none', 
  color: '#f87171', 
  padding: '12px', 
  borderRadius: '10px', 
  cursor: 'pointer', 
  width: '100%', 
  marginTop: '20px' 
}

const labelStyle = { fontSize: '11px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }
const cardStyle = { background: 'white', padding: '15px', borderRadius: '12px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }
const badgeStyle = (type) => ({ background: type === 'Loading' ? '#e0f2fe' : '#fef2f2', color: type === 'Loading' ? '#0369a1' : '#b91c1c', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase' })
const tableStyle = { width: '100%', borderCollapse: 'collapse', minWidth: '600px' }
const thStyle = { textAlign: 'left', padding: '12px', color: '#94a3b8', fontSize: '12px', borderBottom: '1px solid #f1f5f9', whiteSpace: 'nowrap' }
const tdStyle = { padding: '12px', fontSize: '13px', borderBottom: '1px solid #f8fafc', whiteSpace: 'nowrap' }
const tableTitleStyle = { margin: '0 0 15px 0', fontSize: '16px', fontWeight: '700' }
const dateBadgeStyle = (isMobile) => ({ background: 'white', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', border: '1px solid #e2e8f0' })