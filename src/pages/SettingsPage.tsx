import { useMemo, useState } from 'react'
import { Save, SlidersHorizontal, Sun, Moon, User } from 'lucide-react'

import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { useAuth } from '../context/AuthContext'
import { useShipmentSimulation } from '../context/ShipmentSimulationContext'
import { useTheme } from '../context/ThemeContext'
import { toast } from 'sonner'

export function SettingsPage() {
  const { theme, toggleTheme, setTheme } = useTheme()
  const { user, setRole } = useAuth()
  const { simSpeed, setSimSpeed } = useShipmentSimulation()

  const [savedAt, setSavedAt] = useState<number | null>(null)

  const themeLabel = useMemo(() => (theme === 'dark' ? 'Dark' : 'Light'), [theme])

  const handleSave = () => {
    setSavedAt(Date.now())
    toast('Settings updated.')
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <div className="mt-1 text-sm text-[color:var(--muted)]">
            Theme, role, and simulation controls.
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold">Appearance</div>
                  <div className="mt-1 text-sm text-[color:var(--muted)]">
                    Current theme: <span className="font-semibold">{themeLabel}</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-black/5 p-3 text-[color:var(--accent)]">
                  {theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <Button
                  variant={theme === 'light' ? 'default' : 'secondary'}
                  onClick={() => setTheme('light')}
                >
                  Light mode
                </Button>
                <Button
                  variant={theme === 'dark' ? 'default' : 'secondary'}
                  onClick={() => setTheme('dark')}
                >
                  Dark mode
                </Button>
                <Button variant="ghost" onClick={toggleTheme} className="gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  Toggle
                </Button>
              </div>
              <div className="mt-4 text-xs text-[color:var(--muted)]">
                Tip: switch role in the profile menu for Admin/User UI differences.
              </div>
            </div>

            <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold">Role-based UI</div>
                  <div className="mt-1 text-sm text-[color:var(--muted)]">
                    Current role: <span className="font-semibold">{user.role}</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-black/5 p-3 text-[color:var(--accent)]">
                  <User className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <Button variant={user.role === 'Admin' ? 'default' : 'secondary'} onClick={() => setRole('Admin')}>
                  Admin
                </Button>
                <Button variant={user.role === 'User' ? 'default' : 'secondary'} onClick={() => setRole('User')}>
                  User
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] p-5 lg:col-span-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold">Real-time simulation</div>
                  <div className="mt-1 text-sm text-[color:var(--muted)]">
                    Adjust how fast shipment statuses advance.
                  </div>
                </div>
                <div className="rounded-2xl bg-black/5 p-3 text-[color:var(--accent)]">
                  <Save className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="text-[color:var(--muted)]">Speed</div>
                  <div className="font-semibold">{simSpeed}x</div>
                </div>
                <input
                  type="range"
                  min={1}
                  max={6}
                  value={simSpeed}
                  onChange={(e) => setSimSpeed(Number(e.target.value))}
                  className="mt-3 w-full accent-[color:var(--accent)]"
                />
                <div className="mt-2 text-xs text-[color:var(--muted)]">
                  More speed will generate more frequent map updates.
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <Button onClick={handleSave}>Save changes</Button>
                {savedAt && (
                  <div className="text-xs text-[color:var(--muted)]">
                    Saved at {new Date(savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

