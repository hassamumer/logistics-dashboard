import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import { ShipmentSimulationProvider } from './context/ShipmentSimulationContext'
import { DashboardLayout } from './layouts/DashboardLayout'
import { RequireRole } from './components/auth/RequireRole'

import { DashboardPage } from './pages/DashboardPage'
import { ShipmentsPage } from './pages/ShipmentsPage'
import { ShipmentDetailsPage } from './pages/ShipmentDetailsPage'
import { TrackingMapPage } from './pages/TrackingMapPage'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { FleetPage } from './pages/FleetPage'
import { SettingsPage } from './pages/SettingsPage'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ShipmentSimulationProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<DashboardLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/shipments" element={<ShipmentsPage />} />
                <Route
                  path="/shipments/:trackingId"
                  element={<ShipmentDetailsPage />}
                />
                <Route
                  path="/tracking-map"
                  element={<TrackingMapPage />}
                />
                <Route
                  path="/analytics"
                  element={
                    <RequireRole roles={['Admin']}>
                      <AnalyticsPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/fleet"
                  element={
                    <RequireRole roles={['Admin']}>
                      <FleetPage />
                    </RequireRole>
                  }
                />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
          <Toaster richColors closeButton position="top-right" />
        </ShipmentSimulationProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
