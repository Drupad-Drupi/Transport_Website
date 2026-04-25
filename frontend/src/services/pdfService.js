import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

/**
 * Generates the Full Driver Report PDF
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
    head: [['Driver', 'Type', 'Date', 'Company', 'Vehicle', 'Amount']],
    body: driverHistory.map(h => [
      nameMaps.drivers[h.driver_id] || 'Unknown',
      h.type,
      new Date(h.date).toLocaleDateString(),
      nameMaps.companies[h.company_id] || 'Unknown',
      nameMaps.vehicles[h.vehicle_id] || 'Unknown',
      `Rs. ${h.amount}`
    ])
  })

  doc.save("Driver_Full_Report.pdf")
}

/**
 * Generates a specific Selected Driver Report PDF
 */
export const downloadSelectedDriverPDF = (selectedDriver, fromDate, toDate, driverHistory, nameMaps) => {
  const doc = new jsPDF()
  const driverName = nameMaps.drivers[selectedDriver] || 'Unknown'
  
  const filtered = driverHistory.filter(h => String(h.driver_id) === String(selectedDriver))
  const total = filtered.reduce((sum, h) => sum + Number(h.amount || 0), 0)

  doc.setFontSize(18)
  doc.text(`Driver Report: ${driverName}`, 14, 20)

  doc.setFontSize(10)
  doc.text(`Period: ${fromDate || 'N/A'} to ${toDate || 'N/A'}`, 14, 28)

  doc.setFontSize(12)
  doc.text(`Total Earnings: Rs. ${total}`, 14, 38)

  autoTable(doc, {
    startY: 45,
    head: [['Type', 'Date', 'Company', 'Vehicle', 'Amount']],
    body: filtered.map(h => [
      h.type,
      new Date(h.date).toLocaleDateString(),
      nameMaps.companies[h.company_id] || 'Unknown',
      nameMaps.vehicles[h.vehicle_id] || 'Unknown',
      `Rs. ${h.amount}`
    ])
  })

  doc.save(`Driver_Report_${driverName}.pdf`)
}

/**
 * ✅ STEP 1: Generates the Full Helper Report PDF (Updated with Driver and Tons)
 */
export const downloadHelperFullPDF = (fromDate, toDate, helperData, helperHistory, nameMaps) => {
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text("Helper Full Report", 14, 20)

  doc.setFontSize(10)
  doc.text(`Period: ${fromDate || 'N/A'} to ${toDate || 'N/A'}`, 14, 28)

  doc.setFontSize(12)
  doc.text("Helper Payment Summary", 14, 38)

  autoTable(doc, {
    startY: 42,
    head: [['Helper Name', 'Total (Rs)']],
    body: helperData.map(h => [h.name, h.amount])
  })

  let currentY = doc.lastAutoTable.finalY + 10
  doc.setFontSize(12)
  doc.text("Helper Transaction History", 14, currentY)

  autoTable(doc, {
    startY: currentY + 5,
    head: [['Helper', 'Driver', 'Date', 'Company', 'Vehicle', 'Tons', 'Amount']], // ✅ Updated Head
    body: helperHistory.map(h => [
      nameMaps.helpers[h.helper_id] || 'Unknown',
      nameMaps.drivers[h.driver_id] || 'Unknown',   // ✅ Added Driver
      new Date(h.date).toLocaleDateString(),
      nameMaps.companies[h.company_id] || 'Unknown',
      nameMaps.vehicles[h.vehicle_id] || 'Unknown',
      h.tons || 0,                                  // ✅ Added Tons
      `Rs. ${h.amount}`
    ])
  })

  doc.save("Helper_Full_Report.pdf")
}

/**
 * ✅ STEP 2: Generates Selected Helper Report PDF (Updated with Driver and Tons)
 */
export const downloadSelectedHelperPDF = (selectedHelper, fromDate, toDate, helperHistory, nameMaps) => {
  const doc = new jsPDF()
  const helperName = nameMaps.helpers[selectedHelper] || 'Unknown'
  
  const filtered = helperHistory.filter(h => String(h.helper_id) === String(selectedHelper))
  const total = filtered.reduce((sum, h) => sum + Number(h.amount || 0), 0)

  doc.setFontSize(18)
  doc.text(`Helper Report: ${helperName}`, 14, 20)

  doc.setFontSize(10)
  doc.text(`Period: ${fromDate || 'N/A'} to ${toDate || 'N/A'}`, 14, 28)

  doc.setFontSize(12)
  doc.text(`Total Earnings: Rs. ${total}`, 14, 38)

  autoTable(doc, {
    startY: 45,
    head: [['Driver', 'Date', 'Company', 'Vehicle', 'Tons', 'Amount']], // ✅ Updated Head
    body: filtered.map(h => [
      nameMaps.drivers[h.driver_id] || 'Unknown',   // ✅ Added Driver
      new Date(h.date).toLocaleDateString(),
      nameMaps.companies[h.company_id] || 'Unknown',
      nameMaps.vehicles[h.vehicle_id] || 'Unknown',
      h.tons || 0,                                  // ✅ Added Tons
      `Rs. ${h.amount}`
    ])
  })

  doc.save(`Helper_Report_${helperName}.pdf`)
}

// ✅ UPDATED: FULL VEHICLE PDF (Added Company)
export const downloadVehicleFullPDF = (fromDate, toDate, vehicleTrips) => {
  const doc = new jsPDF()

  doc.setFontSize(18)
  doc.text("Vehicle Full Summary Report", 14, 20)

  doc.setFontSize(10)
  doc.text(`Period: ${fromDate || 'N/A'} to ${toDate || 'N/A'}`, 14, 28)

  autoTable(doc, {
    startY: 35,
    head: [['Vehicle', 'Company', 'Trips', 'Tons']],
    body: vehicleTrips.map(v => [
      v.name, 
      v.company, 
      v.trips, 
      v.tons
    ])
  })

  doc.save("Vehicle_Full_Report.pdf")
}

// ✅ UPDATED: SELECTED VEHICLE PDF (Added Company)
export const downloadSelectedVehiclePDF = (selectedVehicle, fromDate, toDate, vehicleTrips) => {
  const doc = new jsPDF()
  
  const filtered = vehicleTrips.filter(v => v.name === selectedVehicle)
  
  if (filtered.length === 0) return

  doc.setFontSize(18)
  doc.text(`Vehicle Report - ${selectedVehicle}`, 14, 20)

  doc.setFontSize(10)
  doc.text(`Period: ${fromDate || 'N/A'} to ${toDate || 'N/A'}`, 14, 28)

  autoTable(doc, {
    startY: 40,
    head: [['Vehicle', 'Company', 'Trips', 'Tons']],
    body: filtered.map(v => [
      v.name, 
      v.company, 
      v.trips, 
      v.tons
    ])
  })

  doc.save(`Vehicle_${selectedVehicle}.pdf`)
}