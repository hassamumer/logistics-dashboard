import { format, parseISO } from 'date-fns'

export function formatISODate(iso: string) {
  return format(parseISO(iso), 'yyyy-MM-dd')
}

export function formatShortDate(iso: string) {
  return format(parseISO(iso), 'MMM d, yyyy')
}

export function formatDateTime(iso: string) {
  return format(parseISO(iso), 'MMM d, yyyy • HH:mm')
}

