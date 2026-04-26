import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

/**
 * Generates the Full Driver Report PDF (Includes Summary & History)
 */
export const downloadDriverFullPDF = (fromDate, toDate, driverData, driverHistory, nameMaps) => {
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text("Driver Full Report", 14, 20)

  doc.setFontSize(10)
  doc.text(`Period: ${fromDate || 'N/A'} to ${toDate || 'N/A'}`, 14, 28)

  doc.setFontSize(12)
  doc.text("Driver Payment Summary", 14, 38)

  autoTable(doc, {
    startY: 42,
    head: [['Driver Name', 'Total (Rs)']],
    body: driverData.map(d => [d.name, d.amount])
  })

  let currentY = doc.lastAutoTable.finalY + 10
  doc.setFontSize(12)
  doc.text("Driver Transaction History", 14, currentY)

  autoTable(doc, {
    startY: currentY + 5,
    head: [['Driver', 'Type', 'Date', 'Company', 'Vehicle', 'Tons', 'Amount']], 
    body: driverHistory.map(h => [
      nameMaps.drivers[h.driver_id] || 'Unknown',
      h.type,
      new Date(h.date).toLocaleDateString(),
      nameMaps.companies[h.company_id] || 'Unknown',
      nameMaps.vehicles[h.vehicle_id] || 'Unknown',
      h.tons || 0,
      `Rs. ${h.amount}`
    ])
  })

  doc.save("Driver_Full_Report.pdf")
}

/**
 * Generates PDF for a specific selected driver
 */
export const downloadSelectedDriverPDF = (driverId, fromDate, toDate, driverHistory, nameMaps) => {
  const doc = new jsPDF()
  const driverName = nameMaps.drivers[driverId] || 'Unknown'
  const history = driverHistory.filter(h => h.driver_id === driverId)

  doc.setFontSize(18)
  doc.text(`Driver Report - ${driverName}`, 14, 20)

  doc.setFontSize(10)
  doc.text(`Period: ${fromDate} to ${toDate}`, 14, 28)

  autoTable(doc, {
    startY: 35,
    head: [['Type', 'Date', 'Company', 'Vehicle', 'Tons', 'Amount']],
    body: history.map(h => [
      h.type,
      new Date(h.date).toLocaleDateString(),
      nameMaps.companies[h.company_id] || 'Unknown',
      nameMaps.vehicles[h.vehicle_id] || 'Unknown',
      h.tons || 0,
      `Rs. ${h.amount}`
    ])
  })

  doc.save(`Driver_Report_${driverName}.pdf`)
}

/**
 * Helper Reports
 */
export const downloadHelperFullPDF = (fromDate, toDate, helperData, helperHistory, nameMaps) => {
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text("Helper Full Report", 14, 20)

  doc.setFontSize(10)
  doc.text(`Period: ${fromDate} to ${toDate}`, 14, 28)

  autoTable(doc, {
    startY: 35,
    head: [['Helper Name', 'Total (Rs)']],
    body: helperData.map(h => [h.name, h.amount])
  })

  doc.save("Helper_Full_Report.pdf")
}

export const downloadSelectedHelperPDF = (helperId, fromDate, toDate, helperHistory, nameMaps) => {
  const doc = new jsPDF()
  const helperName = nameMaps.helpers[helperId] || 'Unknown'
  const history = helperHistory.filter(h => h.helper_id === helperId)

  doc.setFontSize(18)
  doc.text(`Helper Report - ${helperName}`, 14, 20)

  doc.setFontSize(10)
  doc.text(`Period: ${fromDate} to ${toDate}`, 14, 28)

  autoTable(doc, {
    startY: 35,
    head: [['Date', 'Company', 'Vehicle', 'Tons', 'Amount']],
    body: history.map(h => [
      new Date(h.date).toLocaleDateString(),
      nameMaps.companies[h.company_id] || 'Unknown',
      nameMaps.vehicles[h.vehicle_id] || 'Unknown',
      h.tons || 0,
      `Rs. ${h.amount}`
    ])
  })

  doc.save(`Helper_Report_${helperName}.pdf`)
}

/**
 * Company Reports
 */
export const downloadCompanyFullPDF = (fromDate, toDate, companyLoads) => {
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text("Company Load Summary Report", 14, 20)
  doc.setFontSize(10)
  doc.text(`Period: ${fromDate || 'N/A'} to ${toDate || 'N/A'}`, 14, 28)

  autoTable(doc, {
    startY: 35,
    head: [['Company Name', 'Vehicle', 'Date', 'Tons']],
    body: companyLoads.map(c => [
      c.company_name,
      c.vehicle_name,
      new Date(c.date).toLocaleDateString(),
      c.tons
    ])
  })

  doc.save(`Company_Full_Report.pdf`)
}

