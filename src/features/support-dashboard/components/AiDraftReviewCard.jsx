import { useState } from 'react'
import { AlertCircle, BookOpen, Send, XCircle } from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'

export default function AiDraftReviewCard({ draft, onApprove, onReject, busy }) {
  const [body, setBody] = useState(draft?.draft_body || '')

  if (!draft) return null

  const hasCitations = draft.citations?.length > 0

  return (
    <div
      className={`grid grid-cols-1 gap-5 rounded-lg border border-ai-200 bg-white p-4 ${
        hasCitations ? 'lg:grid-cols-12' : ''
      }`}
    >
      {/* Left: Editable Reply & Actions */}
      <div className={`space-y-3 ${hasCitations ? 'lg:col-span-7' : ''}`}>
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
          rows={6}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm leading-relaxed text-slate-800 focus:border-ai-600 focus:outline-none focus:ring-2 focus:ring-ai-600/20"
        />

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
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

      {/* Right: Knowledge Base Citations */}
      {hasCitations && (
        <div className="space-y-2 border-t border-slate-100 pt-3 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-5 lg:pt-0">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <BookOpen className="h-3.5 w-3.5 text-ai-600" />
            Knowledge Base Citations ({draft.citations.length})
          </div>
          <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
            {draft.citations.map((cite, idx) => (
              <div
                key={`${cite.document_id}-${cite.chunk_index}-${idx}`}
                className="rounded-md border border-slate-200 bg-slate-50 p-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800">
                    {cite.document_title} (v{cite.version})
                  </span>
                  {typeof cite.similarity === 'number' && (
                    <Badge tone="violet">{Math.round(cite.similarity * 100)}%</Badge>
                  )}
                </div>
                {cite.excerpt && (
                  <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-slate-600">
                    {cite.excerpt}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
