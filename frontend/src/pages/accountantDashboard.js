import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

// ✅ Import PDF Services
import { 
  downloadDriverFullPDF, 
  downloadSelectedDriverPDF, 
  downloadHelperFullPDF, 
  downloadSelectedHelperPDF,
  downloadVehicleFullPDF,
  downloadSelectedVehiclePDF 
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
  const [vehicleTrips, setVehicleTrips] = useState([])
  const [companyLoads, setCompanyLoads] = useState([])
  const [driverHistory, setDriverHistory] = useState([])
  const [helperHistory, setHelperHistory] = useState([])
  const [nameMaps, setNameMaps] = useState({ drivers: {}, helpers: {}, vehicles: {}, companies: {} })
  
  // Selection States
  const [selectedDriver, setSelectedDriver] = useState('')
  const [selectedHelper, setSelectedHelper] = useState('')
  const [selectedVehicle, setSelectedVehicle] = useState('')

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

      // 1. Fetch Reference Data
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

      // 2. Fetch Transactional Data
      const [loadingEntries, unloadingEntries, dieselEntries] = await Promise.all([
        supabase.from('loading_entries').select('*').gte('created_at', start).lte('created_at', end),
        supabase.from('unloading_entries').select('*').gte('created_at', start).lte('created_at', end),
        supabase.from('diesel_entries').select('*').gte('created_at', start).lte('created_at', end)
      ])

      const lData = loadingEntries.data || []
      const uData = unloadingEntries.data || []
      const dieselRaw = dieselEntries.data || []

      // 3. Process Driver & Helper Data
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
            hHistory.push({
              helper_id: h.helper_id,
              amount: h.amount,
              date: r.created_at,
              vehicle_id: r.vehicle_id,
              company_id: r.company_id,
              driver_id: r.driver_id   // ✅ ADDED THIS LINE
            })
          })
        }
      })

      setDriverHistory(dHistory)
      setHelperHistory(hHistory)
      setDriverData(Object.entries(driverTotals).map(([id, amount]) => ({ name: dMap[id] || 'Unknown', amount })))
      setHelperData(Object.entries(helperTotals).map(([id, amount]) => ({ name: hMap[id] || 'Unknown', amount })))
      setDieselData(dieselRaw.map(d => ({ ...d, vehicle_name: vMap[d.vehicle_id] || 'Unknown' })))

      // ✅ Process Vehicle Logic (Vehicle + Company Grouping)
      const vehMap = {}

      lData.forEach(t => {
        const key = `${t.vehicle_id}_${t.company_id}`
        if (!vehMap[key]) vehMap[key] = { trips: 0, tons: 0 }
        vehMap[key].trips += 1
      })

      uData.forEach(t => {
        const key = `${t.vehicle_id}_${t.company_id}`
        if (!vehMap[key]) vehMap[key] = { trips: 0, tons: 0 }
        vehMap[key].tons += Number(t.tons || 0)
      })

      setVehicleTrips(Object.entries(vehMap).map(([key, data]) => {
        const [vehicle_id, company_id] = key.split('_')
        return {
          name: vMap[vehicle_id] || 'Unknown',
          company: cMap[company_id] || 'Unknown',
          trips: data.trips,
          tons: data.tons
        }
      }))

      const compMap = {}
      lData.forEach(l => { compMap[l.company_id] = (compMap[l.company_id] || 0) + 1 })
      setCompanyLoads(Object.entries(compMap).map(([id, count]) => ({ name: cMap[id] || 'Unknown', count })))

    } catch (err) {
      console.error(err)
      alert("Error fetching reports")
    }
    setLoading(false)
  }

  const styles = { cardStyle, tableTitleStyle, tableStyle, thStyle, tdStyle, badgeStyle };

  return (
    <div style={layoutStyle(isMobile)}>
      <div style={sidebarStyle(isMobile)}>
        <div style={logoSectionStyle(isMobile)}>
          <div style={avatarStyle}>{user.name[0].toUpperCase()}</div>
          {!isMobile && (
            <div style={{ marginLeft: '12px' }}>
              <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{user.name}</div>
              <div style={{ fontSize: '11px', color: '#888' }}>Accountant</div>
            </div>
          )}
        </div>
        <div style={{ flex: 1, width: '100%' }}>
          <div onClick={() => setTab('driver')} style={menuItemStyle(tab === 'driver')}>🚚 Driver Reports</div>
          <div onClick={() => setTab('helper')} style={menuItemStyle(tab === 'helper')}>🤝 Helper Reports</div>
          <div onClick={() => setTab('vehicle')} style={menuItemStyle(tab === 'vehicle')}>🚛 Vehicle Trips</div>
          <div onClick={() => setTab('company')} style={menuItemStyle(tab === 'company')}>🏢 Company Loads</div>
          <div onClick={() => setTab('diesel')} style={menuItemStyle(tab === 'diesel')}>⛽ Diesel Summary</div>
        </div>
        <button onClick={handleLogout} style={logoutButtonStyle}>Logout</button>
      </div>

      <div style={contentAreaStyle(isMobile)}>
        <div style={headerStyle}>
          <h2 style={{ margin: 0 }}>{tab.toUpperCase()} Panel</h2>
          <div style={dateBadgeStyle}>{new Date().toLocaleDateString()}</div>
        </div>

        <div style={cardStyle}>
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={inputGroup}>
              <label style={labelStyle}>From Date</label>
              <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} style={fieldStyle} />
            </div>
            <div style={inputGroup}>
              <label style={labelStyle}>To Date</label>
              <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} style={fieldStyle} />
            </div>
            <button onClick={loadReports} style={primaryButtonStyle}>{loading ? "..." : "Search"}</button>
            
            {tab === 'driver' && (
              <>
                <button onClick={() => downloadDriverFullPDF(fromDate, toDate, driverData, driverHistory, nameMaps)} style={secondaryButtonStyle}>Full PDF</button>
                <button onClick={() => { if(!selectedDriver) return alert("Select a driver"); downloadSelectedDriverPDF(selectedDriver, fromDate, toDate, driverHistory, nameMaps)}} style={{ ...secondaryButtonStyle, background: '#7c3aed' }}>Driver PDF</button>
              </>
            )}

            {tab === 'helper' && (
              <>
                <button onClick={() => downloadHelperFullPDF(fromDate, toDate, helperData, helperHistory, nameMaps)} style={secondaryButtonStyle}>Full PDF</button>
                <button onClick={() => { if(!selectedHelper) return alert("Select a helper"); downloadSelectedHelperPDF(selectedHelper, fromDate, toDate, helperHistory, nameMaps)}} style={{ ...secondaryButtonStyle, background: '#9333ea' }}>Helper PDF</button>
              </>
            )}

            {tab === 'vehicle' && (
              <>
                <button onClick={() => downloadVehicleFullPDF(fromDate, toDate, vehicleTrips)} style={secondaryButtonStyle}>Full PDF</button>
                <button onClick={() => { if (!selectedVehicle) return alert("Select a vehicle"); downloadSelectedVehiclePDF(selectedVehicle, fromDate, toDate, vehicleTrips)}} style={{ ...secondaryButtonStyle, background: '#7c3aed' }}>Vehicle PDF</button>
              </>
            )}
          </div>
        </div>

        <div style={{ marginTop: '30px' }}>
          {tab === 'driver' && <DriverReport driverData={driverData} driverHistory={driverHistory} nameMaps={nameMaps} styles={styles} selectedDriver={selectedDriver} setSelectedDriver={setSelectedDriver} />}
          
          {tab === 'helper' && (
            <HelperReport 
              helperData={helperData} 
              helperHistory={helperHistory} 
              nameMaps={nameMaps} 
              styles={styles} 
              selectedHelper={selectedHelper}    // ✅ PASSING PROP
              setSelectedHelper={setSelectedHelper} // ✅ PASSING PROP
            />
          )}

          {tab === 'vehicle' && <VehicleReport vehicleTrips={vehicleTrips} styles={styles} selectedVehicle={selectedVehicle} setSelectedVehicle={setSelectedVehicle} />}
          {tab === 'company' && <CompanyReport companyLoads={companyLoads} styles={styles} />}
          {tab === 'diesel' && <DieselReport dieselData={dieselData} styles={styles} />}
        </div>
      </div>
    </div>
  )
}

