import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageSquare, Plus, Search } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import EmptyState from '../../../components/feedback/EmptyState'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import LoadingSpinner from '../../../components/feedback/LoadingSpinner'
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from '../../../components/feedback/StatusBadge'
import { TICKET_STATUSES } from '../../../lib/constants'
import { formatDateTime, getApiErrorMessage } from '../../../lib/formatters'
import { customerTicketsApi } from '../api/customerTicketsApi'

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    let cancelled = false

    customerTicketsApi
      .listTickets({ status: status || undefined, search: search || undefined })
      .then((res) => {
        if (!cancelled) {
          setError('')
          setTickets(res.data || [])
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, 'Failed to load tickets.'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [status, search])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">My Support Tickets</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Track your open requests and review support responses.
          </p>
        </div>
        <Link to="/portal/tickets/new">
          <Button>
            <Plus className="h-4 w-4" />
            New Ticket
          </Button>
        </Link>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ticket # or subject..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none"
          >
            <option value="">All statuses</option>
            {TICKET_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading your tickets..." />
      ) : tickets.length === 0 ? (
        <EmptyState
          title="No tickets found"
          description="Submit a new support ticket and our team will get right on it."
          action={
            <Link to="/portal/tickets/new">
              <Button>Create your first ticket</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Link key={ticket.id} to={`/portal/tickets/${ticket.id}`} className="block">
              <Card className="p-4 transition hover:border-brand-600/50 hover:shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-brand-600">
                        {ticket.ticket_number}
                      </span>
                      <TicketStatusBadge status={ticket.status} />
                      <TicketPriorityBadge priority={ticket.priority} />
                      {ticket.category && (
                        <span className="text-xs text-slate-500">{ticket.category.name}</span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-sm font-semibold text-slate-900">
                      {ticket.subject}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                      {ticket.description}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5 text-xs text-slate-500">
                    <span>{formatDateTime(ticket.updated_at)}</span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {ticket.messages_count ?? 0}
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
