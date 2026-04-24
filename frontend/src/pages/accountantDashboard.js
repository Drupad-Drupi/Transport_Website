import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

export default function AccountantDashboard({ setPage }) {
  const user = JSON.parse(localStorage.getItem('accountant'))
  const [isMobile, setIsMobile] = useState(false)
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState('driver')

  const [driverData, setDriverData] = useState([])
  const [helperData, setHelperData] = useState([])
  const [dieselData, setDieselData] = useState([])
  const [vehicleTrips, setVehicleTrips] = useState([])
  const [companyLoads, setCompanyLoads] = useState([])
  
  // STEP 1: ADD NEW STATE
  const [driverHistory, setDriverHistory] = useState([])
  
  // For name mapping (persistence across re-renders)
  const [nameMaps, setNameMaps] = useState({ drivers: {}, helpers: {}, vehicles: {}, companies: {} })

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

      // FETCH MASTER DATA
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

      // FETCH ENTRIES
      const [loadingEntries, unloadingEntries, dieselEntries] = await Promise.all([
        supabase.from('loading_entries').select('*').gte('created_at', start).lte('created_at', end),
        supabase.from('unloading_entries').select('*').gte('created_at', start).lte('created_at', end),
        supabase.from('diesel_entries').select('*').gte('created_at', start).lte('created_at', end)
      ])

      const lData = loadingEntries.data || []
      const uData = unloadingEntries.data || []
      const dieselRaw = dieselEntries.data || []

      // --- PROCESS TOTALS ---
      const driverTotals = {}
      const helperTotals = {}
      
      // 🧱 STEP 2: DRIVER HISTORY LOGIC
      const history = []

      lData.forEach(r => {
        if (r.driver_id) driverTotals[r.driver_id] = (driverTotals[r.driver_id] || 0) + Number(r.driver_amount || 0)
        if (r.helper_id) helperTotals[r.helper_id] = (helperTotals[r.helper_id] || 0) + Number(r.helper_amount || 0)
        
        history.push({
          driver_id: r.driver_id,
          type: 'Loading',
          date: r.created_at,
          amount: r.driver_amount,
          vehicle_id: r.vehicle_id,
          company_id: r.company_id
        })
      })

      uData.forEach(r => {
        if (r.driver_id) driverTotals[r.driver_id] = (driverTotals[r.driver_id] || 0) + Number(r.driver_amount || 0)
        if (r.helper_id) helperTotals[r.helper_id] = (helperTotals[r.helper_id] || 0) + Number(r.helper_amount || 0)
        
        history.push({
          driver_id: r.driver_id,
          type: 'Unloading',
          date: r.created_at,
          amount: r.driver_amount,
          vehicle_id: r.vehicle_id,
          company_id: r.company_id
        })
      })

      setDriverHistory(history)
      setDriverData(Object.entries(driverTotals).map(([id, amount]) => ({ name: dMap[id] || 'Unknown', amount })))
      setHelperData(Object.entries(helperTotals).map(([id, amount]) => ({ name: hMap[id] || 'Unknown', amount })))
      setDieselData(dieselRaw.map(d => ({ ...d, vehicle_name: vMap[d.vehicle_id] || 'Unknown' })))

      // TRIPS & LOADS
      const vehMap = {}
      lData.forEach(t => { vehMap[t.vehicle_id] = (vehMap[t.vehicle_id] || 0) + 1 })
      setVehicleTrips(Object.entries(vehMap).map(([id, count]) => ({ name: vMap[id] || 'Unknown', count })))

      const compMap = {}
      lData.forEach(l => { compMap[l.company_id] = (compMap[l.company_id] || 0) + 1 })
      setCompanyLoads(Object.entries(compMap).map(([id, count]) => ({ name: cMap[id] || 'Unknown', count })))

    } catch (err) {
      alert("Error fetching reports")
    }
    setLoading(false)
  }

  const downloadPDF = () => {
    const doc = new jsPDF()
    doc.setFontSize(18); doc.text("Sri Guruprasad Transport - Full Report", 14, 20)
    doc.setFontSize(10); doc.text(`Period: ${fromDate} to ${toDate}`, 14, 28)

    const sections = [
      { title: 'Driver Totals', head: [['Driver Name', 'Total (Rs)']], data: driverData.map(d => [d.name, d.amount]) },
      { title: 'Helper Totals', head: [['Helper Name', 'Total (Rs)']], data: helperData.map(h => [h.name, h.amount]) },
      { title: 'Vehicle Trips', head: [['Vehicle', 'Trips']], data: vehicleTrips.map(v => [v.name, v.count]) },
      { title: 'Company Loads', head: [['Company', 'Loads']], data: companyLoads.map(c => [c.name, c.count]) },
      { title: 'Diesel Summary', head: [['Vehicle', 'Liters', 'Amount', 'KM']], data: dieselData.map(d => [d.vehicle_name, d.liters, d.amount, d.kilometer]) }
    ]

    let currentY = 35
    sections.forEach(sec => {
      if (sec.data.length > 0) {
        doc.setFontSize(12); doc.text(sec.title, 14, currentY)
        doc.autoTable({ startY: currentY + 5, head: sec.head, body: sec.data })
        currentY = doc.lastAutoTable.finalY + 15
      }
    })

    // 🧱 STEP 6: ADD DRIVER HISTORY TO PDF
    if (driverHistory.length > 0) {
      if (currentY > 240) { doc.addPage(); currentY = 20 }
      doc.setFontSize(12); doc.text("Driver Transaction History", 14, currentY)
      doc.autoTable({
        startY: currentY + 5,
        head: [['Driver', 'Type', 'Date', 'Company', 'Vehicle', 'Amount']],
        body: driverHistory.map(h => [
          nameMaps.drivers[h.driver_id] || 'Unknown',
          h.type,
          new Date(h.date).toLocaleDateString(),
          nameMaps.companies[h.company_id] || 'Unknown',
          nameMaps.vehicles[h.vehicle_id] || 'Unknown',
          `Rs. ${h.amount}`
        ])
      })
    }

    doc.save(`Transport_Financial_Report.pdf`)
  }

  return (
    <div style={layoutStyle(isMobile)}>
      {/* SIDEBAR */}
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
          <div onClick={() => setTab('driver')} style={menuItemStyle(tab === 'driver')}>📊 Driver Reports</div>
          <div onClick={() => setTab('helper')} style={menuItemStyle(tab === 'helper')}>👷 Helper Reports</div>
          <div onClick={() => setTab('vehicle')} style={menuItemStyle(tab === 'vehicle')}>🚗 Vehicle Trips</div>
          <div onClick={() => setTab('company')} style={menuItemStyle(tab === 'company')}>🏢 Company Loads</div>
          <div onClick={() => setTab('diesel')} style={menuItemStyle(tab === 'diesel')}>⛽ Diesel Summary</div>
        </div>
        <button onClick={handleLogout} style={logoutButtonStyle}>Logout</button>
      </div>

      {/* MAIN CONTENT */}
      <div style={contentAreaStyle(isMobile)}>
        <div style={headerStyle}>
          <h2 style={{ margin: 0, textTransform: 'capitalize' }}>{tab} Panel</h2>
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
            <button onClick={downloadPDF} style={secondaryButtonStyle}>Export PDF</button>
          </div>
        </div>

        <div style={{ marginTop: '30px' }} className="fade-in">
          {tab === 'driver' && (
            <>
              <div style={cardStyle}>
                <h3 style={tableTitleStyle}>Driver Payment Summary</h3>
                <table style={tableStyle}>
                  <thead><tr><th style={thStyle}>Driver Name</th><th style={thStyle}>Total (₹)</th></tr></thead>
                  <tbody>
                    {driverData.map((d, i) => (
                      <tr key={i}><td style={tdStyle}>{d.name}</td><td style={tdStyle}>₹{d.amount}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 🧱 STEP 4: DRIVER HISTORY TABLE */}
              <div style={{ ...cardStyle, marginTop: '25px' }}>
                <h3 style={tableTitleStyle}>📋 Driver Transaction History</h3>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Driver</th>
                      <th style={thStyle}>Type</th>
                      <th style={thStyle}>Date</th>
                      <th style={thStyle}>Company</th>
                      <th style={thStyle}>Vehicle</th>
                      <th style={thStyle}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {driverHistory.length > 0 ? driverHistory.map((h, i) => (
                      <tr key={i}>
                        <td style={tdStyle}>{nameMaps.drivers[h.driver_id] || 'Unknown'}</td>
                        <td style={tdStyle}><span style={badgeStyle(h.type)}>{h.type}</span></td>
                        <td style={tdStyle}>{new Date(h.date).toLocaleDateString()}</td>
                        <td style={tdStyle}>{nameMaps.companies[h.company_id] || 'Unknown'}</td>
                        <td style={tdStyle}>{nameMaps.vehicles[h.vehicle_id] || 'Unknown'}</td>
                        <td style={tdStyle}>₹{h.amount}</td>
                      </tr>
                    )) : <tr><td colSpan="6" style={{...tdStyle, textAlign: 'center'}}>No transactions found</td></tr>}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* OTHER TABS (Helper, Vehicle, Company, Diesel - Same as previous logic) */}
          {tab === 'helper' && (
            <div style={cardStyle}>
              <h3 style={tableTitleStyle}>Helper Payments</h3>
              <table style={tableStyle}>
                <thead><tr><th style={thStyle}>Helper Name</th><th style={thStyle}>Total (₹)</th></tr></thead>
                <tbody>{helperData.map((h, i) => (<tr key={i}><td style={tdStyle}>{h.name}</td><td style={tdStyle}>₹{h.amount}</td></tr>))}</tbody>
              </table>
            </div>
          )}

          {tab === 'vehicle' && (
            <div style={cardStyle}>
              <h3 style={tableTitleStyle}>Vehicle Trips</h3>
              <table style={tableStyle}>
                <thead><tr><th style={thStyle}>Vehicle</th><th style={thStyle}>Trips</th></tr></thead>
                <tbody>{vehicleTrips.map((v, i) => (<tr key={i}><td style={tdStyle}>{v.name}</td><td style={tdStyle}>{v.count}</td></tr>))}</tbody>
              </table>
            </div>
          )}

          {tab === 'company' && (
            <div style={cardStyle}>
              <h3 style={tableTitleStyle}>Company Loads</h3>
              <table style={tableStyle}>
                <thead><tr><th style={thStyle}>Company</th><th style={thStyle}>Loads</th></tr></thead>
                <tbody>{companyLoads.map((c, i) => (<tr key={i}><td style={tdStyle}>{c.name}</td><td style={tdStyle}>{c.count}</td></tr>))}</tbody>
              </table>
            </div>
          )}

          {tab === 'diesel' && (
            <div style={cardStyle}>
              <h3 style={tableTitleStyle}>Diesel Consumption</h3>
              <table style={tableStyle}>
                <thead><tr><th style={thStyle}>Vehicle</th><th style={thStyle}>Liters</th><th style={thStyle}>Amount</th><th style={thStyle}>KM</th></tr></thead>
                <tbody>{dieselData.map((d, i) => (<tr key={i}><td style={tdStyle}>{d.vehicle_name}</td><td style={tdStyle}>{d.liters} L</td><td style={tdStyle}>₹{d.amount}</td><td style={tdStyle}>{d.kilometer}</td></tr>))}</tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// --- STYLES ---
const badgeStyle = (type) => ({ background: type === 'Loading' ? '#e0f2fe' : '#fef2f2', color: type === 'Loading' ? '#0369a1' : '#b91c1c', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase' })
const layoutStyle = (isMobile) => ({ display: 'flex', flexDirection: isMobile ? 'column' : 'row', height: '100vh', background: '#f8fafc', fontFamily: "'Inter', sans-serif" })
const sidebarStyle = (isMobile) => ({ width: isMobile ? '100%' : '260px', background: '#0f172a', color: 'white', padding: '20px', display: 'flex', flexDirection: isMobile ? 'row' : 'column', alignItems: 'center' })
const logoSectionStyle = (isMobile) => ({ display: 'flex', alignItems: 'center', marginBottom: isMobile ? '0' : '40px', flex: isMobile ? 1 : 'none' })
const avatarStyle = { width: '42px', height: '42px', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }
const contentAreaStyle = (isMobile) => ({ flex: 1, padding: isMobile ? '15px' : '40px', overflowY: 'auto' })
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }
const cardStyle = { background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }
const inputGroup = { display: 'flex', flexDirection: 'column', gap: '5px' }
const labelStyle = { fontSize: '11px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }
const fieldStyle = { padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc' }
const primaryButtonStyle = { background: '#2563eb', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }
const secondaryButtonStyle = { background: '#059669', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', marginLeft: '10px' }
const logoutButtonStyle = { background: 'rgba(248, 113, 113, 0.1)', border: 'none', color: '#f87171', padding: '12px', borderRadius: '10px', cursor: 'pointer', width: '100%', fontWeight: '600' }
const menuItemStyle = (active) => ({ background: active ? '#2563eb' : 'transparent', color: active ? 'white' : '#94a3b8', padding: '12px 16px', borderRadius: '10px', fontWeight: '600', marginBottom: '8px', cursor: 'pointer', fontSize: '14px' })
const tableStyle = { width: '100%', borderCollapse: 'collapse', marginTop: '10px' }
const thStyle = { textAlign: 'left', padding: '12px', color: '#94a3b8', fontSize: '12px', borderBottom: '1px solid #f1f5f9', textTransform: 'uppercase' }
const tdStyle = { padding: '12px', fontSize: '14px', borderBottom: '1px solid #f8fafc', color: '#334155' }
const tableTitleStyle = { margin: '0 0 15px 0', fontSize: '16px', fontWeight: '700' }
const dateBadgeStyle = { background: 'white', padding: '8px 16px', borderRadius: '20px', fontSize: '13px', color: '#64748b', border: '1px solid #e2e8f0' }