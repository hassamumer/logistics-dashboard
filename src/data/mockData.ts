import type {
  Carrier,
  CarrierStatus,
  LatLng,
  Location,
  Region,
  Shipment,
} from '../types/logistics'
import { clamp, mulberry32 } from '../lib/random'

type City = Omit<Location, 'coordinates'> & { coordinates: LatLng }

const regions: Region[] = [
  { id: 'na', name: 'North America' },
  { id: 'eu', name: 'Europe' },
  { id: 'ap', name: 'Asia Pacific' },
]

const cities: City[] = [
  { city: 'Newark', country: 'USA', regionId: 'na', coordinates: { lat: 40.7357, lng: -74.1724 } },
  { city: 'Chicago', country: 'USA', regionId: 'na', coordinates: { lat: 41.8781, lng: -87.6298 } },
  { city: 'Dallas', country: 'USA', regionId: 'na', coordinates: { lat: 32.7767, lng: -96.7970 } },
  { city: 'Seattle', country: 'USA', regionId: 'na', coordinates: { lat: 47.6062, lng: -122.3321 } },
  { city: 'Atlanta', country: 'USA', regionId: 'na', coordinates: { lat: 33.7490, lng: -84.3880 } },

  { city: 'Rotterdam', country: 'Netherlands', regionId: 'eu', coordinates: { lat: 51.9225, lng: 4.4792 } },
  { city: 'Hamburg', country: 'Germany', regionId: 'eu', coordinates: { lat: 53.5511, lng: 9.9937 } },
  { city: 'Frankfurt', country: 'Germany', regionId: 'eu', coordinates: { lat: 50.1109, lng: 8.6821 } },
  { city: 'Barcelona', country: 'Spain', regionId: 'eu', coordinates: { lat: 41.3851, lng: 2.1734 } },
  { city: 'Paris', country: 'France', regionId: 'eu', coordinates: { lat: 48.8566, lng: 2.3522 } },

  { city: 'Singapore', country: 'Singapore', regionId: 'ap', coordinates: { lat: 1.3521, lng: 103.8198 } },
  { city: 'Tokyo', country: 'Japan', regionId: 'ap', coordinates: { lat: 35.6762, lng: 139.6503 } },
  { city: 'Seoul', country: 'South Korea', regionId: 'ap', coordinates: { lat: 37.5665, lng: 126.9780 } },
  { city: 'Sydney', country: 'Australia', regionId: 'ap', coordinates: { lat: -33.8688, lng: 151.2093 } },
]

const carrierSeeds: Array<{ id: string; name: string; type: Carrier['type']; status: CarrierStatus }> = [
  { id: 'car-apex', name: 'Apex Freight', type: 'Truck', status: 'active' },
  { id: 'car-blueline', name: 'BlueLine Logistics', type: 'Ocean', status: 'active' },
  { id: 'car-skybridge', name: 'SkyBridge Air Cargo', type: 'Air', status: 'active' },
  { id: 'car-railwave', name: 'RailWave Transport', type: 'Rail', status: 'idle' },
  { id: 'car-delta', name: 'Delta Express', type: 'Truck', status: 'active' },
  { id: 'car-harbor', name: 'Harborline Shipping', type: 'Ocean', status: 'idle' },
  { id: 'car-northstar', name: 'NorthStar Rail', type: 'Rail', status: 'active' },
  { id: 'car-polar', name: 'Polar Air Logistics', type: 'Air', status: 'idle' },
]

function addHours(date: Date, hours: number) {
  const d = new Date(date)
  d.setHours(d.getHours() + hours)
  return d
}

function trackingPrefix(type: Carrier['type']) {
  switch (type) {
    case 'Air':
      return 'AIRC'
    case 'Ocean':
      return 'OCEAN'
    case 'Rail':
      return 'RAIL'
    default:
      return 'TRUK'
  }
}

function pick<T>(rng: () => number, arr: T[]) {
  return arr[Math.floor(rng() * arr.length)]!
}

