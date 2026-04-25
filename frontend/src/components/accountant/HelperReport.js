export default function HelperReport({ 
  helperData, 
  helperHistory, 
  nameMaps, 
  styles, 
  selectedHelper, 
  setSelectedHelper 
}) {
  const { cardStyle, tableTitleStyle, tableStyle, thStyle, tdStyle } = styles;

  return (
    <div style={cardStyle}>
      
      {/* ✅ NEW: HELPER SELECTOR */}
      <select 
        value={selectedHelper} 
        onChange={(e) => setSelectedHelper(e.target.value)} 
        style={{ marginBottom: '15px', padding: '8px', borderRadius: '6px', border: '1px solid #e2e8f0' }}
      >
        <option value="">Select Helper</option>
        {Object.entries(nameMaps.helpers).map(([id, name]) => (
          <option key={id} value={id}>{name}</option>
        ))}
      </select>

      {/* ✅ SUMMARY TABLE */}
      <h3 style={tableTitleStyle}>Helper Payments</h3>
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thStyle}>Helper Name</th>
            <th style={thStyle}>Total (₹)</th>
          </tr>
        </thead>
        <tbody>
          {helperData.length > 0 ? (
            helperData.map((h, i) => (
              <tr key={i}>
                <td style={tdStyle}>{h.name}</td>
                <td style={tdStyle}>₹{h.amount}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="2" style={{ ...tdStyle, textAlign: 'center', color: '#888' }}>
                No helper summary data found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* ✅ DETAILED TABLE WITH FILTER */}
      <h3 style={{ ...tableTitleStyle, marginTop: "40px" }}>📋 Helper Detailed Report</h3>
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thStyle}>Helper</th>
            <th style={thStyle}>Driver</th>
            <th style={thStyle}>Vehicle</th>
            <th style={thStyle}>Tons</th>
            <th style={thStyle}>Date</th>
            <th style={thStyle}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {helperHistory && helperHistory.length > 0 ? (
            helperHistory
              .filter(h => !selectedHelper || String(h.helper_id) === String(selectedHelper)) // ✅ FILTER ADDED
              .map((h, i) => (
                <tr key={i}>
                  <td style={tdStyle}>
                    {nameMaps.helpers[h.helper_id] || 'Unknown'}
                  </td>
                  <td style={tdStyle}>
                    {nameMaps.drivers[h.driver_id] || 'Unknown'}
                  </td>
                  <td style={tdStyle}>
                    {nameMaps.vehicles[h.vehicle_id] || 'Unknown'}
                  </td>
                  <td style={tdStyle}>
                    {h.tons || 0}
                  </td>
                  <td style={tdStyle}>
                    {new Date(h.date).toLocaleDateString()}
                  </td>
                  <td style={tdStyle}>
                    ₹{h.amount}
                  </td>
                </tr>
              ))
          ) : (
            <tr>
              <td colSpan="6" style={{ ...tdStyle, textAlign: 'center', color: '#888' }}>
                No detailed transactions found for the selected dates.
              </td>
            </tr>
          )}
        </tbody>
      </table>

    </div>
  )
}