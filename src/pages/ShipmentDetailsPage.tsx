import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Landmark,
  MapPin,
  Package2,
  Truck,
} from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { useShipmentSimulation } from '../context/ShipmentSimulationContext'
import { formatDateTime, formatISODate } from '../lib/date'
import { STATUS_META } from '../lib/status'

function TimelineItem({
  icon,
  title,
  atISO,
  sub,
  tone,
}: {
  icon: React.ReactNode
  title: string
  atISO: string
  sub?: string
  tone: 'brand' | 'transit' | 'success' | 'warning' | 'neutral'
}) {
  const dotClass =
    tone === 'success'
      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
      : tone === 'warning'
        ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
        : tone === 'transit'
          ? 'bg-sky-500/10 text-sky-500 border-sky-500/30'
          : tone === 'brand'
            ? 'bg-[color:var(--accent)]/10 text-[color:var(--accent)] border-[color:var(--accent)]/30'
            : 'bg-black/5 text-[color:var(--muted)] border-[color:var(--border)]'

  return (
    <div className="relative flex gap-4 pb-6">
      <div className="relative z-10 mt-0 flex w-10 items-start justify-center">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${dotClass}`}>
          {icon}
        </div>
      </div>
      <div className="flex-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">{title}</div>
            {sub && <div className="mt-1 text-xs text-[color:var(--muted)]">{sub}</div>}
          </div>
          <div className="shrink-0 text-right text-xs text-[color:var(--muted)]">
            {formatDateTime(atISO)}
          </div>
        </div>
      </div>
    </div>
  )
}

export function ShipmentDetailsPage() {
  const { trackingId } = useParams()
  const { isLoading, getShipmentByTrackingId, carriers } = useShipmentSimulation()

  const shipment = useMemo(() => {
    if (!trackingId) return undefined
    return getShipmentByTrackingId(trackingId)
  }, [trackingId, getShipmentByTrackingId])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-16 animate-pulse rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)]" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-[520px] animate-pulse rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] lg:col-span-2" />
          <div className="h-[520px] animate-pulse rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)]" />
        </div>
      </div>
    )
  }

  if (!shipment) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle>Shipment not found</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-sm text-[color:var(--muted)]">
              No shipment exists for tracking ID{' '}
              <span className="font-semibold">{trackingId}</span>.
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const carrier = carriers.find((c) => c.id === shipment.carrierId)
  const meta = STATUS_META[shipment.currentStatus]
  const checkpoints = shipment.checkpoints

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="text-sm text-[color:var(--muted)]">Tracking ID</div>
          <div className="mt-1 text-2xl font-bold">{shipment.trackingId}</div>
          <div className="mt-2 text-sm text-[color:var(--muted)]">
            {shipment.origin.city} → {shipment.destination.city}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge className={meta.className}>{meta.label}</Badge>
          <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] px-4 py-2 text-sm">
            <div className="text-xs text-[color:var(--muted)]">Estimated</div>
            <div className="font-semibold">{formatISODate(shipment.estimatedDeliveryAtISO)}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Delivery timeline</CardTitle>
            <div className="mt-1 text-sm text-[color:var(--muted)]">
              Order placement, dispatch, checkpoints, and delivery outcome.
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="relative">
              <div className="absolute left-[22px] top-3 bottom-3 w-px bg-[color:var(--border)]" />
              <div className="px-2">
                <TimelineItem
                  tone="brand"
                  icon={<Package2 className="h-4 w-4" />}
                  title="Order placed"
                  atISO={shipment.createdAtISO}
                />

                <TimelineItem
                  tone="transit"
                  icon={<Truck className="h-4 w-4" />}
                  title="Dispatched"
                  atISO={shipment.dispatchedAtISO}
                />

                {checkpoints.map((cp) => (
                  <TimelineItem
                    key={cp.atISO}
                    tone="neutral"
                    icon={<Landmark className="h-4 w-4" />}
                    title={cp.label}
                    atISO={cp.atISO}
                    sub={`${cp.location.lat.toFixed(2)}, ${cp.location.lng.toFixed(2)}`}
                  />
                ))}

                {shipment.currentStatus === 'Delivered' ? (
                  <TimelineItem
                    tone="success"
                    icon={<CheckCircle2 className="h-4 w-4" />}
                    title="Delivered"
                    atISO={shipment.deliveredAtISO}
                    sub={`Delivered to final destination`}
                  />
                ) : (
                  <TimelineItem
                    tone="warning"
                    icon={<AlertTriangle className="h-4 w-4" />}
                    title="Delayed delivery window"
                    atISO={shipment.deliveredAtISO}
                    sub={shipment.delayReason ?? 'No delay reason provided.'}
                  />
                )}

                {/* Visual spacer so the connector line reaches bottom */}
                <div className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Shipment metadata</CardTitle>
            <div className="mt-1 text-sm text-[color:var(--muted)]">Carrier, payload, cost, and routing.</div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-4">
              <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] p-4">
                <div className="text-xs font-medium text-[color:var(--muted)]">Carrier</div>
                <div className="mt-1 text-sm font-semibold">{carrier?.name ?? shipment.carrierId}</div>
                <div className="mt-1 text-xs text-[color:var(--muted)]">
                  {carrier?.type ?? '—'} • {carrier?.status ?? '—'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] p-4">
                  <div className="text-xs font-medium text-[color:var(--muted)]">Weight</div>
                  <div className="mt-1 text-sm font-semibold">{shipment.weightKg} kg</div>
                </div>
                <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] p-4">
                  <div className="text-xs font-medium text-[color:var(--muted)]">Cost</div>
                  <div className="mt-1 text-sm font-semibold">${shipment.costUSD}</div>
                </div>
              </div>

              <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] p-4">
                <div className="text-xs font-medium text-[color:var(--muted)]">Route</div>
                <div className="mt-2 space-y-2 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-semibold">{shipment.origin.city}</div>
                    <div className="text-xs text-[color:var(--muted)]">{shipment.origin.regionId.toUpperCase()}</div>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-semibold">{shipment.destination.city}</div>
                    <div className="text-xs text-[color:var(--muted)]">{shipment.destination.regionId.toUpperCase()}</div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[color:var(--muted)]">
                    <MapPin className="h-3.5 w-3.5" />
                    {shipment.origin.country} → {shipment.destination.country}
                  </div>
                </div>
              </div>

              {shipment.currentStatus === 'Delayed' && (
                <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-rose-500">
                    <Clock3 className="h-4 w-4" />
                    Estimated delivery missed
                  </div>
                  <div className="mt-2 text-xs text-[color:var(--muted)]">
                    Estimated: {formatDateTime(shipment.estimatedDeliveryAtISO)}
                  </div>
                  <div className="mt-2 text-xs text-[color:var(--muted)]">{shipment.delayReason ?? ''}</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

