export default function DriverReport({ 
  driverData, 
  driverHistory, 
  nameMaps, 
  styles,
  selectedDriver,
  setSelectedDriver 
}) {
  const { cardStyle, tableTitleStyle, tableStyle, thStyle, tdStyle, badgeStyle } = styles;

  // Filter Logic based on prop
  const filteredHistory = selectedDriver
    ? driverHistory.filter(h => String(h.driver_id) === String(selectedDriver))
    : driverHistory

  return (
    <>
      {/* Driver Summary Table */}
      <div style={cardStyle}>
        <h3 style={tableTitleStyle}>Driver Payment Summary</h3>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Driver Name</th>
              <th style={thStyle}>Total (₹)</th>
            </tr>
          </thead>
          <tbody>
            {driverData.map((d, i) => (
              <tr key={i}>
                <td style={tdStyle}>{d.name}</td>
                <td style={tdStyle}>₹{d.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Transaction History with Filter */}
      <div style={{ ...cardStyle, marginTop: '25px' }}>
        <h3 style={tableTitleStyle}>📋 Driver Transaction History</h3>

        {/* Dropdown UI using props */}
        <div style={{ marginBottom: '15px' }}>
          <label style={{ fontWeight: '600', fontSize: '13px', color: '#64748b' }}>
            Select Driver to Filter & Export: 
          </label>
          <select
            value={selectedDriver}
            onChange={(e) => setSelectedDriver(e.target.value)}
            style={{
              marginLeft: '10px',
              padding: '8px',
              borderRadius: '6px',
              border: '1px solid #e2e8f0',
              background: '#f8fafc'
            }}
          >
            <option value="">All Drivers</option>
            {Object.entries(nameMaps.drivers).map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
        </div>

        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Driver</th>
              <th style={thStyle}>Type</th>
              <th style={thStyle}>Date</th>
              <th style={thStyle}>Company</th>
              <th style={thStyle}>Vehicle</th>
              <th style={thStyle}>Tons</th> {/* ✅ ADDED COLUMN */}
              <th style={thStyle}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {filteredHistory.length > 0 ? (
              filteredHistory.map((h, i) => (
                <tr key={i}>
                  <td style={tdStyle}>{nameMaps.drivers[h.driver_id] || 'Unknown'}</td>
                  <td style={tdStyle}><span style={badgeStyle(h.type)}>{h.type}</span></td>
                  <td style={tdStyle}>{new Date(h.date).toLocaleDateString()}</td>
                  <td style={tdStyle}>{nameMaps.companies[h.company_id] || 'Unknown'}</td>
                  <td style={tdStyle}>{nameMaps.vehicles[h.vehicle_id] || 'Unknown'}</td>
                  <td style={tdStyle}>{h.tons || 0}</td> {/* ✅ ADDED ROW DATA */}
                  <td style={tdStyle}>₹{h.amount}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" style={{ ...tdStyle, textAlign: 'center', color: '#888' }}>
                  No transactions found for this selection.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}