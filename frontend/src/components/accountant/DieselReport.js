export default function DieselReport({ dieselData, dieselSummary, styles }) {
  const { cardStyle, tableTitleStyle, tableStyle, thStyle, tdStyle } = styles;
  
  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <div style={{ background: '#f59e0b', width: '4px', height: '20px', borderRadius: '2px', marginRight: '10px' }}></div>
        <h3 style={{ ...tableTitleStyle, margin: 0 }}>Diesel Consumption Summary</h3>
      </div>

      {/* 🔥 Summary Cards Section Added Above Table */}
      <div style={{ 
        display: 'flex', 
        gap: '20px', 
        marginBottom: '20px', 
        flexWrap: 'wrap' 
      }}>
        <div style={{ background: '#ecfdf5', padding: '15px', borderRadius: '10px', minWidth: '120px' }}>
          <strong style={{ fontSize: '12px', color: '#065f46' }}>Total Liters</strong><br />
          <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{dieselSummary.total_liters} L</span>
        </div>

        <div style={{ background: '#eff6ff', padding: '15px', borderRadius: '10px', minWidth: '120px' }}>
          <strong style={{ fontSize: '12px', color: '#1e40af' }}>Total Amount</strong><br />
          <span style={{ fontSize: '18px', fontWeight: 'bold' }}>₹{dieselSummary.total_amount}</span>
        </div>

        <div style={{ background: '#fef3c7', padding: '15px', borderRadius: '10px', minWidth: '120px' }}>
          <strong style={{ fontSize: '12px', color: '#92400e' }}>DEF Used</strong><br />
          <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{dieselSummary.total_def} Times</span>
        </div>
      </div>
      
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thStyle}>Vehicle</th>
            <th style={thStyle}>Total Liters</th>
            <th style={thStyle}>Total Amount</th>
            <th style={thStyle}>DEF Used</th>
          </tr>
        </thead>
        <tbody>
          {dieselData.length > 0 ? (
            dieselData.map((d, i) => (
              <tr key={i}>
                <td style={tdStyle}>{d.vehicle_name}</td>
                <td style={tdStyle}>
                  <span style={{ fontWeight: '600' }}>{d.total_liters} L</span>
                </td>
                <td style={tdStyle}>
                  <span style={{ color: '#059669', fontWeight: '600' }}>₹{d.total_amount}</span>
                </td>
                <td style={tdStyle}>
                  <span style={{ 
                    background: '#fef3c7', 
                    color: '#92400e', 
                    padding: '4px 12px', 
                    borderRadius: '20px', 
                    fontSize: '12px', 
                    fontWeight: 'bold' 
                  }}>
                    {d.total_def} Times
                  </span>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" style={{ ...tdStyle, textAlign: 'center', color: '#888' }}>
                No diesel data found for the selected dates.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}