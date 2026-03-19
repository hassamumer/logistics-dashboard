import { useMemo, useState, type ComponentType } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  BarChart3,
  LayoutDashboard,
  Map as MapIcon,
  Package2,
  Settings2,
  Truck,
  Menu,
  X,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import type { UserRole } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useShipmentSimulation } from '../context/ShipmentSimulationContext'

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../components/ui/dropdown-menu'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { cn } from '../lib/cn'
import { useShipmentSearch } from '../hooks/useShipmentSearch'

const navBase: Array<{
  to: string
  label: string
  icon: ComponentType<{ className?: string }>
  roles: UserRole[]
}> = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'User'] },
  { to: '/shipments', label: 'Shipments', icon: Package2, roles: ['Admin', 'User'] },
  { to: '/tracking-map', label: 'Tracking Map', icon: MapIcon, roles: ['Admin', 'User'] },
  { to: '/analytics', label: 'Analytics', icon: BarChart3, roles: ['Admin'] },
  { to: '/fleet', label: 'Fleet', icon: Truck, roles: ['Admin'] },
  { to: '/settings', label: 'Settings', icon: Settings2, roles: ['Admin', 'User'] },
]

export function DashboardLayout() {
  const { user, setRole } = useAuth()
  const { toggleTheme } = useTheme()
  const { notifications, unreadCount, clearNotifications } = useShipmentSimulation()
  const { query, setQuery, suggestions, onSubmitSearch, activeSuggestionId } =
    useShipmentSearch()

  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems = useMemo(() => {
    return navBase.filter((n) => n.roles.includes(user.role))
  }, [user.role])

  return (
    <div className="min-h-screen bg-[color:var(--bg)]">
      <div className="flex min-h-screen">
        <aside
          className={cn(
            'hidden w-72 shrink-0 border-r border-[color:var(--border)] bg-[color:var(--panel)] lg:block',
          )}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-3 px-6 py-5">
              <Link to="/" className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-[color:var(--accent)]/10 p-2.5 text-[color:var(--accent)] shadow-soft/0">
                  <Truck className="h-full w-full" />
                </div>
                <div className="leading-tight">
                  <div className="text-sm font-semibold">LogistiQ</div>
                  <div className="text-xs text-[color:var(--muted)]">Shipment Tracking</div>
                </div>
              </Link>
            </div>

            <nav className="flex-1 space-y-2 px-3 pb-6">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/dashboard'}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-[color:var(--accent)]/10 text-[color:var(--accent)]'
                          : 'text-[color:var(--text)] hover:bg-black/5 dark:hover:bg-white/5',
                      )
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                )
              })}
            </nav>

            <div className="px-6 pb-6">
              <div className="rounded-2xl border border-[color:var(--border)] bg-black/0 p-4">
                <div className="text-xs font-medium text-[color:var(--muted)]">Live simulation</div>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold">Auto-updating</div>
                  <div className="rounded-xl bg-emerald-500/10 px-2 py-1 text-xs text-emerald-500">
                    {unreadCount ? `${unreadCount} new` : 'Ready'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-[color:var(--border)] bg-[color:var(--panel)]/70 backdrop-blur">
            <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-6">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open navigation"
                >
                  <Menu className="h-5 w-5" />
                </Button>

                <div className="hidden sm:block">
                  <div className="text-xs font-medium text-[color:var(--muted)]">Active</div>
                  <div className="text-sm font-semibold">
                    {location.pathname === '/' || location.pathname === '/dashboard'
                      ? 'Dashboard'
                      : navBase.find((n) => n.to === location.pathname)?.label ?? 'Overview'}
                  </div>
                </div>
              </div>

              <div className="hidden w-full max-w-xl items-center gap-2 md:flex">
                <div className="relative w-full">
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by tracking ID (e.g., AIRC-001234)"
                    onKeyDown={onSubmitSearch}
                  />
                  {suggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] shadow-soft">
                      {suggestions.slice(0, 7).map((s) => (
                        <button
                          key={s.id}
                          className={cn(
                            'flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm hover:bg-black/5 dark:hover:bg-white/5',
                            activeSuggestionId === s.id &&
                              'bg-[color:var(--accent)]/10 text-[color:var(--accent)]',
                          )}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setQuery('')
                            navigate(`/shipments/${s.id}`)
                          }}
                        >
                          <span className="font-semibold">{s.id}</span>
                          <span className="text-xs text-[color:var(--muted)]">{s.status}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="Notifications">
                      <div className="relative">
                        <Bell className="h-5 w-5" />
                        {unreadCount > 0 && (
                          <div className="absolute -right-1 -top-1 h-4 min-w-4 rounded-full bg-[color:var(--accent)] px-1 text-[10px] leading-4 text-white">
                            {unreadCount}
                          </div>
                        )}
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-[320px]">
                    <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {notifications.length === 0 ? (
                      <div className="px-3 py-3 text-sm text-[color:var(--muted)]">
                        No updates yet.
                      </div>
                    ) : (
                      <div className="max-h-72 overflow-auto">
                        {notifications.map((n) => (
                          <DropdownMenuItem
                            key={n.id}
                            className="flex flex-col items-start gap-1 py-3"
                            onSelect={(e) => {
                              e.preventDefault()
                            }}
                          >
                            <div className="text-xs font-semibold">{n.title}</div>
                            <div className="text-xs text-[color:var(--muted)]">{n.message}</div>
                            <div className="text-[11px] text-[color:var(--muted)]">
                              {new Date(n.atISO).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </DropdownMenuItem>
                        ))}
                      </div>
                    )}
                    <DropdownMenuSeparator />
                    <div className="p-2">
                      <Button
                        variant="secondary"
                        className="w-full"
                        onClick={() => clearNotifications()}
                      >
                        Clear
                      </Button>
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="secondary" className="gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-black/5 text-sm font-semibold">
                        {user.name
                          .split(' ')
                          .slice(0, 2)
                          .map((p) => p[0]?.toUpperCase())
                          .join('')}
                      </div>
                      <span className="hidden text-sm font-semibold sm:inline">
                        {user.role}
                      </span>
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>{user.name}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault()
                        toggleTheme()
                      }}
                    >
                      Toggle theme
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault()
                        setRole(user.role === 'Admin' ? 'User' : 'Admin')
                      }}
                    >
                      Switch role: {user.role === 'Admin' ? 'User' : 'Admin'}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault()
                        navigate('/settings')
                      }}
                    >
                      Settings
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 lg:px-6">
            <div className="mx-auto w-full max-w-[1400px]">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-80 border-r border-[color:var(--border)] bg-[color:var(--panel)] p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">LogistiQ</div>
              <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <nav className="mt-4 space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/dashboard'}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-[color:var(--accent)]/10 text-[color:var(--accent)]'
                          : 'text-[color:var(--text)] hover:bg-black/5 dark:hover:bg-white/5',
                      )
                    }
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                )
              })}
            </nav>

            <div className="mt-6">
              <div className="text-xs font-medium text-[color:var(--muted)]">Quick search</div>
              <div className="mt-2">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tracking ID"
                  onKeyDown={onSubmitSearch}
                />
                {suggestions.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {suggestions.slice(0, 5).map((s) => (
                      <button
                        key={s.id}
                        className="w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/5"
                        onClick={() => {
                          setQuery('')
                          setMobileOpen(false)
                          navigate(`/shipments/${s.id}`)
                        }}
                      >
                        <div className="font-semibold">{s.id}</div>
                        <div className="text-xs text-[color:var(--muted)]">{s.status}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