// Styling Constants
const badgeStyle = (type) => ({ background: type === 'Loading' ? '#e0f2fe' : '#fef2f2', color: type === 'Loading' ? '#0369a1' : '#b91c1c', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase' })
const layoutStyle = (isMobile) => ({ display: 'flex', flexDirection: isMobile ? 'column' : 'row', height: '100vh', background: '#f8fafc' })
const sidebarStyle = (isMobile) => ({ width: isMobile ? '260px' : '260px', background: '#0f172a', color: 'white', padding: '20px', display: 'flex', flexDirection: 'column' })
const logoSectionStyle = (isMobile) => ({ display: 'flex', alignItems: 'center', marginBottom: '40px' })
const avatarStyle = { width: '42px', height: '42px', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }
const contentAreaStyle = (isMobile) => ({ flex: 1, padding: '40px', overflowY: 'auto' })
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }
const cardStyle = { background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }
const inputGroup = { display: 'flex', flexDirection: 'column', gap: '5px' }
const labelStyle = { fontSize: '11px', fontWeight: 'bold', color: '#64748b' }
const fieldStyle = { padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }
const primaryButtonStyle = { background: '#2563eb', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '8px', cursor: 'pointer' }
const secondaryButtonStyle = { background: '#059669', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '8px', cursor: 'pointer' }
const logoutButtonStyle = { background: 'rgba(248, 113, 113, 0.1)', border: 'none', color: '#f87171', padding: '12px', borderRadius: '10px', cursor: 'pointer', width: '100%' }
const menuItemStyle = (active) => ({ background: active ? '#2563eb' : 'transparent', color: active ? 'white' : '#94a3b8', padding: '12px 16px', borderRadius: '10px', marginBottom: '8px', cursor: 'pointer' })
const tableStyle = { width: '100%', borderCollapse: 'collapse' }
const thStyle = { textAlign: 'left', padding: '12px', color: '#94a3b8', fontSize: '12px', borderBottom: '1px solid #f1f5f9' }
const tdStyle = { padding: '12px', fontSize: '14px', borderBottom: '1px solid #f8fafc' }
const tableTitleStyle = { margin: '0 0 15px 0', fontSize: '16px', fontWeight: '700' }
const dateBadgeStyle = { background: 'white', padding: '8px 16px', borderRadius: '20px', fontSize: '13px', border: '1px solid #e2e8f0' }