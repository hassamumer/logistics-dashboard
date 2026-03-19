import type { ShipmentStatus } from '../types/logistics'

export const STATUS_META: Record<
  ShipmentStatus,
  { label: string; className: string }
> = {
  Pending: {
    label: 'Pending',
    className:
      'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  },
  'In Transit': {
    label: 'In Transit',
    className:
      'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  Delivered: {
    label: 'Delivered',
    className:
      'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
  Delayed: {
    label: 'Delayed',
    className:
      'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  },
}

