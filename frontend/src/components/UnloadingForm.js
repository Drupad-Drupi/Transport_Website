import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function UnloadingForm({ companies, drivers, vehicles, helpers, color, icon }) {
  const [selectedCompany, setSelectedCompany] = useState('')
  const [selectedRoute, setSelectedRoute] = useState('')
  const [selectedDriver, setSelectedDriver] = useState('')
  const [selectedVehicle, setSelectedVehicle] = useState('')
  const [money, setMoney] = useState('')
  const [tons, setTons] = useState('') // STEP 1: Add State for Tons
  const [extraAmount, setExtraAmount] = useState('')
  const [selectedHelpers, setSelectedHelpers] = useState([])
  const [routes, setRoutes] = useState([])

  const handleCompanyChange = async (id) => {
    setSelectedCompany(id); 
    setSelectedRoute('')
    if(!id) { setRoutes([]); return; }
    const { data } = await supabase.from('routes').select('*').eq('company_id', id)
    setRoutes(data || [])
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
    setSelectedHelpers(selectedHelpers.map(h => h.id === id ? { ...h, amount: value } : h))
  }

  const handleSubmit = async () => {
    // STEP 3: Update Validation to include tons
    if (!selectedCompany || !selectedRoute || !selectedDriver || !selectedVehicle || !money || !tons) {
      alert("Please fill all fields including Weight (Tons)"); 
      return;
    }

    const routeObj = routes.find(r => r.id === selectedRoute)
    const helperData = selectedHelpers.map(h => ({ helper_id: h.id, amount: Number(h.amount || 0) }))

    // STEP 4: Insert into Supabase
    const { error } = await supabase.from('unloading_entries').insert([{
      company_id: selectedCompany, 
      route_id: selectedRoute, 
      driver_id: selectedDriver,
      vehicle_id: selectedVehicle, 
      driver_amount: money, 
      tons: Number(tons), // Save tons as a number
      helpers: helperData, 
      extra_amount: extraAmount,
      // Pulling locations from the selected route dropdown logic
      from_location: routeObj?.from_location || '',
      to_location: routeObj?.to_location || ''
    }])

    if (error) alert("Error: " + error.message)
    else {
      alert(`Unloading entry saved 🔥`)
      // STEP 5: Reset all states
      setSelectedCompany(''); setSelectedRoute(''); setSelectedDriver(''); 
      setSelectedVehicle(''); setMoney(''); setTons(''); // Reset Tons
      setSelectedHelpers([]); setExtraAmount(''); setRoutes([])
    }
  }

  return (
    <div style={{ padding: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px' }}>
        <div style={{ background: color, width: '4px', height: '24px', borderRadius: '2px', marginRight: '12px' }}></div>
        <h3 style={{ margin: 0 }}>{icon} New Unloading Entry</h3>
      </div>
      
      <div style={gridStyle}>
        <div style={inputGroup}><label style={labelStyle}>Company</label>
          <select style={fieldStyle} value={selectedCompany} onChange={e => handleCompanyChange(e.target.value)}>
            <option value="">Select Company</option>
            {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {/* Route Dropdown with From/To included */}
        <div style={inputGroup}><label style={labelStyle}>Route (From - To)</label>
          <select style={fieldStyle} value={selectedRoute} disabled={!selectedCompany} onChange={e => setSelectedRoute(e.target.value)}>
            <option value="">Select Route</option>
            {routes.map(r => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.from_location} → {r.to_location})
              </option>
            ))}
          </select>
        </div>

        <div style={inputGroup}><label style={labelStyle}>Driver</label>
          <select style={fieldStyle} value={selectedDriver} onChange={e => setSelectedDriver(e.target.value)}>
            <option value="">Select Driver</option>
            {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>

        <div style={inputGroup}><label style={labelStyle}>Vehicle</label>
          <select style={fieldStyle} value={selectedVehicle} onChange={e => setSelectedVehicle(e.target.value)}>
            <option value="">Select Vehicle</option>
            {vehicles.map(v => <option key={v.id} value={v.id}>{v.vehicle_number}</option>)}
          </select>
        </div>

        <div style={inputGroup}><label style={labelStyle}>Driver Amount</label>
          <input type="number" style={fieldStyle} value={money} onChange={e => setMoney(e.target.value)} placeholder="Amount" />
        </div>

        {/* STEP 2: Add Tons Input Field */}
        <div style={inputGroup}><label style={labelStyle}>Tons (Weight)</label>
          <input type="number" style={fieldStyle} value={tons} onChange={e => setTons(e.target.value)} placeholder="Enter tons" />
        </div>

        {/* Helpers Assignment */}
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
                      <input type="number" placeholder="Amount" value={selected.amount} onChange={(e) => handleHelperAmountChange(h.id, e.target.value)}
                        style={{ width: '120px', padding: '6px', borderRadius: '4px', border: '1px solid #ddd' }} />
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
      </div>
      <button style={submitButtonStyle} onClick={handleSubmit}>Save Unloading Record</button>
    </div>
  )
}

const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '30px' }
const inputGroup = { display: 'flex', flexDirection: 'column', gap: '8px' }
const labelStyle = { fontSize: '13px', fontWeight: '600', color: '#888' }
const fieldStyle = { padding: '12px', borderRadius: '8px', border: '1px solid #eee', background: '#fcfcfc', fontSize: '15px' }
const submitButtonStyle = { background: '#1a1a1a', color: 'white', border: 'none', padding: '14px 28px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', width: '100%' }