import { AlertTriangle, Check, Tag } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { TicketPriorityBadge } from '../../../components/feedback/StatusBadge'

export default function AiTriageSummaryCard({ analysis, onApplyTriage, applying }) {
  if (!analysis) return null

  return (
    <div className="grid grid-cols-1 gap-5 rounded-lg border border-ai-200 bg-white p-4 lg:grid-cols-12">
      {/* Left: Summary, Review Warning & Entities */}
      <div className="space-y-3 lg:col-span-8">
        <p className="text-sm leading-relaxed text-slate-800">{analysis.summary}</p>

        {analysis.needs_human_review && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              <strong>Human review recommended:</strong>{' '}
              {analysis.review_reason || 'Verify details before sending.'}
            </span>
          </div>
        )}

        {analysis.extracted_entities?.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400">Entities:</span>
            {analysis.extracted_entities.map((entity, idx) => (
              <span
                key={`${entity}-${idx}`}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700"
              >
                <Tag className="h-2.5 w-2.5 text-slate-400" />
                {entity}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Right: Suggested Category/Priority + Apply */}
      <div className="flex flex-col justify-between space-y-3 border-t border-slate-100 pt-3 lg:col-span-4 lg:border-t-0 lg:border-l lg:pl-5 lg:pt-0">
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Suggested Category</span>
            <span className="font-semibold text-slate-800">
              {analysis.suggested_category?.name || analysis.suggested_category_name || '—'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Suggested Priority</span>
            {analysis.suggested_priority ? (
              <TicketPriorityBadge priority={analysis.suggested_priority} />
            ) : (
              <span>—</span>
            )}
          </div>
        </div>

        {(analysis.suggested_category_id || analysis.suggested_priority) && (
          <Button
            variant="secondary"
            size="sm"
            className="w-full"
            disabled={applying}
            onClick={() =>
              onApplyTriage({
                analysis_id: analysis.id,
                apply_category: Boolean(analysis.suggested_category_id),
                apply_priority: Boolean(analysis.suggested_priority),
              })
            }
          >
            <Check className="h-3.5 w-3.5" />
            {applying ? 'Applying...' : 'Apply Suggested Category & Priority'}
          </Button>
        )}
      </div>
    </div>
  )
}
