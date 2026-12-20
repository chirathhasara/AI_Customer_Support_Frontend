import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Sparkles } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import Select from '../../../components/ui/Select'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import LoadingSpinner from '../../../components/feedback/LoadingSpinner'
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from '../../../components/feedback/StatusBadge'
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../../../lib/constants'
import { formatDateTime, getApiErrorMessage } from '../../../lib/formatters'
import TicketConversation from '../../customer-portal/components/TicketConversation'
import { supportTicketsApi } from '../api/supportTicketsApi'
import ReplyComposer from '../components/ReplyComposer'

export default function SupportTicketDetailPage() {
  const { id } = useParams()
  const [ticket, setTicket] = useState(null)
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [submittingReply, setSubmittingReply] = useState(false)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    const [ticketData, staffList] = await Promise.all([
      supportTicketsApi.getTicket(id),
      supportTicketsApi.listAgents(),
    ])
    setTicket(ticketData)
    setAgents(staffList || [])
  }, [id])

  useEffect(() => {
    let cancelled = false
    Promise.all([supportTicketsApi.getTicket(id), supportTicketsApi.listAgents()])
      .then(([ticketData, staffList]) => {
        if (!cancelled) {
          setTicket(ticketData)
          setAgents(staffList || [])
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, 'Failed to load ticket.'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  const handleAssign = async (assignedTo) => {
    setSaving(true)
    setError('')
    try {
      const updated = await supportTicketsApi.assignTicket(id, assignedTo ? Number(assignedTo) : null)
      setTicket((prev) => ({ ...prev, ...updated }))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update assignee.'))
    } finally {
      setSaving(false)
    }
  }

  const handlePriority = async (priority) => {
    setSaving(true)
    setError('')
    try {
      const updated = await supportTicketsApi.updatePriority(id, priority)
      setTicket((prev) => ({ ...prev, ...updated }))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update priority.'))
    } finally {
      setSaving(false)
    }
  }

  const handleStatus = async (status) => {
    setSaving(true)
    setError('')
    try {
      const updated = await supportTicketsApi.updateStatus(id, status)
      setTicket((prev) => ({ ...prev, ...updated }))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update status.'))
    } finally {
      setSaving(false)
    }
  }

  const handleResolve = async () => {
    setSaving(true)
    setError('')
    try {
      const updated = await supportTicketsApi.resolveTicket(id)
      setTicket((prev) => ({ ...prev, ...updated }))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to resolve ticket.'))
    } finally {
      setSaving(false)
    }
  }

  const handleReply = async (payload) => {
    setSubmittingReply(true)
    setError('')
    try {
      await supportTicketsApi.reply(id, payload)
      await loadData()
      return true
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to post reply.'))
      return false
    } finally {
      setSubmittingReply(false)
    }
  }

  if (loading) return <LoadingSpinner label="Loading ticket workspace..." />
  if (!ticket) return <ErrorBanner message={error || 'Ticket not found.'} />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link
            to="/support/tickets"
            className="mt-0.5 rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-brand-600">
                {ticket.ticket_number}
              </span>
              <TicketStatusBadge status={ticket.status} />
              <TicketPriorityBadge priority={ticket.priority} />
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-900">{ticket.subject}</h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Submitted by {ticket.customer?.name} ({ticket.customer?.email}) •{' '}
              {formatDateTime(ticket.created_at)}
            </p>
          </div>
        </div>

        {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
          <Button variant="success" onClick={handleResolve} disabled={saving}>
            <CheckCircle2 className="h-4 w-4" />
            Mark Resolved
          </Button>
        )}
      </div>

      <ErrorBanner message={error} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Conversation & Composer */}
        <div className="space-y-5 lg:col-span-2">
          <TicketConversation ticketId={ticket.id} messages={ticket.messages} />
          <ReplyComposer onSubmit={handleReply} submitting={submittingReply} />
        </div>

        {/* Right Metadata & AI Placeholder */}
        <div className="space-y-5">
          <Card className="space-y-4 p-5">
            <h2 className="text-sm font-semibold text-slate-900">Ticket Controls</h2>

            <Select
              id="assignee"
              label="Assigned Agent"
              disabled={saving}
              value={ticket.assigned_to || ''}
              onChange={(e) => handleAssign(e.target.value)}
            >
              <option value="">Unassigned</option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </Select>

            <Select
              id="priority"
              label="Priority"
              disabled={saving}
              value={ticket.priority}
              onChange={(e) => handlePriority(e.target.value)}
            >
              {TICKET_PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </Select>

            <Select
              id="status"
              label="Status"
              disabled={saving}
              value={ticket.status}
              onChange={(e) => handleStatus(e.target.value)}
            >
              {TICKET_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>

            <dl className="space-y-2 border-t border-slate-100 pt-3 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500">Category</dt>
                <dd className="font-medium text-slate-800">{ticket.category?.name || '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Last Updated</dt>
                <dd className="font-medium text-slate-800">
                  {formatDateTime(ticket.updated_at)}
                </dd>
              </div>
              {ticket.resolved_at && (
                <div className="flex justify-between">
                  <dt className="text-slate-500">Resolved At</dt>
                  <dd className="font-medium text-emerald-700">
                    {formatDateTime(ticket.resolved_at)}
                  </dd>
                </div>
              )}
            </dl>
          </Card>

          {/* Phase 2 AI Workspace Slot */}
          <Card className="border-ai-200 bg-ai-50/70 p-5">
            <div className="flex items-center gap-2 text-ai-600">
              <Sparkles className="h-4 w-4" />
              <h2 className="text-sm font-semibold">AI Investigation Panel</h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Gemini ticket classification, RAG knowledge citations, and draft reply approvals will
              appear here in Phase 2–4.
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
