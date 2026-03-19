import { AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'

export function UnauthorizedPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12">
      <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] p-8 shadow-soft">
        <div className="flex items-start gap-4">
          <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h1 className="text-xl font-semibold">Access restricted</h1>
            <p className="mt-2 text-sm text-[color:var(--muted)]">
              Your role doesn’t have permission to view this section.
            </p>
            <div className="mt-6 flex gap-3">
              <Link
                to="/"
                className="rounded-xl bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white shadow-soft transition hover:opacity-90"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

