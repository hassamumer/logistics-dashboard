import type { LatLng } from '../types/logistics'

function haversineKm(a: LatLng, b: LatLng) {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const lat1 = (a.lat * Math.PI) / 180
  const lat2 = (b.lat * Math.PI) / 180
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export function getPointAlongRoute(route: LatLng[], progress: number) {
  if (route.length === 0) return { lat: 0, lng: 0 }
  if (route.length === 1) return route[0]

  const p = Math.max(0, Math.min(1, progress))
  const segLengths = route.slice(0, -1).map((pt, i) => {
    return haversineKm(pt, route[i + 1]!)
  })
  const total = segLengths.reduce((a, b) => a + b, 0)
  if (total <= 0.000001) return route[0]!

  const target = p * total
  let acc = 0

  for (let i = 0; i < segLengths.length; i++) {
    const seg = segLengths[i]!
    const nextAcc = acc + seg
    if (target >= acc && target <= nextAcc) {
      const t = seg === 0 ? 0 : (target - acc) / seg
      const a = route[i]!
      const b = route[i + 1]!
      return { lat: lerp(a.lat, b.lat, t), lng: lerp(a.lng, b.lng, t) }
    }
    acc = nextAcc
  }

  return route[route.length - 1]!
}