function makeRoute(
  rng: () => number,
  origin: LatLng,
  destination: LatLng,
  checkpointsCount: number,
): LatLng[] {
  // Simple straight-line path with jittered checkpoints for “route-like” realism.
  // This is not geodesic navigation, but looks good on a web map.
  const points: LatLng[] = [{ ...origin }]

  for (let i = 1; i <= checkpointsCount; i++) {
    const t = i / (checkpointsCount + 1)
    const baseLat = origin.lat + (destination.lat - origin.lat) * t
    const baseLng = origin.lng + (destination.lng - origin.lng) * t

    // Jitter scale relative to the distance between points.
    const latJitter = (destination.lat - origin.lat) * 0.06
    const lngJitter = (destination.lng - origin.lng) * 0.06

    points.push({
      lat: baseLat + (rng() - 0.5) * latJitter,
      lng: baseLng + (rng() - 0.5) * lngJitter,
    })
  }

  points.push({ ...destination })
  return points
}

const checkpointLabelPool = [
  'Warehouse Gate Scan',
  'Dispatched Linehaul',
  'Regional Sort Center',
  'Customs Processing',
  'Carrier Handoff',
  'Transfer Hub',
]

export const mockRegions = regions
export const mockCarriers: Carrier[] = carrierSeeds.map((c) => ({
  id: c.id,
  name: c.name,
  status: c.status,
  type: c.type,
}))

export function generateMockShipments(seed = 1337, count = 44): Shipment[] {
  const rng = mulberry32(seed)
  const now = new Date()

  const shipments: Shipment[] = []

  for (let i = 0; i < count; i++) {
    const carrier = pick(rng, mockCarriers)
    const origin = pick(rng, cities)
    let destination = pick(rng, cities)
    let guard = 0
    while (destination.city === origin.city && guard++ < 10) {
      destination = pick(rng, cities)
    }

    const createdHoursAgo = clamp(rng() * 24 * 14, 0.5, 24 * 14)
    const createdAt = addHours(now, -createdHoursAgo)

    const dispatchedAfterHours = 4 + rng() * 28
    const dispatchedAt = addHours(createdAt, dispatchedAfterHours)

    const transitDays = 1.2 + rng() * 5.2
    const deliveredAt = new Date(dispatchedAt.getTime() + transitDays * 24 * 60 * 60 * 1000)

    // Delay logic:
    // - If delayed, estimate is earlier than delivery by 0.25..1.2 days.
    // - If on-time, estimate is later than delivery by 0.05..0.55 days.
    const willDelay = rng() < 0.28
    const delayReason =
      willDelay
        ? pick(rng, [
            'Weather disruption',
            'Port congestion',
            'Customs clearance delay',
            'Linehaul capacity constraint',
          ])
        : undefined

    const estimateOffsetDays = willDelay
      ? -(0.25 + rng() * 0.95)
      : 0.05 + rng() * 0.5

    const estimatedDeliveryAt = new Date(deliveredAt.getTime() - estimateOffsetDays * 24 * 60 * 60 * 1000)

    const weightKg = Math.round(120 + rng() * 1880)
    const costBase = 0.42 * weightKg
    const costUSD = Math.round(costBase * (0.6 + rng() * 1.25))

    const checkpointsCount = 2 + Math.floor(rng() * 3) // 2..4
    const route = makeRoute(rng, origin.coordinates, destination.coordinates, checkpointsCount)

    // Checkpoint timestamps distributed between dispatch and delivery.
    const checkpointLabels = Array.from({ length: checkpointsCount }, () =>
      pick(rng, checkpointLabelPool),
    )

    const checkpoints = route
      .slice(1, -1)
      .map((location, idx) => {
        const t = (idx + 1) / (checkpointsCount + 1)
        const atISO = new Date(
          dispatchedAt.getTime() + (deliveredAt.getTime() - dispatchedAt.getTime()) * t,
        ).toISOString()
        return {
          atISO,
          location,
          label: checkpointLabels[idx] ?? checkpointLabels[0]!,
        }
      })

    const prefix = trackingPrefix(carrier.type)
    const trackingId = `${prefix}-${String(100000 + i * 7).padStart(6, '0')}`

    shipments.push({
      trackingId,
      carrierId: carrier.id,
      origin: {
        city: origin.city,
        country: origin.country,
        regionId: origin.regionId,
        coordinates: origin.coordinates,
      },
      destination: {
        city: destination.city,
        country: destination.country,
        regionId: destination.regionId,
        coordinates: destination.coordinates,
      },
      createdAtISO: createdAt.toISOString(),
      dispatchedAtISO: dispatchedAt.toISOString(),
      estimatedDeliveryAtISO: estimatedDeliveryAt.toISOString(),
      deliveredAtISO: deliveredAt.toISOString(),
      weightKg,
      costUSD,
      route,
      checkpoints,
      delayReason,
    })
  }

  return shipments
}

