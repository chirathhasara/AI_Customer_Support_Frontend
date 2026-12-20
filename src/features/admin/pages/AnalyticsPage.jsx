import { useEffect, useState } from 'react'
import { BarChart3, Sparkles, Star, Ticket } from 'lucide-react'
import Card from '../../../components/ui/Card'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import LoadingSpinner from '../../../components/feedback/LoadingSpinner'
import { getApiErrorMessage } from '../../../lib/formatters'
import { adminApi } from '../api/adminApi'

function BreakdownBars({ title, entries, colorClass = 'bg-brand-600' }) {
  const items = Object.entries(entries || {})
  const max = Math.max(1, ...items.map(([, count]) => count))

  return (
    <Card className="p-5">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-3 text-xs text-slate-400">No data in this timeframe.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map(([label, count]) => (
            <div key={label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="capitalize text-slate-700">{label.replace('_', ' ')}</span>
                <span className="font-mono font-semibold text-slate-900">{count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${colorClass}`}
                  style={{ width: `${Math.round((count / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

export default function AnalyticsPage() {
  const [range, setRange] = useState('30d')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    adminApi
      .getAnalytics(range)
      .then((res) => {
        if (!cancelled) {
          setError('')
          setData(res)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, 'Failed to load analytics.'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [range])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Support &amp; AI Analytics</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Track resolution performance, customer satisfaction, AI draft acceptance, and token usage.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          {[
            { value: '7d', label: '7 Days' },
            { value: '30d', label: '30 Days' },
            { value: '90d', label: '90 Days' },
            { value: 'all', label: 'All Time' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange(opt.value)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                range === opt.value
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <ErrorBanner message={error} />

      {loading || !data ? (
        <LoadingSpinner label="Computing analytics..." />
      ) : (
        <>
          {/* Support KPIs */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Card className="p-4">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Total Tickets</span>
                <Ticket className="h-4 w-4 text-brand-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {data.support.total_tickets}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {data.support.open_tickets} open • {data.support.resolved_tickets} resolved
              </p>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Avg Resolution Time</span>
                <BarChart3 className="h-4 w-4 text-sky-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {data.support.avg_resolution_hours !== null
                  ? `${data.support.avg_resolution_hours}h`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500">Created to resolved</p>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Customer Satisfaction</span>
                <Star className="h-4 w-4 text-amber-500" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {data.support.avg_csat_rating !== null
                  ? `${data.support.avg_csat_rating} / 5`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {data.support.feedback_count} rating(s)
              </p>
            </Card>

            <Card className="border-ai-200 bg-ai-50/50 p-4">
              <div className="flex items-center justify-between text-xs font-medium text-ai-600">
                <span>AI Draft Acceptance</span>
                <Sparkles className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {data.ai.draft_acceptance_rate_pct !== null
                  ? `${data.ai.draft_acceptance_rate_pct}%`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {data.ai.drafts_approved} approved • {data.ai.drafts_rejected} rejected
              </p>
            </Card>
          </div>

          {/* AI KPIs */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card className="p-4">
              <p className="text-xs font-medium text-slate-500">AI Workflow Runs</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {data.ai.total_workflow_runs}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Escalation rate: {data.ai.escalation_rate_pct}% ({data.ai.escalated_runs} escalated)
              </p>
            </Card>

            <Card className="p-4">
              <p className="text-xs font-medium text-slate-500">Gemini Tokens (Range)</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900">
                {(data.ai.total_input_tokens + data.ai.total_output_tokens).toLocaleString()}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {data.ai.total_input_tokens.toLocaleString()} in •{' '}
                {data.ai.total_output_tokens.toLocaleString()} out
              </p>
            </Card>

            <Card className="p-4">
              <p className="text-xs font-medium text-slate-500">Monthly Token Budget</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900">
                {data.ai.monthly_tokens_used.toLocaleString()}
                {data.ai.monthly_token_limit
                  ? ` / ${data.ai.monthly_token_limit.toLocaleString()}`
                  : ' (Unlimited)'}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Avg agent latency:{' '}
                {data.ai.avg_agent_duration_ms !== null
                  ? `${data.ai.avg_agent_duration_ms}ms`
                  : '—'}
              </p>
            </Card>
          </div>

          {/* Breakdowns */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <BreakdownBars title="Tickets by Status" entries={data.support.by_status} />
            <BreakdownBars
              title="Tickets by Priority"
              entries={data.support.by_priority}
              colorClass="bg-amber-500"
            />
            <BreakdownBars
              title="Tickets by Category"
              entries={data.support.by_category}
              colorClass="bg-ai-600"
            />
          </div>

          {/* Per-agent usage table */}
          {data.ai.by_agent?.length > 0 && (
            <Card className="overflow-hidden">
              <div className="border-b border-slate-200 px-5 py-3.5">
                <h3 className="text-sm font-semibold text-slate-900">
                  AI Agent Performance &amp; Token Usage
                </h3>
              </div>
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Agent</th>
                    <th className="px-5 py-3">Runs</th>
                    <th className="px-5 py-3">Input Tokens</th>
                    <th className="px-5 py-3">Output Tokens</th>
                    <th className="px-5 py-3">Avg Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {data.ai.by_agent.map((row) => (
                    <tr key={row.agent_name}>
                      <td className="px-5 py-3 font-medium text-slate-900">{row.agent_name}</td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-700">{row.runs}</td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-700">
                        {row.input_tokens.toLocaleString()}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-700">
                        {row.output_tokens.toLocaleString()}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-600">
                        {row.avg_duration_ms}ms
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
