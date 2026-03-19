export type ShipmentStatus = 'Pending' | 'In Transit' | 'Delivered' | 'Delayed'

export type LatLng = { lat: number; lng: number }

export type Region = {
  id: string
  name: string
}

export type Location = {
  city: string
  country: string
  regionId: string
  coordinates: LatLng
}

export type StatusEvent = {
  atISO: string
  label: string
  location?: LatLng
}

export type ShipmentCheckpoint = {
  atISO: string
  location: LatLng
  label: string
}

export type Shipment = {
  trackingId: string
  carrierId: string
  origin: Location
  destination: Location

  // Core timing
  createdAtISO: string
  dispatchedAtISO: string
  estimatedDeliveryAtISO: string
  deliveredAtISO: string

  // Payload
  weightKg: number
  costUSD: number

  // Route + events
  route: LatLng[]
  checkpoints: ShipmentCheckpoint[]

  // If delivered after estimate, it will become `Delayed` during simulation.
  delayReason?: string
}

export type LiveShipment = Shipment & {
  currentStatus: ShipmentStatus
  progress: number
  currentLocation: LatLng
}

export type CarrierStatus = 'active' | 'idle'

export type Carrier = {
  id: string
  name: string
  status: CarrierStatus
  type: 'Truck' | 'Air' | 'Rail' | 'Ocean'
}

