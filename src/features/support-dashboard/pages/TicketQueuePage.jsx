import { useEffect, useState } from 'react'
import Card from '../../../components/ui/Card'
import EmptyState from '../../../components/feedback/EmptyState'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import LoadingSpinner from '../../../components/feedback/LoadingSpinner'
import { getApiErrorMessage } from '../../../lib/formatters'
import { supportTicketsApi } from '../api/supportTicketsApi'
import TicketFilters from '../components/TicketFilters'
import TicketQueueTable from '../components/TicketQueueTable'

export default function TicketQueuePage() {
  const [tickets, setTickets] = useState([])
  const [summary, setSummary] = useState({
    open: 0,
    in_progress: 0,
    escalated: 0,
    resolved: 0,
  })
  const [categories, setCategories] = useState([])
  const [agents, setAgents] = useState([])
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    category_id: '',
    assigned_to: '',
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([supportTicketsApi.listCategories(), supportTicketsApi.listAgents()])
      .then(([cats, staff]) => {
        setCategories(cats || [])
        setAgents(staff || [])
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false

    const params = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value !== ''),
    )

    supportTicketsApi
      .listTickets(params)
      .then((res) => {
        if (!cancelled) {
          setError('')
          setTickets(res.data || [])
          if (res.summary) setSummary(res.summary)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, 'Failed to load support queue.'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [filters])

  const statCards = [
    { label: 'Open', value: summary.open ?? 0, tone: 'text-sky-700' },
    { label: 'In Progress', value: summary.in_progress ?? 0, tone: 'text-brand-600' },
    { label: 'Escalated', value: summary.escalated ?? 0, tone: 'text-rose-600' },
    { label: 'Resolved', value: summary.resolved ?? 0, tone: 'text-emerald-600' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Support Ticket Queue</h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Triage incoming customer issues, collaborate internally, and resolve tickets.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {stat.label}
            </p>
            <p className={`mt-1 text-2xl font-bold ${stat.tone}`}>{stat.value}</p>
          </Card>
        ))}
      </div>

      <TicketFilters
        filters={filters}
        onChange={setFilters}
        categories={categories}
        agents={agents}
      />

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading support queue..." />
      ) : tickets.length === 0 ? (
        <EmptyState
          title="No matching tickets"
          description="Adjust your filters or check back when new customer requests arrive."
        />
      ) : (
        <TicketQueueTable tickets={tickets} />
      )}
    </div>
  )
}
