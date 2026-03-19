import type { LiveShipment } from '../types/logistics'

import jsPDF from 'jspdf'
import 'jspdf-autotable'

function csvEscape(value: unknown) {
  const s = String(value ?? '')
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

export function exportShipmentsToCSV(shipments: LiveShipment[], fileName = 'shipments.csv') {
  const header = [
    'Tracking ID',
    'Origin',
    'Destination',
    'Current Status',
    'Estimated Delivery',
    'Carrier',
    'Weight (kg)',
    'Cost (USD)',
  ]

  const rows = shipments.map((s) => [
    s.trackingId,
    `${s.origin.city}, ${s.origin.country}`,
    `${s.destination.city}, ${s.destination.country}`,
    s.currentStatus,
    s.estimatedDeliveryAtISO,
    s.carrierId,
    s.weightKg,
    s.costUSD,
  ])

  const csv = [header, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function exportShipmentsToPDF(shipments: LiveShipment[], fileName = 'shipments.pdf') {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })

  doc.setFontSize(14)
  doc.text('LogistiQ - Shipment Report', 40, 40)
  doc.setFontSize(9)
  doc.text(`Rows: ${shipments.length}`, 40, 56)

  const head = [
    [
      'Tracking ID',
      'Origin',
      'Destination',
      'Status',
      'Estimated Delivery',
      'Carrier',
      'Weight (kg)',
      'Cost (USD)',
    ],
  ]

  const body = shipments.map((s) => [
    s.trackingId,
    `${s.origin.city}, ${s.origin.country}`,
    `${s.destination.city}, ${s.destination.country}`,
    s.currentStatus,
    s.estimatedDeliveryAtISO,
    s.carrierId,
    String(s.weightKg),
    String(s.costUSD),
  ])

  ;(doc as unknown as { autoTable: (options: unknown) => void }).autoTable({
    head,
    body,
    startY: 70,
    styles: { fontSize: 8, cellPadding: 4 },
    headStyles: { fillColor: [37, 99, 235] },
    theme: 'grid',
  })

  doc.save(fileName)
}

