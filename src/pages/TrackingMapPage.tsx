import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Polyline, Marker, MapContainer, TileLayer, useMap } from 'react-leaflet'
import { LatLngBounds } from 'leaflet'
import L from 'leaflet'
import { MapPin } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Button } from '../components/ui/button'
import { useShipmentSimulation } from '../context/ShipmentSimulationContext'
import type { LatLng } from '../types/logistics'
import { shipmentMarkerIcon } from '../maps/leafletIcons'

function toLatLng(pt: LatLng): L.LatLngExpression {
  return [pt.lat, pt.lng]
}

export function TrackingMapPage() {
  const navigate = useNavigate()
  const { isLoading, shipments } = useShipmentSimulation()

  const [selectedTrackingId, setSelectedTrackingId] = useState<string>('')
  const selectedId = selectedTrackingId || shipments[0]?.trackingId || ''
  const selected = useMemo(() => {
    if (!shipments.length) return undefined
    return shipments.find((s) => s.trackingId === selectedId) ?? shipments[0]
  }, [selectedId, shipments])

  const [displayPoint, setDisplayPoint] = useState<LatLng | null>(null)
  const displayPointRef = useRef<LatLng | null>(null)

  useEffect(() => {
    if (!selected) return

    const next = selected.currentLocation
    const from = displayPointRef.current ?? next
    const start = performance.now()
    const duration = 900

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const cur = {
        lat: from.lat + (next.lat - from.lat) * eased,
        lng: from.lng + (next.lng - from.lng) * eased,
      }
      displayPointRef.current = cur
      setDisplayPoint(cur)
      if (t < 1) requestAnimationFrame(tick)
    }

    requestAnimationFrame(tick)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.trackingId, selected?.currentLocation.lat, selected?.currentLocation.lng])

  const liveMarkers = useMemo(() => {
    // Keep it performant: only show a subset of live markers.
    return shipments
      .filter((s) => s.currentStatus === 'In Transit' || s.currentStatus === 'Delayed')
      .slice(0, 14)
  }, [shipments])

  const bounds = useMemo(() => {
    if (!selected) return null
    const pts = selected.route.map(toLatLng)
    const b = L.latLngBounds(pts as L.LatLngExpression[])
    return b
  }, [selected])

  if (isLoading || !selected) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Tracking Map</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[520px] animate-pulse rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)]" />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Real-time tracking map</CardTitle>
            <div className="mt-1 text-sm text-[color:var(--muted)]">
              Mock live markers and animated route tracking.
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="w-full sm:w-64">
              <Select value={selectedId} onValueChange={(v) => setSelectedTrackingId(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select shipment" />
                </SelectTrigger>
                <SelectContent>
                  {shipments.slice(0, 18).map((s) => (
                    <SelectItem key={s.trackingId} value={s.trackingId}>
                      {s.trackingId}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="secondary"
              onClick={() => navigate(`/shipments/${selected.trackingId}`)}
            >
              View details
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
            <div className="h-[520px] overflow-hidden rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)]">
              <MapContainer
                center={[selected.origin.coordinates.lat, selected.origin.coordinates.lng]}
                zoom={3}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; OpenStreetMap contributors'
                />

                {bounds && (
                  <FitBounds bounds={bounds} />
                )}

                {/* Selected route */}
                <Polyline
                  pathOptions={{
                    color: 'rgba(37,99,235,0.9)',
                    weight: 4,
                    opacity: 0.9,
                  }}
                  positions={selected.route.map(toLatLng)}
                />

                {/* Live markers */}
                {liveMarkers.map((s) => {
                  const pos = s.currentLocation
                  return (
                    <Marker
                      key={s.trackingId}
                      position={toLatLng(pos)}
                      icon={shipmentMarkerIcon(s.currentStatus)}
                      eventHandlers={{
                        click: () => {
                          setSelectedTrackingId(s.trackingId)
                        },
                      }}
                    />
                  )
                })}

                {/* Animated focus marker */}
                {displayPoint && (
                  <Marker
                    position={toLatLng(displayPoint)}
                    icon={shipmentMarkerIcon(selected.currentStatus)}
                  />
                )}
              </MapContainer>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] p-4">
                <div className="text-xs font-medium text-[color:var(--muted)]">Selected</div>
                <div className="mt-2 text-sm font-semibold">{selected.trackingId}</div>
                <div className="mt-1 text-xs text-[color:var(--muted)]">
                  {selected.origin.city} → {selected.destination.city}
                </div>
                <div className="mt-3 text-sm">
                  <div className="font-semibold">{selected.currentStatus}</div>
                  <div className="text-xs text-[color:var(--muted)]">
                    Progress: {Math.round(selected.progress * 100)}%
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] p-4">
                <div className="text-xs font-medium text-[color:var(--muted)]">Route visualization</div>
                <div className="mt-3 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs text-[color:var(--muted)]">
                      <MapPin className="h-4 w-4" /> Origin
                    </span>
                    <span className="font-semibold">{selected.origin.city}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs text-[color:var(--muted)]">
                      <MapPin className="h-4 w-4" /> Destination
                    </span>
                    <span className="font-semibold">{selected.destination.city}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] p-4">
                <div className="text-xs font-medium text-[color:var(--muted)]">Live activity</div>
                <div className="mt-2 space-y-2 text-sm">
                  {liveMarkers.slice(0, 6).map((m) => (
                    <button
                      key={m.trackingId}
                      onClick={() => setSelectedTrackingId(m.trackingId)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-[color:var(--border)] bg-black/0 px-3 py-2 hover:bg-black/5 dark:hover:bg-white/5"
                    >
                      <span className="font-semibold">{m.trackingId}</span>
                      <span className="text-xs text-[color:var(--muted)]">{m.currentStatus}</span>
                    </button>
                  ))}
                  {liveMarkers.length === 0 && (
                    <div className="text-xs text-[color:var(--muted)]">No live shipments right now.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function FitBounds({ bounds }: { bounds: LatLngBounds }) {
  const map = useMap()
  useEffect(() => {
    map.fitBounds(bounds, { padding: [30, 30] })
  }, [bounds, map])
  return null
}

