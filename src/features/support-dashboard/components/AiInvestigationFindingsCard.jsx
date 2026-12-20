import { AlertOctagon, CheckCircle2, Wrench } from 'lucide-react'
import Badge from '../../../components/ui/Badge'

export default function AiInvestigationFindingsCard({ workflowRun }) {
  const findings = workflowRun?.investigation_findings
  if (!findings || Object.keys(findings).length === 0) return null

  const toolCalls = (workflowRun.executions || []).flatMap((ex) => ex.tool_calls || [])

  return (
    <div className="grid grid-cols-1 gap-5 rounded-lg border border-ai-200 bg-white p-4 lg:grid-cols-12">
      {/* Left: Confirmed Facts */}
      <div className="space-y-2.5 lg:col-span-7">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-ai-600">
            Confirmed Facts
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
          <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
            {findings.confirmed_facts.map((fact, idx) => (
              <li key={idx}>{fact}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Right: Recommended Action & Authorized Tools */}
      <div className="space-y-3 border-t border-slate-100 pt-3 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-5 lg:pt-0">
        {findings.recommended_action && (
          <div className="rounded-md bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
            <strong className="text-slate-900">Recommended Action:</strong>{' '}
            {findings.recommended_action}
          </div>
        )}

        {toolCalls.length > 0 && (
          <div className="space-y-1.5">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <Wrench className="h-3 w-3" />
              Authorized Tools Used ({toolCalls.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {toolCalls.map((tc) => (
                <span
                  key={tc.id}
                  className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] text-slate-700"
                >
                  {tc.tool_name} ({tc.duration_ms ?? 0}ms)
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
