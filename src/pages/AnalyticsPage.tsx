import { useMemo, useState } from 'react'
import { Bar, BarChart, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Download } from 'lucide-react'
import { toast } from 'sonner'

import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { useShipmentSimulation } from '../context/ShipmentSimulationContext'
import { formatISODate } from '../lib/date'
import { exportShipmentsToCSV } from '../lib/export'
import { Button } from '../components/ui/button'

const regions = ['na', 'eu', 'ap'] as const

function bucketForDays(days: number) {
  if (days <= 2) return '0-2d'
  if (days <= 4) return '2-4d'
  if (days <= 6) return '4-6d'
  return '6d+'
}

export function AnalyticsPage() {
  const { isLoading, shipments } = useShipmentSimulation()
  const [region, setRegion] = useState<string>('All')

  const filtered = useMemo(() => {
    if (region === 'All') return shipments
    return shipments.filter((s) => s.origin.regionId === region)
  }, [shipments, region])

  const delayTrend = useMemo(() => {
    // Delay minutes computed from deliveredAt - estimatedDeliveryAt
    const byDay = new Map<string, number>()
    for (const s of filtered) {
      const delivered = Date.parse(s.deliveredAtISO)
      const estimated = Date.parse(s.estimatedDeliveryAtISO)
      const diffMin = Math.max(0, delivered - estimated) / (1000 * 60)
      if (diffMin <= 0) continue
      const key = formatISODate(s.deliveredAtISO)
      byDay.set(key, (byDay.get(key) ?? 0) + diffMin)
    }

    const days = 14
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return Array.from({ length: days }, (_, i) => {
      const d = new Date(today)
      d.setDate(d.getDate() - (days - 1 - i))
      const key = formatISODate(d.toISOString())
      return {
        date: d.toLocaleDateString([], { month: 'short', day: '2-digit' }),
        key,
        delayMinutes: Math.round(byDay.get(key) ?? 0),
      }
    })
  }, [filtered])

  const deliveryBuckets = useMemo(() => {
    const buckets: Record<string, number> = { '0-2d': 0, '2-4d': 0, '4-6d': 0, '6d+': 0 }
    for (const s of filtered) {
      const dispatched = Date.parse(s.dispatchedAtISO)
      const delivered = Date.parse(s.deliveredAtISO)
      const days = (delivered - dispatched) / (1000 * 60 * 60 * 24)
      const b = bucketForDays(days)
      buckets[b]++
    }
    return Object.entries(buckets).map(([name, value]) => ({ name, value }))
  }, [filtered])

  const regionStats = useMemo(() => {
    const byRegion = new Map<string, number>()
    for (const s of filtered) byRegion.set(s.origin.regionId, (byRegion.get(s.origin.regionId) ?? 0) + 1)
    return regions.map((r) => ({ region: r.toUpperCase(), value: byRegion.get(r) ?? 0 }))
  }, [filtered])

  const handleExport = () => {
    const delayed = filtered.filter((s) => s.currentStatus === 'Delayed')
    if (!delayed.length) {
      toast('No delayed shipments found for export in this filter.')
      return
    }
    exportShipmentsToCSV(delayed, 'delayed-shipments.csv')
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-16 animate-pulse rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)]" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)]" />
          <div className="h-72 animate-pulse rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)]" />
        </div>
        <div className="h-72 animate-pulse rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)]" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Logistics analytics</CardTitle>
            <div className="mt-1 text-sm text-[color:var(--muted)]">
              Delay trends, delivery time distribution, and region-level performance.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="h-10 w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] px-3 text-sm text-[color:var(--text)] shadow-soft/0 focus:outline-none focus:ring-2 focus:ring-[color:var(--accent)] sm:w-40"
            >
              <option value="All">All regions</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r.toUpperCase()}
                </option>
              ))}
            </select>
            <Button variant="secondary" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export delayed CSV
            </Button>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Delay trend (minutes)</CardTitle>
            <div className="mt-1 flex items-center gap-2">
              <Badge className="border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300">
                Last 14 days
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={delayTrend} margin={{ top: 10, left: -10, right: 20, bottom: 5 }}>
                  <XAxis dataKey="date" tickLine={false} axisLine={false} stroke="rgba(0,0,0,0)" />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: 'rgba(102,112,133,1)' }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="delayMinutes" stroke="rgba(244,63,94,0.9)" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Delivery time distribution</CardTitle>
            <div className="mt-1 text-sm text-[color:var(--muted)]">Bucketed by dispatched → delivered duration.</div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deliveryBuckets} margin={{ top: 10, left: 10, right: 10, bottom: 5 }}>
                  <XAxis dataKey="name" tickLine={false} axisLine={false} stroke="rgba(0,0,0,0)" />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: 'rgba(102,112,133,1)' }} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[12, 12, 0, 0]} fill="rgba(37,99,235,0.85)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>Region-based shipments</CardTitle>
            <div className="mt-1 text-sm text-[color:var(--muted)]">Origin region volume snapshot.</div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip />
                  <Pie
                    data={regionStats}
                    dataKey="value"
                    nameKey="region"
                    innerRadius={55}
                    outerRadius={95}
                    stroke="rgba(255,255,255,0.3)"
                    labelLine={false}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {regionStats.map((r) => (
                <div key={r.region} className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-semibold">{r.region}</div>
                    <div className="text-lg font-bold">{r.value}</div>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/5">
                    <div
                      className="h-full rounded-full bg-[color:var(--accent)]"
                      style={{ width: `${Math.round((r.value / Math.max(1, shipments.length)) * 100)}%` }}
                    />
                  </div>
                  <div className="mt-2 text-xs text-[color:var(--muted)]">
                    Share of total shipments ({formatISODate(new Date().toISOString())})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

