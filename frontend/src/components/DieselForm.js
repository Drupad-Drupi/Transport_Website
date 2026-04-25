import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function DieselForm({ vehicles, color, icon }) {
  const [selectedVehicle, setSelectedVehicle] = useState('')
  const [liters, setLiters] = useState('')
  const [dieselAmount, setDieselAmount] = useState('')
  const [kilometer, setKilometer] = useState('')
  
  // ✅ STEP 1: Add AdBlue State
  const [adBlue, setAdBlue] = useState(0)

  const handleDieselSubmit = async () => {
    if (!selectedVehicle || !liters || !dieselAmount || !kilometer) {
      alert("Fill all fields")
      return
    }

    // ✅ STEP 3: Update Insert Query with adblue_def
    const { error } = await supabase.from('diesel_entries').insert([{
      vehicle_id: selectedVehicle,
      liters: liters,
      amount: dieselAmount,
      kilometer: kilometer,
      adblue_def: adBlue // Saves 0 or 1 to the database
    }])

    if (error) {
      alert("Error saving: " + error.message)
    } else {
      alert("Diesel entry saved ⛽")
      // ✅ STEP 4: Reset state after submit
      setSelectedVehicle('')
      setLiters('')
      setDieselAmount('')
      setKilometer('')
      setAdBlue(0) 
    }
  }

  return (
    <div style={{ padding: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px' }}>
        <div style={{ background: color, width: '4px', height: '24px', borderRadius: '2px', marginRight: '12px' }}></div>
        <h3 style={{ margin: 0 }}>{icon} New Diesel Entry</h3>
      </div>

      <div style={gridStyle}>
        <div style={inputGroup}>
          <label style={labelStyle}>Vehicle</label>
          <select style={fieldStyle} value={selectedVehicle} onChange={e => setSelectedVehicle(e.target.value)}>
            <option value="">Select Vehicle</option>
            {vehicles.map(v => <option key={v.id} value={v.id}>{v.vehicle_number}</option>)}
          </select>
        </div>
        
        <div style={inputGroup}>
          <label style={labelStyle}>Liters</label>
          <input type="number" value={liters} onChange={e => setLiters(e.target.value)} style={fieldStyle} placeholder="Enter liters" />
        </div>

        <div style={inputGroup}>
          <label style={labelStyle}>Amount</label>
          <input type="number" value={dieselAmount} onChange={e => setDieselAmount(e.target.value)} style={fieldStyle} placeholder="Enter amount" />
        </div>

        {/* ✅ STEP 2: Add AdBlue UI Field */}
        <div style={inputGroup}>
          <label style={labelStyle}>AdBlue DEF Used</label>
          <select
            style={fieldStyle}
            value={adBlue}
            onChange={(e) => setAdBlue(Number(e.target.value))}
          >
            <option value={0}>No (0)</option>
            <option value={1}>Yes (1)</option>
          </select>
        </div>

        <div style={inputGroup}>
          <label style={labelStyle}>Kilometer</label>
          <input type="number" value={kilometer} onChange={e => setKilometer(e.target.value)} style={fieldStyle} placeholder="Enter KM" />
        </div>
      </div>
      <button style={submitButtonStyle} onClick={handleDieselSubmit}>Save Diesel Entry</button>
    </div>
  )
}

// Styling (Kept as per your original file)
const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '30px' }
const inputGroup = { display: 'flex', flexDirection: 'column', gap: '8px' }
const labelStyle = { fontSize: '13px', fontWeight: '600', color: '#888' }
const fieldStyle = { padding: '12px', borderRadius: '8px', border: '1px solid #eee', background: '#fcfcfc', fontSize: '15px' }
const submitButtonStyle = { background: '#1a1a1a', color: 'white', border: 'none', padding: '14px 28px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', width: '100%' }