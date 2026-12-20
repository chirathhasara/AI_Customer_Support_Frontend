import { AlertOctagon, CheckCircle2, Wrench } from 'lucide-react'
import Badge from '../../../components/ui/Badge'

export default function AiInvestigationFindingsCard({ workflowRun }) {
  const findings = workflowRun?.investigation_findings
  if (!findings || Object.keys(findings).length === 0) return null

  const toolCalls = (workflowRun.executions || []).flatMap((ex) => ex.tool_calls || [])

  return (
    <div className="space-y-3 rounded-lg border border-ai-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-ai-600">
          Backend Investigation
        </h3>
        {findings.discrepancy_detected ? (
          <Badge tone="rose">
            <AlertOctagon className="h-3 w-3" />
            Discrepancy Detected
          </Badge>
        ) : (
          <Badge tone="emerald">
            <CheckCircle2 className="h-3 w-3" />
            Records Consistent
          </Badge>
        )}
      </div>

      {findings.confirmed_facts?.length > 0 && (
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-slate-500">Confirmed Facts</p>
          <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700">
            {findings.confirmed_facts.map((fact, idx) => (
              <li key={idx}>{fact}</li>
            ))}
          </ul>
        </div>
      )}

      {findings.recommended_action && (
        <div className="rounded-md bg-slate-50 p-2.5 text-xs text-slate-700">
          <strong>Recommended Action:</strong> {findings.recommended_action}
        </div>
      )}

      {toolCalls.length > 0 && (
        <div className="space-y-1 border-t border-slate-100 pt-2.5">
          <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            <Wrench className="h-3 w-3" />
            Authorized Tools Used ({toolCalls.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {toolCalls.map((tc) => (
              <span
                key={tc.id}
                className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700"
              >
                {tc.tool_name} ({tc.duration_ms ?? 0}ms)
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
