import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function LoadingForm({ companies, drivers, vehicles, color, icon }) {
  const [selectedCompany, setSelectedCompany] = useState('')
  const [selectedRoute, setSelectedRoute] = useState('')
  const [selectedDriver, setSelectedDriver] = useState('')
  const [selectedVehicle, setSelectedVehicle] = useState('')
  const [money, setMoney] = useState('')
  const [routes, setRoutes] = useState([])

  const handleCompanyChange = async (id) => {
    setSelectedCompany(id)
    setSelectedRoute('')
    if(!id) { setRoutes([]); return; }
    // Fetch routes for the selected company
    const { data } = await supabase.from('routes').select('*').eq('company_id', id)
    setRoutes(data || [])
  }

  const handleSubmit = async () => {
    if (!selectedCompany || !selectedRoute || !selectedDriver || !selectedVehicle || !money) {
      alert("Please fill all fields")
      return
    }

    // Find the full route object from our list to get the From/To values
    const routeObj = routes.find(r => r.id === selectedRoute)

    const { error } = await supabase.from('loading_entries').insert([{
      company_id: selectedCompany,
      route_id: selectedRoute,
      driver_id: selectedDriver,
      vehicle_id: selectedVehicle,
      driver_amount: money,
      // Automatically pulling from the selected route object
      from_location: routeObj?.from_location || '', 
      to_location: routeObj?.to_location || ''
    }])

    if (error) {
      alert("Error saving: " + error.message)
    } else {
      alert(`Loading entry saved 🔥`)
      setSelectedCompany(''); setSelectedRoute(''); setSelectedDriver('');
      setSelectedVehicle(''); setMoney(''); setRoutes([])
    }
  }

  return (
    <div style={{ padding: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px' }}>
        <div style={{ background: color, width: '4px', height: '24px', borderRadius: '2px', marginRight: '12px' }}></div>
        <h3 style={{ margin: 0 }}>{icon} New Loading Entry</h3>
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
          <label style={labelStyle}>Select Route (From - To)</label>
          <select 
            style={fieldStyle} 
            value={selectedRoute} 
            disabled={!selectedCompany} 
            onChange={e => setSelectedRoute(e.target.value)}
          >
            <option value="">{selectedCompany ? "Select Route" : "Select Company First"}</option>
            {routes.map(r => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.from_location} → {r.to_location})
              </option>
            ))}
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
          <input 
            type="number" 
            style={fieldStyle} 
            value={money} 
            onChange={e => setMoney(e.target.value)} 
            placeholder="Enter amount" 
          />
        </div>
      </div>

      <button style={submitButtonStyle} onClick={handleSubmit}>Save Loading Record</button>
    </div>
  )
}

const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '30px' }
const inputGroup = { display: 'flex', flexDirection: 'column', gap: '8px' }
const labelStyle = { fontSize: '13px', fontWeight: '600', color: '#888' }
const fieldStyle = { padding: '12px', borderRadius: '8px', border: '1px solid #eee', background: '#fcfcfc', fontSize: '15px' }
const submitButtonStyle = { background: '#1a1a1a', color: 'white', border: 'none', padding: '14px 28px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', width: '100%' }