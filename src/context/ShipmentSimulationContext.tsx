/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react-hooks/set-state-in-effect */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  useState,
} from 'react'
import { toast } from 'sonner'
import { generateMockShipments, mockCarriers, mockRegions } from '../data/mockData'
import type {
  Carrier,
  LiveShipment,
  Shipment,
  ShipmentStatus,
} from '../types/logistics'
import { getPointAlongRoute } from '../lib/route'

type NotificationTone = 'success' | 'warning' | 'info'

export type NotificationItem = {
  id: string
  title: string
  message: string
  atISO: string
  tone: NotificationTone
}

type ShipmentSimulationContextValue = {
  isLoading: boolean
  shipments: LiveShipment[]
  carriers: Carrier[]
  regions: typeof mockRegions
  notifications: NotificationItem[]
  unreadCount: number
  simSpeed: number
  setSimSpeed: (v: number) => void
  getShipmentByTrackingId: (trackingId: string) => LiveShipment | undefined
  clearNotifications: () => void
}

const ShipmentSimulationContext =
  createContext<ShipmentSimulationContextValue | null>(null)

function getCurrentStatusAtTime(shipment: Shipment, nowMs: number): ShipmentStatus {
  const dispatched = Date.parse(shipment.dispatchedAtISO)
  const estimated = Date.parse(shipment.estimatedDeliveryAtISO)
  const delivered = Date.parse(shipment.deliveredAtISO)

  if (nowMs < dispatched) return 'Pending'
  if (nowMs < estimated) return 'In Transit'
  if (nowMs < delivered) return 'Delayed'
  return 'Delivered'
}

function getProgress(shipment: Shipment, nowMs: number) {
  const dispatched = Date.parse(shipment.dispatchedAtISO)
  const delivered = Date.parse(shipment.deliveredAtISO)
  if (nowMs < dispatched) return 0.05
  if (nowMs >= delivered) return 1

  const total = delivered - dispatched
  if (total <= 0) return 1
  const p = (nowMs - dispatched) / total
  return Math.max(0, Math.min(1, p))
}

function statusTone(status: ShipmentStatus): NotificationTone {
  if (status === 'Delivered') return 'success'
  if (status === 'Delayed') return 'warning'
  return 'info'
}

export function ShipmentSimulationProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [isLoading, setIsLoading] = useState(true)
  const [simSpeed, setSimSpeed] = useState(2)
  const [simTimeMs, setSimTimeMs] = useState(() => Date.now() - 1000 * 60 * 60 * 6) // start “in flight”
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const baseShipments = useMemo<Shipment[]>(() => generateMockShipments(1337, 44), [])
  const carriers = useMemo(() => mockCarriers, [])
  const regions = useMemo(() => mockRegions, [])

  const prevStatusByTracking = useRef<Map<string, ShipmentStatus>>(new Map())

  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 650)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (isLoading) return

    // Advance the simulation clock periodically.
    const tickMs = 2500
    const hoursPerTick = 3.2

    const id = setInterval(() => {
      setSimTimeMs((t) => t + hoursPerTick * simSpeed * 60 * 60 * 1000)
    }, tickMs)

    return () => clearInterval(id)
  }, [isLoading, simSpeed])

  const shipments = useMemo<LiveShipment[]>(() => {
    if (isLoading) return []

    return baseShipments.map((s) => {
      const currentStatus = getCurrentStatusAtTime(s, simTimeMs)
      const progress = getProgress(s, simTimeMs)
      const currentLocation = getPointAlongRoute(s.route, progress)
      return {
        ...s,
        currentStatus,
        progress,
        currentLocation,
      }
    })
  }, [baseShipments, isLoading, simTimeMs])

  useEffect(() => {
    if (isLoading) return

    // Emit notifications when a shipment changes status.
    const nowISO = new Date(simTimeMs).toISOString()
    const next = new Map(prevStatusByTracking.current)
    const updates: Array<{
      trackingId: string
      from: ShipmentStatus
      to: ShipmentStatus
    }> = []

    for (const s of shipments) {
      const prev = next.get(s.trackingId)
      if (!prev) {
        next.set(s.trackingId, s.currentStatus)
        continue
      }
      if (prev !== s.currentStatus) {
        updates.push({ trackingId: s.trackingId, from: prev, to: s.currentStatus })
        next.set(s.trackingId, s.currentStatus)
      }
    }

    if (updates.length === 0) return

    setUnreadCount((c) => Math.min(99, c + updates.length))
    setNotifications((prev) => {
      const appended: NotificationItem[] = updates
        .slice(0, 3) // cap per tick
        .map((u) => {
          const tone = statusTone(u.to)
          const title =
            u.to === 'Delayed'
              ? 'Delay detected'
              : u.to === 'Delivered'
                ? 'Shipment delivered'
                : 'Shipment status updated'

          const message =
            u.to === 'Delayed'
              ? `${u.trackingId} entered delayed window. ${baseShipments.find((s) => s.trackingId === u.trackingId)?.delayReason ?? ''}`.trim()
              : u.to === 'Delivered'
                ? `${u.trackingId} completed delivery.`
                : `${u.trackingId} is now in transit.`

          return {
            id: `${nowISO}-${u.trackingId}`,
            title,
            message,
            atISO: nowISO,
            tone,
          }
        })

      return [...appended, ...prev].slice(0, 10)
    })

    for (const u of updates.slice(0, 2)) {
      const tone = statusTone(u.to)
      const msg = u.to === 'Delivered' ? `${u.trackingId} delivered` : `${u.trackingId} ${u.to.toLowerCase()}`
      if (tone === 'success') toast.success(msg)
      else if (tone === 'warning') toast.warning(msg)
      else toast(msg)
    }

    prevStatusByTracking.current = next
  }, [baseShipments, isLoading, shipments, simTimeMs])

  const getShipmentByTrackingId = useCallback(
    (trackingId: string) => {
      return shipments.find((s) => s.trackingId === trackingId)
    },
    [shipments],
  )

  const clearNotifications = () => {
    setNotifications([])
    setUnreadCount(0)
  }

  const value = useMemo<ShipmentSimulationContextValue>(
    () => ({
      isLoading,
      shipments,
      carriers,
      regions,
      notifications,
      unreadCount,
      simSpeed,
      setSimSpeed,
      getShipmentByTrackingId,
      clearNotifications,
    }),
    [
      carriers,
      getShipmentByTrackingId,
      isLoading,
      notifications,
      regions,
      shipments,
      simSpeed,
      unreadCount,
    ],
  )

  return (
    <ShipmentSimulationContext.Provider value={value}>
      {children}
    </ShipmentSimulationContext.Provider>
  )
}

export function useShipmentSimulation() {
  const ctx = useContext(ShipmentSimulationContext)
  if (!ctx) throw new Error('useShipmentSimulation must be used within ShipmentSimulationProvider')
  return ctx
}

