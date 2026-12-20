import Badge from '../ui/Badge'

const STATUS_META = {
  open: { label: 'Open', tone: 'sky' },
  in_progress: { label: 'In Progress', tone: 'indigo' },
  waiting_customer: { label: 'Waiting Customer', tone: 'amber' },
  escalated: { label: 'Escalated', tone: 'rose' },
  resolved: { label: 'Resolved', tone: 'emerald' },
  closed: { label: 'Closed', tone: 'slate' },
}

const PRIORITY_META = {
  low: { label: 'Low', tone: 'slate' },
  medium: { label: 'Medium', tone: 'amber' },
  high: { label: 'High', tone: 'rose' },
  urgent: { label: 'Urgent', tone: 'rose' },
}

export function TicketStatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status, tone: 'slate' }
  return <Badge tone={meta.tone}>{meta.label}</Badge>
}

export function TicketPriorityBadge({ priority }) {
  const meta = PRIORITY_META[priority] || { label: priority, tone: 'slate' }
  return <Badge tone={meta.tone}>{meta.label}</Badge>
}
