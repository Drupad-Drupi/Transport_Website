import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function UnloadingForm({ companies, drivers, vehicles, helpers, color, icon }) {
  // Form States
  const [selectedCompany, setSelectedCompany] = useState('')
  const [selectedRoute, setSelectedRoute] = useState('')
  const [selectedDriver, setSelectedDriver] = useState('')
  const [selectedVehicle, setSelectedVehicle] = useState('')
  const [money, setMoney] = useState('')
  const [tons, setTons] = useState('') 
  const [extraAmount, setExtraAmount] = useState('')
  const [selectedHelpers, setSelectedHelpers] = useState([])
  const [routes, setRoutes] = useState([])

  // Loading Link States
  const [loadingEntries, setLoadingEntries] = useState([])
  const [selectedLoading, setSelectedLoading] = useState('')

  // Load recent loading records on mount
  useEffect(() => {
    loadLoadingEntries()
  }, [])

  const loadLoadingEntries = async () => {
    // ✅ STEP 1: Filter only pending entries
    const { data } = await supabase
      .from('loading_entries')
      .select('*')
      .eq('status', 'pending') // Only fetch records that haven't been unloaded yet
      .order('created_at', { ascending: false })
      .limit(30)

    console.log("Loading entries fetched (Pending only):", data)
    setLoadingEntries(data || [])
  }

  // Auto-fill logic
  const handleLoadingSelect = async (id) => {
    setSelectedLoading(id)
    if (!id) return

    const entry = loadingEntries.find(l => String(l.id) === String(id))

    if (entry) {
      setSelectedCompany(entry.company_id)
      
      // Load routes for the company so the route ID has a match in the dropdown
      const { data: routeData } = await supabase.from('routes').select('*').eq('company_id', entry.company_id)
      setRoutes(routeData || [])
      
      setSelectedRoute(entry.route_id)
      setSelectedDriver(entry.driver_id)
      setSelectedVehicle(entry.vehicle_id)
      setTons(entry.tons)
    }
  }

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
    if (!selectedCompany || !selectedRoute || !selectedDriver || !selectedVehicle || !money || !tons) {
      alert("Please fill all fields"); 
      return;
    }

    const routeObj = routes.find(r => r.id === selectedRoute)
    const helperData = selectedHelpers.map(h => ({ helper_id: h.id, amount: Number(h.amount || 0) }))

    // 1. Save Unloading Entry
    const { error } = await supabase.from('unloading_entries').insert([{
      loading_id: selectedLoading || null,
      company_id: selectedCompany, 
      route_id: selectedRoute, 
      driver_id: selectedDriver,
      vehicle_id: selectedVehicle, 
      driver_amount: Number(money), 
      tons: Number(tons), 
      helpers: helperData, 
      extra_amount: Number(extraAmount || 0),
      from_location: routeObj?.from_location || '',
      to_location: routeObj?.to_location || ''
    }])

    if (error) {
      alert("Error: " + error.message)
    } else {
      // ✅ STEP 2: Mark as unloaded in loading_entries table
      if (selectedLoading) {
        await supabase
          .from('loading_entries')
          .update({ status: 'unloaded' })
          .eq('id', selectedLoading)
      }

      alert(`Unloading entry saved successfully! 🔥`)

      // ✅ STEP 3: Refresh dropdown so completed records disappear
      await loadLoadingEntries()

      // Reset Form
      setSelectedCompany(''); setSelectedRoute(''); setSelectedDriver(''); 
      setSelectedVehicle(''); setMoney(''); setTons(''); 
      setSelectedHelpers([]); setExtraAmount(''); setRoutes([]);
      setSelectedLoading(''); 
    }
  }

  return (
    <div style={{ padding: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px' }}>
        <div style={{ background: color, width: '4px', height: '24px', borderRadius: '2px', marginRight: '12px' }}></div>
        <h3 style={{ margin: 0 }}>{icon} New Unloading Entry</h3>
      </div>
      
      <div style={gridStyle}>
        
        {/* Link Dropdown */}
        <div style={{ ...inputGroup, gridColumn: '1 / -1' }}>
          <label style={{ ...labelStyle, color: '#2563eb' }}>Select Loading Entry to Auto-Fill (Pending Only)</label>
          <select 
            style={{ ...fieldStyle, border: '1px solid #2563eb', background: '#eff6ff' }} 
            value={selectedLoading}
            onChange={(e) => handleLoadingSelect(e.target.value)}
          >
            <option value="">-- Search Loading Record --</option>
            {loadingEntries.map(l => {
              const company = companies.find(c => String(c.id) === String(l.company_id))
              const vehicle = vehicles.find(v => String(v.id) === String(l.vehicle_id))
              return (
                <option key={l.id} value={l.id}>
                  {company?.name || 'Unknown'} - {vehicle?.vehicle_number || 'N/A'} ({l.tons} tons)
                </option>
              )
            })}
          </select>
        </div>

        <div style={inputGroup}><label style={labelStyle}>Company</label>
          <select style={fieldStyle} value={selectedCompany} onChange={e => handleCompanyChange(e.target.value)}>
            <option value="">Select Company</option>
            {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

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

        <div style={inputGroup}><label style={labelStyle}>Tons (Weight)</label>
          <input type="number" style={fieldStyle} value={tons} onChange={e => setTons(e.target.value)} placeholder="Enter tons" />
        </div>

        <div style={inputGroup}><label style={labelStyle}>Driver Amount</label>
          <input type="number" style={fieldStyle} value={money} onChange={e => setMoney(e.target.value)} placeholder="Amount" />
        </div>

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