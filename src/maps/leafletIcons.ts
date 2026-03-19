import L from 'leaflet'
import type { ShipmentStatus } from '../types/logistics'

function toneColor(status: ShipmentStatus) {
  switch (status) {
    case 'Pending':
      return { bg: '#f59e0b', fg: '#78350f' }
    case 'In Transit':
      return { bg: '#38bdf8', fg: '#075985' }
    case 'Delivered':
      return { bg: '#34d399', fg: '#065f46' }
    case 'Delayed':
      return { bg: '#f43f5e', fg: '#9f1239' }
  }
}

export function shipmentMarkerIcon(status: ShipmentStatus) {
  const c = toneColor(status)
  return L.divIcon({
    className: 'leaflet-shipment-marker',
    html: `
      <div style="
        width: 16px; height: 16px; border-radius: 999px;
        background: ${c.bg}; border: 2px solid rgba(255,255,255,0.9);
        box-shadow: 0 6px 16px rgba(0,0,0,0.25);
      "></div>
    `,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  })
}

