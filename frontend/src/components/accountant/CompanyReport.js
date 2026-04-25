export default function CompanyReport({ companyLoads, styles }) {
  const { cardStyle, tableTitleStyle, tableStyle, thStyle, tdStyle } = styles;
  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <div style={{ background: '#10b981', width: '4px', height: '20px', borderRadius: '2px', marginRight: '10px' }}></div>
        <h3 style={{ ...tableTitleStyle, margin: 0 }}>Company Load Analytics</h3>
      </div>
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thStyle}>Company Name</th>
            <th style={thStyle}>Total Loads Dispatch</th>
          </tr>
        </thead>
        <tbody>
          {companyLoads.length > 0 ? companyLoads.map((c, i) => (
            <tr key={i}>
              <td style={tdStyle}>{c.name}</td>
              <td style={tdStyle}>
                <span style={{ 
                  background: '#ecfdf5', 
                  color: '#047857', 
                  padding: '4px 12px', 
                  borderRadius: '20px', 
                  fontSize: '12px', 
                  fontWeight: 'bold' 
                }}>
                  {c.count} Loads
                </span>
              </td>
            </tr>
          )) : (
            <tr><td colSpan="2" style={{...tdStyle, textAlign: 'center'}}>No load data found for selected dates</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}