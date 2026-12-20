import Badge from '../../../components/ui/Badge'

export default function AiExecutionHistoryList({ executions = [] }) {
  if (!executions.length) return null

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {executions.slice(0, 6).map((run) => (
        <div
          key={run.id}
          className="rounded-lg border border-ai-200 bg-white p-3.5 text-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-slate-900">{run.agent_name}</span>
            <Badge
              tone={
                run.status === 'completed'
                  ? 'emerald'
                  : run.status === 'failed'
                    ? 'rose'
                    : 'amber'
              }
            >
              {run.status}
            </Badge>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-500">
            <span>{run.model}</span>
            {run.duration_ms !== null && <span>{run.duration_ms}ms</span>}
            {(run.input_tokens || run.output_tokens) && (
              <span>{(run.input_tokens || 0) + (run.output_tokens || 0)} tok</span>
            )}
          </div>
          {run.output_summary && (
            <p className="mt-2 line-clamp-2 text-[11px] text-slate-600">{run.output_summary}</p>
          )}
        </div>
      ))}
    </div>
  )
}
