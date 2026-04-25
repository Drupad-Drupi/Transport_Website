export default function VehicleReport({ vehicleTrips, styles, selectedVehicle, setSelectedVehicle }) {
  const { cardStyle, tableTitleStyle, tableStyle, thStyle, tdStyle } = styles;

  const filteredVehicles = selectedVehicle
    ? vehicleTrips.filter(v => v.name === selectedVehicle)
    : vehicleTrips

  return (
    <div style={cardStyle} className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <div style={{ background: '#3b82f6', width: '4px', height: '20px', borderRadius: '2px', marginRight: '10px' }}></div>
        <h3 style={{ ...tableTitleStyle, margin: 0 }}>Vehicle Trip & Tonnage Summary</h3>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ fontWeight: '600', fontSize: '13px' }}>Select Vehicle:</label>
        <select
          value={selectedVehicle}
          onChange={(e) => setSelectedVehicle(e.target.value)}
          style={{ marginLeft: '10px', padding: '8px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px' }}
        >
          <option value="">All Vehicles</option>
          {/* Create unique vehicle list for dropdown */}
          {[...new Set(vehicleTrips.map(v => v.name))].map((name, i) => (
            <option key={i} value={name}>{name}</option>
          ))}
        </select>
      </div>

      <table style={tableStyle}>
        <thead>
          <tr>
            {/* ✅ UPDATED HEADERS */}
            <th style={thStyle}>Vehicle</th>
            <th style={thStyle}>Company</th>
            <th style={thStyle}>Trips</th>
            <th style={thStyle}>Tons</th>
          </tr>
        </thead>
        <tbody>
          {filteredVehicles.length > 0 ? (
            filteredVehicles.map((v, i) => (
              <tr key={i}>
                {/* ✅ UPDATED BODY */}
                <td style={tdStyle}>{v.name}</td>
                <td style={tdStyle}>{v.company}</td>
                <td style={tdStyle}>
                  <span style={{ background: '#eff6ff', color: '#1d4ed8', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                    {v.trips} Trips
                  </span>
                </td>
                <td style={tdStyle}>
                  <span style={{ background: '#ecfdf5', color: '#047857', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                    {v.tons} Tons
                  </span>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              {/* ✅ FIXED COLSPAN TO 4 */}
              <td colSpan="4" style={{ ...tdStyle, textAlign: 'center', color: '#888' }}>
                No vehicle data found for the selected dates.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}