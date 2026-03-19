import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Clock3, Package2, TrendingDown, TrendingUp, Truck } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { useShipmentSimulation } from '../context/ShipmentSimulationContext'
import { formatISODate } from '../lib/date'
import type { ShipmentStatus } from '../types/logistics'
import { cn } from '../lib/cn'
import { STATUS_META } from '../lib/status'

const statusOrder: ShipmentStatus[] = ['Pending', 'In Transit', 'Delivered', 'Delayed']

function kpiCardAnim(index: number) {
  return {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: index * 0.06, duration: 0.35 },
  }
}

export function DashboardPage() {
  const { isLoading, shipments } = useShipmentSimulation()

  const kpis = useMemo(() => {
    const counts: Record<ShipmentStatus, number> = {
      Pending: 0,
      'In Transit': 0,
      Delivered: 0,
      Delayed: 0,
    }
    for (const s of shipments) counts[s.currentStatus]++

    const total = shipments.length
    const inTransit = counts['In Transit']
    const delivered = counts.Delivered
    const delayed = counts.Delayed

    const successDenom = delivered + delayed
    const successRate = successDenom > 0 ? delivered / successDenom : 0

    return { total, inTransit, delivered, delayed, successRate, counts }
  }, [shipments])

  const volumeData = useMemo(() => {
    const days = 14
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const byDate = new Map<string, number>()
    for (const s of shipments) {
      const key = formatISODate(s.createdAtISO)
      byDate.set(key, (byDate.get(key) ?? 0) + 1)
    }

    return Array.from({ length: days }, (_, i) => {
      const d = new Date(today)
      d.setDate(d.getDate() - (days - 1 - i))
      const key = formatISODate(d.toISOString())
      return {
        date: d.toLocaleDateString([], { month: 'short', day: '2-digit' }),
        key,
        volume: byDate.get(key) ?? 0,
      }
    })
  }, [shipments])

  const statusDist = useMemo(() => {
    return statusOrder.map((st) => ({ status: STATUS_META[st].label, statusKey: st, value: kpis.counts[st] }))
  }, [kpis.counts])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)]" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="h-64 animate-pulse rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)]" />
          </div>
          <div className="h-64 animate-pulse rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)]" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <motion.div {...kpiCardAnim(0)}>
          <Card className="h-full">
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <CardTitle>Total Shipments</CardTitle>
              <div className="rounded-xl bg-[color:var(--accent)]/10 p-2 text-[color:var(--accent)]">
                <Package2 className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-3xl font-bold">{kpis.total}</div>
              <div className="mt-2 text-sm text-[color:var(--muted)]">Tracked across all carriers</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...kpiCardAnim(1)}>
          <Card className="h-full">
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <CardTitle>In Transit</CardTitle>
              <div className="rounded-xl bg-sky-500/10 p-2 text-sky-500">
                <Truck className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-3xl font-bold">{kpis.inTransit}</div>
              <div className="mt-2 text-sm text-[color:var(--muted)]">Moving between hubs</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...kpiCardAnim(2)}>
          <Card className="h-full">
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <CardTitle>Delivered</CardTitle>
              <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-500">
                <TrendingUp className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-3xl font-bold">{kpis.delivered}</div>
              <div className="mt-2 text-sm text-[color:var(--muted)]">
                Success rate: <span className="font-semibold">{Math.round(kpis.successRate * 100)}%</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...kpiCardAnim(3)}>
          <Card className="h-full">
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <CardTitle>Delayed</CardTitle>
              <div className="rounded-xl bg-rose-500/10 p-2 text-rose-500">
                <TrendingDown className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-3xl font-bold">{kpis.delayed}</div>
              <div className="mt-2 text-sm text-[color:var(--muted)]">Past the estimated delivery window</div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Shipment volume</CardTitle>
            <div className="mt-1 flex flex-wrap gap-2">
              <Badge className="border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300">
                Last 14 days
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={volumeData} margin={{ top: 10, left: -10, right: 20, bottom: 5 }}>
                  <XAxis dataKey="date" tickLine={false} axisLine={false} stroke="rgba(0,0,0,0)" />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: 'rgba(102,112,133,1)' }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: '1px solid rgba(15,23,42,0.12)' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="volume"
                    stroke="rgba(37,99,235,1)"
                    strokeWidth={3}
                    dot={false}
                    activeDot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Delivery success</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { name: 'Delivered', value: kpis.delivered },
                    { name: 'Delayed', value: kpis.delayed },
                  ]}
                  margin={{ top: 10, left: 10, right: 10, bottom: 5 }}
                >
                  <XAxis dataKey="name" tickLine={false} axisLine={false} stroke="rgba(0,0,0,0)" />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: 'rgba(102,112,133,1)' }} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[12, 12, 0, 0]} fill="rgba(34,197,94,0.85)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>Status distribution</CardTitle>
            <div className="mt-1 text-sm text-[color:var(--muted)]">
              Split by live tracking state
            </div>
          </div>
          <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] px-3 py-2 text-xs text-[color:var(--muted)]">
            <span className="inline-flex items-center gap-2">
              <Clock3 className="h-4 w-4" />
              Sim time: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip />
                <Pie
                  data={statusDist}
                  dataKey="value"
                  nameKey="status"
                  innerRadius={55}
                  outerRadius={95}
                  labelLine={false}
                  stroke="rgba(255,255,255,0.3)"
                >
                  {statusDist.map((entry) => (
                    <Cell
                      key={entry.statusKey}
                      fill={
                        entry.statusKey === 'Pending'
                          ? 'rgba(245,158,11,0.85)'
                          : entry.statusKey === 'In Transit'
                            ? 'rgba(56,189,248,0.85)'
                            : entry.statusKey === 'Delivered'
                              ? 'rgba(52,211,153,0.85)'
                              : 'rgba(244,63,94,0.85)'
                      }
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {statusOrder.map((st) => (
              <div key={st} className="flex items-center justify-between rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className={cn('h-10 w-10 rounded-xl', STATUS_META[st].className)} />
                  <div>
                    <div className="text-sm font-semibold">{STATUS_META[st].label}</div>
                    <div className="text-xs text-[color:var(--muted)]">Live count</div>
                  </div>
                </div>
                <div className="text-lg font-bold">{kpis.counts[st]}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

