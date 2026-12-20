import { Fragment, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronRight, RefreshCw, Wrench } from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import EmptyState from '../../../components/feedback/EmptyState'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import LoadingSpinner from '../../../components/feedback/LoadingSpinner'
import { formatDateTime, getApiErrorMessage } from '../../../lib/formatters'
import { agentMonitoringApi } from '../api/agentMonitoringApi'

const RUN_TONES = {
  completed: 'emerald',
  escalated: 'rose',
  running: 'indigo',
  queued: 'amber',
  failed: 'rose',
}

export default function AgentMonitoringPage() {
  const [runs, setRuns] = useState([])
  const [summary, setSummary] = useState({ total: 0, completed: 0, escalated: 0, failed: 0 })
  const [statusFilter, setStatusFilter] = useState('')
  const [expandedId, setExpandedId] = useState(null)
  const [retryingId, setRetryingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    agentMonitoringApi
      .listWorkflowRuns({ status: statusFilter || undefined })
      .then((res) => {
        if (!cancelled) {
          setError('')
          setRuns(res.data || [])
          if (res.summary) setSummary(res.summary)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, 'Failed to load agent monitoring data.'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [statusFilter])

  const handleRetry = async (runId) => {
    setRetryingId(runId)
    setError('')
    try {
      const newRun = await agentMonitoringApi.retryWorkflowRun(runId)
      setRuns((prev) => [newRun, ...prev])
      setSummary((prev) => ({
        ...prev,
        total: (prev.total || 0) + 1,
        [newRun.status]: (prev[newRun.status] || 0) + 1,
      }))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not retry workflow run.'))
    } finally {
      setRetryingId(null)
    }
  }

  const statCards = [
    { label: 'Total Workflow Runs', value: summary.total ?? 0, tone: 'text-slate-900' },
    { label: 'Completed', value: summary.completed ?? 0, tone: 'text-emerald-600' },
    { label: 'Escalated', value: summary.escalated ?? 0, tone: 'text-rose-600' },
    { label: 'Failed', value: summary.failed ?? 0, tone: 'text-amber-600' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">AI Agent Monitoring</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Inspect multi-agent workflow runs, authorized tool calls, token usage, and escalations.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none"
        >
          <option value="">All statuses</option>
          <option value="completed">Completed</option>
          <option value="escalated">Escalated</option>
          <option value="failed">Failed</option>
          <option value="running">Running</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {stat.label}
            </p>
            <p className={`mt-1 text-2xl font-bold ${stat.tone}`}>{stat.value}</p>
          </Card>
        ))}
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading agent executions..." />
      ) : runs.length === 0 ? (
        <EmptyState
          title="No workflow runs yet"
          description="Open any ticket in the Support Queue and click Run AI Analysis to execute the multi-agent workflow."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="w-8 px-3 py-3" />
                  <th className="px-4 py-3">Ticket</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Agents</th>
                  <th className="px-4 py-3">Tokens</th>
                  <th className="px-4 py-3">Started</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {runs.map((run) => {
                  const isOpen = expandedId === run.id
                  const totalTokens = (run.executions || []).reduce(
                    (sum, ex) => sum + (ex.input_tokens || 0) + (ex.output_tokens || 0),
                    0,
                  )

                  return (
                    <Fragment key={run.id}>
                      <tr className="hover:bg-slate-50/70">
                        <td className="px-3 py-3.5">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isOpen ? null : run.id)}
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                          >
                            {isOpen ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </td>
                        <td className="px-4 py-3.5">
                          {run.ticket ? (
                            <Link
                              to={`/support/tickets/${run.ticket.id}`}
                              className="group block"
                            >
                              <span className="font-mono text-xs font-semibold text-brand-600">
                                {run.ticket.ticket_number}
                              </span>
                              <p className="font-medium text-slate-900 group-hover:text-brand-600">
                                {run.ticket.subject}
                              </p>
                            </Link>
                          ) : (
                            <span className="text-slate-500">Ticket #{run.ticket_id}</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge tone={RUN_TONES[run.status] || 'slate'}>{run.status}</Badge>
                            {run.discrepancy_detected && (
                              <Badge tone="rose">Discrepancy</Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-700">
                          {run.executions?.length || 0} agents
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                          {totalTokens > 0 ? `${totalTokens} tok` : '—'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                          {formatDateTime(run.started_at || run.created_at)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={retryingId === run.id}
                            onClick={() => handleRetry(run.id)}
                          >
                            <RefreshCw
                              className={`h-3.5 w-3.5 ${retryingId === run.id ? 'animate-spin' : ''}`}
                            />
                            Retry
                          </Button>
                        </td>
                      </tr>

                      {isOpen && (
                        <tr className="bg-slate-50/70">
                          <td colSpan={7} className="px-6 py-4">
                            <div className="space-y-3">
                              {run.recommended_action && (
                                <p className="text-xs text-slate-700">
                                  <strong>Recommended Action:</strong> {run.recommended_action}
                                </p>
                              )}
                              {run.error_message && (
                                <p className="text-xs text-rose-600">
                                  <strong>Error:</strong> {run.error_message}
                                </p>
                              )}

                              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                                {(run.executions || []).map((ex) => (
                                  <div
                                    key={ex.id}
                                    className="rounded-lg border border-slate-200 bg-white p-3 text-xs"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-semibold text-slate-900">
                                        {ex.agent_name}
                                      </span>
                                      <Badge
                                        tone={ex.status === 'completed' ? 'emerald' : 'rose'}
                                      >
                                        {ex.status}
                                      </Badge>
                                    </div>
                                    <p className="mt-1 font-mono text-[11px] text-slate-400">
                                      {ex.model} • {ex.duration_ms ?? 0}ms
                                    </p>
                                    {ex.output_summary && (
                                      <p className="mt-1.5 text-slate-600">{ex.output_summary}</p>
                                    )}

                                    {ex.tool_calls?.length > 0 && (
                                      <div className="mt-2 space-y-1 border-t border-slate-100 pt-2">
                                        <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                          <Wrench className="h-2.5 w-2.5" />
                                          Authorized Tool Calls
                                        </p>
                                        {ex.tool_calls.map((tc) => (
                                          <div
                                            key={tc.id}
                                            className="flex items-center justify-between font-mono text-[11px] text-slate-700"
                                          >
                                            <span>{tc.tool_name}</span>
                                            <span className="text-slate-400">
                                              {tc.duration_ms ?? 0}ms
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
