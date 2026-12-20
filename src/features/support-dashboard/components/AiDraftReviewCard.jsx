import { useState } from 'react'
import { AlertCircle, Send, XCircle } from 'lucide-react'
import Button from '../../../components/ui/Button'

export default function AiDraftReviewCard({ draft, onApprove, onReject, busy }) {
  const [body, setBody] = useState(draft?.draft_body || '')

  if (!draft) return null

  return (
    <div className="space-y-3 rounded-lg border border-ai-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-ai-600">
          Suggested Customer Reply
        </h3>
        <span className="text-[11px] text-slate-400">Human approval required</span>
      </div>

      {draft.uncertainty_notes && (
        <div className="flex items-start gap-2 rounded-lg border border-ai-200 bg-ai-50/70 p-2.5 text-xs text-slate-700">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ai-600" />
          <span>
            <strong>Verify before sending:</strong> {draft.uncertainty_notes}
          </span>
        </div>
      )}

      <textarea
        rows={5}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 focus:border-ai-600 focus:outline-none focus:ring-2 focus:ring-ai-600/20"
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          className="flex-1"
          disabled={busy || !body.trim()}
          onClick={() => onApprove(draft.id, body.trim())}
        >
          <Send className="h-3.5 w-3.5" />
          {busy ? 'Sending...' : 'Approve & Send'}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={busy}
          onClick={() => onReject(draft.id)}
        >
          <XCircle className="h-3.5 w-3.5 text-rose-600" />
          Reject
        </Button>
      </div>
    </div>
  )
}
