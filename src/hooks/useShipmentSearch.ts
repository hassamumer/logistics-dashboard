import type { KeyboardEventHandler } from 'react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { useShipmentSimulation } from '../context/ShipmentSimulationContext'

type Suggestion = { id: string; status: string }

export function useShipmentSearch() {
  const navigate = useNavigate()
  const { shipments } = useShipmentSimulation()

  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const suggestions = useMemo<Suggestion[]>(() => {
    const q = query.trim().toUpperCase()
    if (q.length < 2) return []
    return shipments
      .filter((s) => s.trackingId.toUpperCase().includes(q))
      .slice(0, 12)
      .map((s) => ({ id: s.trackingId, status: s.currentStatus }))
  }, [query, shipments])

  const activeSuggestionId = suggestions[activeIndex]?.id

  const onSubmitSearch: KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, Math.max(0, suggestions.length - 1)))
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(0, i - 1))
      return
    }

    if (e.key !== 'Enter') return

    const q = query.trim().toUpperCase()
    if (!q) {
      toast('Type a tracking ID to search.')
      return
    }

    const first = suggestions[0]?.id
    navigate(`/shipments/${first ?? q}`)
  }

  return {
    query,
    setQuery,
    suggestions,
    activeSuggestionId,
    onSubmitSearch,
  }
}

