# LogistiQ Logistics Dashboard

## Overview
LogistiQ is a modern, enterprise-style logistics and shipment tracking dashboard inspired by real-world SaaS platforms (FedEx/DHL/Uber Freight). It combines shipment monitoring, fleet performance, and analytics with a clean, responsive UI and realistic mock logistics data.

## Features
- Enterprise dashboard overview with KPI cards and analytics charts (Recharts)
- Shipment tracking table with:
  - Search by tracking ID
  - Status and estimated delivery date filters
  - Export reports (CSV + PDF)
- Real-time simulation:
  - Auto-updating shipment status and live location markers (mock)
  - Animated route tracking on an interactive Leaflet map
- Shipment details page with:
  - Timeline view (order placed, dispatched, checkpoints, delivery outcome)
  - Shipment metadata (weight, carrier, cost, route)
- Fleet / carrier management with performance snapshots (Admin)
- Analytics dashboard with delay trends, delivery-time distribution, and region stats (Admin)
- Advanced UX:
  - Sidebar + top navbar layout
  - Dark/Light mode toggle
  - Toast notifications
  - Loading skeletons
  - Role-based UI (Admin vs User)

## Tech Stack
- Frontend: React + Vite (TypeScript)
- Styling: Tailwind CSS
- UI components: shadcn/ui-inspired primitives (Radix + Tailwind)
- Charts: Recharts
- Icons: Lucide React
- Maps: Leaflet.js (OpenStreetMap tiles)
- Animations: Framer Motion
- Toasts: Sonner
- Export:
  - CSV via Blob download
  - PDF via jsPDF + jspdf-autotable
- Data:
  - Seeded local mock dataset + real-time simulation context (no backend required)

## Setup
1. Install dependencies

```bash
npm install
```

2. Start the dev server

```bash
npm run dev
```

3. Build for production

```bash
npm run build
```

## Screenshots
Add screenshots for your portfolio here:
- `public/screenshots/dashboard.png`
- `public/screenshots/shipments.png`
- `public/screenshots/tracking-map.png`
- `public/screenshots/shipment-details.png`
- `public/screenshots/analytics.png`
