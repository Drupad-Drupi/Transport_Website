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
            <th style={thStyle}>Company</th>
            <th style={thStyle}>Vehicle</th>
            <th style={thStyle}>Date</th>
            <th style={thStyle}>Tons</th>
          </tr>
        </thead>

        <tbody>
          {companyLoads.length > 0 ? (
            companyLoads.map((c, i) => (
              <tr key={i}>
                {/* ✅ COMPANY */}
                <td style={tdStyle}>{c.company_name}</td>

                {/* ✅ VEHICLE */}
                <td style={tdStyle}>{c.vehicle_name || 'N/A'}</td>

                {/* ✅ DATE */}
                <td style={tdStyle}>
                  {new Date(c.date).toLocaleDateString()}
                </td>

                {/* ✅ TONS */}
                <td style={tdStyle}>
                  <span style={{
                    background: '#ecfdf5',
                    color: '#047857',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    {c.tons} Tons
                  </span>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" style={{ ...tdStyle, textAlign: 'center' }}>
                No data found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}