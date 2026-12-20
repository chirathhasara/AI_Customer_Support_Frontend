import { useState } from 'react'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { agentMonitoringApi } from '../../agent-monitoring/api/agentMonitoringApi'

export default function EscalationBanner({ escalation, onResolved }) {
  const [resolving, setResolving] = useState(false)

  if (!escalation || escalation.status === 'resolved') return null

  const handleResolve = async () => {
    setResolving(true)
    try {
      await agentMonitoringApi.resolveEscalation(escalation.id)
      await onResolved()
    } finally {
      setResolving(false)
    }
  }

  return (
    <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-900">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        <div>
          <p className="font-semibold">Escalated for Human Review: {escalation.reason}</p>
          {escalation.details && (
            <p className="mt-0.5 text-xs text-rose-700">{escalation.details}</p>
          )}
        </div>
      </div>

      <Button size="sm" variant="secondary" disabled={resolving} onClick={handleResolve}>
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
        {resolving ? 'Resolving...' : 'Resolve Escalation'}
      </Button>
    </div>
  )
}
