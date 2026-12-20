import { Link } from 'react-router-dom'
import Card from '../../../components/ui/Card'
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from '../../../components/feedback/StatusBadge'
import { formatDateTime } from '../../../lib/formatters'

export default function TicketQueueTable({ tickets = [] }) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Ticket</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Assignee</th>
              <th className="px-4 py-3">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {tickets.map((ticket) => (
              <tr key={ticket.id} className="hover:bg-slate-50/80">
                <td className="px-4 py-3.5">
                  <Link
                    to={`/support/tickets/${ticket.id}`}
                    className="group block"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-brand-600">
                        {ticket.ticket_number}
                      </span>
                      {ticket.category && (
                        <span className="text-xs text-slate-400">{ticket.category.name}</span>
                      )}
                    </div>
                    <p className="mt-0.5 font-medium text-slate-900 group-hover:text-brand-600">
                      {ticket.subject}
                    </p>
                  </Link>
                </td>
                <td className="px-4 py-3.5 text-slate-600">
                  <p className="font-medium text-slate-800">{ticket.customer?.name || '—'}</p>
                  <p className="text-xs text-slate-400">{ticket.customer?.email}</p>
                </td>
                <td className="px-4 py-3.5">
                  <TicketStatusBadge status={ticket.status} />
                </td>
                <td className="px-4 py-3.5">
                  <TicketPriorityBadge priority={ticket.priority} />
                </td>
                <td className="px-4 py-3.5 text-slate-600">
                  {ticket.assignee ? (
                    ticket.assignee.name
                  ) : (
                    <span className="text-xs italic text-slate-400">Unassigned</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                  {formatDateTime(ticket.updated_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
