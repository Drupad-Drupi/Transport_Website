export default function DieselReport({ dieselData, styles }) {
  const { cardStyle, tableTitleStyle, tableStyle, thStyle, tdStyle } = styles;
  return (
    <div style={cardStyle}>
      <h3 style={tableTitleStyle}>Diesel Consumption</h3>
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thStyle}>Vehicle</th>
            <th style={thStyle}>Liters</th>
            <th style={thStyle}>Amount</th>
            <th style={thStyle}>KM</th>
            <th style={thStyle}>AdBlue</th>
          </tr>
        </thead>
        <tbody>
          {dieselData.map((d, i) => (
            <tr key={i}>
              <td style={tdStyle}>{d.vehicle_name}</td>
              <td style={tdStyle}>{d.liters} L</td>
              <td style={tdStyle}>₹{d.amount}</td>
              <td style={tdStyle}>{d.kilometer}</td>
              <td style={tdStyle}>{d.adblue_def === 1 ? '✅ Yes' : '❌ No'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}