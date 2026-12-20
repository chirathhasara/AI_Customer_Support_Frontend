import { Cpu } from 'lucide-react'
import Badge from '../../../components/ui/Badge'

export default function AiExecutionHistoryList({ executions = [] }) {
  if (!executions.length) return null

  return (
    <div className="space-y-2 border-t border-ai-200/80 pt-3">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        <Cpu className="h-3 w-3" />
        Recent Agent Runs
      </div>

      <div className="space-y-1.5">
        {executions.slice(0, 4).map((run) => (
          <div
            key={run.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200/80 bg-white px-2.5 py-1.5 text-[11px]"
          >
            <div className="min-w-0">
              <span className="font-medium text-slate-800">{run.agent_name}</span>
              <span className="ml-1.5 font-mono text-slate-400">{run.model}</span>
            </div>
            <div className="flex items-center gap-2">
              {run.duration_ms !== null && (
                <span className="text-slate-500">{run.duration_ms}ms</span>
              )}
              {(run.input_tokens || run.output_tokens) && (
                <span className="font-mono text-slate-500">
                  {(run.input_tokens || 0) + (run.output_tokens || 0)} tok
                </span>
              )}
              <Badge tone={run.status === 'completed' ? 'emerald' : run.status === 'failed' ? 'rose' : 'amber'}>
                {run.status}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
