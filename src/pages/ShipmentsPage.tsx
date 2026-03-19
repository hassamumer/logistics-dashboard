import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, FileText } from 'lucide-react'

import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table'
import { Badge } from '../components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { useShipmentSimulation } from '../context/ShipmentSimulationContext'
import type { ShipmentStatus } from '../types/logistics'
import { STATUS_META } from '../lib/status'
import { formatISODate } from '../lib/date'
import { exportShipmentsToCSV } from '../lib/export'
import { exportShipmentsToPDF } from '../lib/export'
import { toast } from 'sonner'

const statusOptions: Array<'All' | ShipmentStatus> = [
  'All',
  'Pending',
  'In Transit',
  'Delivered',
  'Delayed',
]

function withinRange(dateISO: string, start?: string, end?: string) {
  const t = Date.parse(dateISO)
  if (start) {
    const s = Date.parse(start)
    if (Number.isFinite(s) && t < s) return false
  }
  if (end) {
    const e = Date.parse(end)
    if (Number.isFinite(e) && t > e) return false
  }
  return true
}

export function ShipmentsPage() {
  const navigate = useNavigate()
  const { isLoading, shipments } = useShipmentSimulation()

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'All' | ShipmentStatus>('All')
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')

  const filtered = useMemo(() => {
    const q = search.trim().toUpperCase()
    return shipments
      .filter((s) => (q ? s.trackingId.toUpperCase().includes(q) : true))
      .filter((s) => (status === 'All' ? true : s.currentStatus === status))
      .filter((s) => withinRange(s.estimatedDeliveryAtISO, startDate || undefined, endDate || undefined))
      .sort((a, b) => a.estimatedDeliveryAtISO.localeCompare(b.estimatedDeliveryAtISO))
  }, [shipments, search, status, startDate, endDate])

  const handleExport = () => {
    if (!filtered.length) {
      toast('No shipments match the current filters.')
      return
    }
    exportShipmentsToCSV(filtered)
  }

  const handleExportPDF = () => {
    if (!filtered.length) {
      toast('No shipments match the current filters.')
      return
    }
    exportShipmentsToPDF(filtered)
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Shipments</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-14 animate-pulse rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)]" />
          </CardContent>
        </Card>
        <div className="h-[520px] animate-pulse rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)]" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Shipment Tracking</CardTitle>
            <div className="mt-1 text-sm text-[color:var(--muted)]">
              Search by tracking ID and filter by status or estimated delivery date.
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={handleExport}>
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button variant="secondary" onClick={handleExportPDF}>
              <FileText className="h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-4">
            <div className="lg:col-span-1">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tracking ID"
              />
            </div>

            <div>
              <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tracking ID</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Estimated Delivery</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <div className="py-10 text-center text-sm text-[color:var(--muted)]">
                      No shipments match your filters.
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((s) => {
                  const meta = STATUS_META[s.currentStatus]
                  return (
                    <TableRow
                      key={s.trackingId}
                      className="cursor-pointer hover:bg-black/5 dark:hover:bg-white/5"
                      onClick={() => navigate(`/shipments/${s.trackingId}`)}
                    >
                      <TableCell className="font-semibold">{s.trackingId}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {s.origin.city} → {s.destination.city}
                        </div>
                        <div className="text-xs text-[color:var(--muted)]">
                          {s.origin.regionId.toUpperCase()} to {s.destination.regionId.toUpperCase()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={meta.className}>{meta.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-semibold">{formatISODate(s.estimatedDeliveryAtISO)}</div>
                        <div className="text-xs text-[color:var(--muted)]">
                          {new Date(s.estimatedDeliveryAtISO).toLocaleDateString([], { weekday: 'short' })}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

