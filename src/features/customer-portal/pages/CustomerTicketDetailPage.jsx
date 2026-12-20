import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import LoadingSpinner from '../../../components/feedback/LoadingSpinner'
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from '../../../components/feedback/StatusBadge'
import { formatDateTime, getApiErrorMessage } from '../../../lib/formatters'
import { customerTicketsApi } from '../api/customerTicketsApi'
import AttachmentUploader from '../components/AttachmentUploader'
import FeedbackCard from '../components/FeedbackCard'
import TicketConversation from '../components/TicketConversation'

export default function CustomerTicketDetailPage() {
  const { id } = useParams()
  const [ticket, setTicket] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [replyBody, setReplyBody] = useState('')
  const [replyFile, setReplyFile] = useState(null)
  const [sending, setSending] = useState(false)

  const fetchTicket = useCallback(async () => {
    const data = await customerTicketsApi.getTicket(id)
    setTicket(data)
  }, [id])

  useEffect(() => {
    let cancelled = false
    customerTicketsApi
      .getTicket(id)
      .then((data) => {
        if (!cancelled) setTicket(data)
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, 'Could not load ticket details.'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  const handleReply = async (e) => {
    e.preventDefault()
    if (!replyBody.trim()) return

    setSending(true)
    setError('')
    try {
      await customerTicketsApi.postMessage(id, {
        body: replyBody.trim(),
        attachment: replyFile,
      })
      setReplyBody('')
      setReplyFile(null)
      await fetchTicket()
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to send reply.'))
    } finally {
      setSending(false)
    }
  }

  if (loading) return <LoadingSpinner label="Loading ticket..." />
  if (!ticket) return <ErrorBanner message={error || 'Ticket not found.'} />

  const canRate = ticket.status === 'resolved' || ticket.status === 'closed'

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link
            to="/portal/tickets"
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
              Opened {formatDateTime(ticket.created_at)}
              {ticket.category ? ` • ${ticket.category.name}` : ''}
              {ticket.assignee ? ` • Assigned to ${ticket.assignee.name}` : ''}
            </p>
          </div>
        </div>
      </div>

      <ErrorBanner message={error} />

      <TicketConversation ticketId={ticket.id} messages={ticket.messages} />

      {canRate && (
        <FeedbackCard
          ticketId={ticket.id}
          existingFeedback={ticket.feedback}
          onSubmitted={(feedback) => setTicket((prev) => ({ ...prev, feedback }))}
        />
      )}

      {ticket.status !== 'closed' && (
        <Card className="p-5">
          <form onSubmit={handleReply} className="space-y-3">
            <label htmlFor="reply" className="block text-sm font-semibold text-slate-900">
              Add a reply
            </label>
            <textarea
              id="reply"
              rows={3}
              required
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
              placeholder="Write your follow-up message..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <AttachmentUploader file={replyFile} onChange={setReplyFile} id="reply-attachment" />
              <Button type="submit" disabled={sending}>
                <Send className="h-4 w-4" />
                {sending ? 'Sending...' : 'Send Reply'}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  )
}