export const downloadSelectedCompanyPDF = (company, fromDate, toDate, companyLoads) => {
  const doc = new jsPDF()
  const tableData = companyLoads
    .filter(c => c.company_name === company)
    .map(c => [
      c.company_name,
      c.vehicle_name,
      new Date(c.date).toLocaleDateString(),
      c.tons
    ])

  doc.setFontSize(18)
  doc.text(`Company Report - ${company}`, 14, 20)
  doc.setFontSize(10)
  doc.text(`Period: ${fromDate} to ${toDate}`, 14, 28)

  autoTable(doc, {
    startY: 35,
    head: [['Company', 'Vehicle', 'Date', 'Tons']],
    body: tableData
  })

  doc.save(`${company}_Report.pdf`)
}

/**
 * Full Vehicle PDF
 */
export const downloadVehicleFullPDF = (fromDate, toDate, vehicleTrips) => {
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text("Vehicle Full Detailed Report", 14, 20)
  doc.setFontSize(10)
  doc.text(`Period: ${fromDate || 'N/A'} to ${toDate || 'N/A'}`, 14, 28)

  autoTable(doc, {
    startY: 35,
    head: [['Vehicle', 'Company', 'Date', 'Tons']],
    body: vehicleTrips.map(v => [
      v.vehicle, 
      v.company, 
      new Date(v.date).toLocaleDateString(),
      v.tons
    ])
  })

  doc.save("Vehicle_Full_Report.pdf")
}

/**
 * Selected Vehicle PDF
 */
export const downloadSelectedVehiclePDF = (selectedVehicle, fromDate, toDate, vehicleTrips) => {
  const doc = new jsPDF()
  const filtered = vehicleTrips.filter(v => v.vehicle === selectedVehicle)
  
  if (filtered.length === 0) return

  doc.setFontSize(18)
  doc.text(`Vehicle Report - ${selectedVehicle}`, 14, 20)
  doc.setFontSize(10)
  doc.text(`Period: ${fromDate} to ${toDate}`, 14, 28)

  autoTable(doc, {
    startY: 35,
    head: [['Vehicle', 'Company', 'Date', 'Tons']],
    body: filtered.map(v => [
      v.vehicle,
      v.company,
      new Date(v.date).toLocaleDateString(),
      v.tons
    ])
  })

  doc.save(`Vehicle_Report_${selectedVehicle}.pdf`)
}

/**
 * Diesel Reports
 */
export const downloadDieselFullPDF = (fromDate, toDate, dieselData) => {
  const doc = new jsPDF()

  // Calculate Grand Totals
  const totalLiters = dieselData.reduce((acc, curr) => acc + (Number(curr.total_liters) || 0), 0)
  const totalAmount = dieselData.reduce((acc, curr) => acc + (Number(curr.total_amount) || 0), 0)
  const totalDef = dieselData.reduce((acc, curr) => acc + (Number(curr.total_def) || 0), 0)

  doc.setFontSize(18)
  doc.text("Diesel Summary Report", 14, 20)

  doc.setFontSize(10)
  doc.text(`Period: ${fromDate} to ${toDate}`, 14, 28)

  // Added Summary Section
  doc.setFontSize(11)
  doc.text(`Total Liters: ${totalLiters.toFixed(2)}`, 14, 38)
  doc.text(`Total Amount: Rs. ${totalAmount.toFixed(2)}`, 14, 45)
  doc.text(`DEF Used: ${totalDef} Times`, 14, 52)

  autoTable(doc, {
    startY: 60, // Adjusted startY to make room for the summary text
    head: [['Vehicle', 'Liters', 'Amount', 'DEF Used']],
    body: dieselData.map(d => [
      d.vehicle_name,
      d.total_liters,
      `Rs. ${d.total_amount}`,
      d.total_def
    ])
  })

  doc.save("Diesel_Full_Report.pdf")
}

export const downloadSelectedDieselPDF = (vehicle, fromDate, toDate, dieselData) => {
  const doc = new jsPDF()

  const filtered = dieselData.filter(d => d.vehicle_name === vehicle)
  if (filtered.length === 0) return

  const d = filtered[0]

  doc.setFontSize(18)
  doc.text(`Diesel Report - ${vehicle}`, 14, 20)

  doc.setFontSize(10)
  doc.text(`Period: ${fromDate} to ${toDate}`, 14, 28)

  doc.setFontSize(12)
  doc.text(`Total Liters: ${d.total_liters}`, 14, 38)
  doc.text(`Total Amount: Rs. ${d.total_amount}`, 14, 45)
  doc.text(`DEF Used: ${d.total_def} Times`, 14, 52)

  doc.save(`Diesel_${vehicle}.pdf`)
}