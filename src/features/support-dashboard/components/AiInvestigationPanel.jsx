import { useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Cpu,
  FileSearch,
  MessageSquareText,
  RefreshCw,
  Sparkles,
  Wrench,
} from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import { getApiErrorMessage } from '../../../lib/formatters'
import { supportAiApi } from '../api/supportAiApi'
import AiDraftReviewCard from './AiDraftReviewCard'
import AiExecutionHistoryList from './AiExecutionHistoryList'
import AiInvestigationFindingsCard from './AiInvestigationFindingsCard'
import AiTriageSummaryCard from './AiTriageSummaryCard'

export default function AiInvestigationPanel({ ticket, onTicketUpdated }) {
  const analysis = ticket.latest_ai_analysis || null
  const pendingDraft = ticket.latest_pending_ai_draft || null
  const workflowRun = ticket.latest_workflow_run || null
  const executions = ticket.agent_executions || []
  const hasFindings = Boolean(
    workflowRun?.investigation_findings &&
      Object.keys(workflowRun.investigation_findings).length > 0,
  )
  const toolCallsCount = (workflowRun?.executions || []).reduce(
    (sum, ex) => sum + (ex.tool_calls?.length || 0),
    0,
  )

  const [activeTab, setActiveTab] = useState(() => (pendingDraft ? 'draft' : 'triage'))
  const [collapsed, setCollapsed] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [applying, setApplying] = useState(false)
  const [draftBusy, setDraftBusy] = useState(false)
  const [error, setError] = useState('')

  const handleAnalyze = async () => {
    setAnalyzing(true)
    setError('')
    try {
      await supportAiApi.triggerAnalysis(ticket.id)
      await onTicketUpdated()
      setCollapsed(false)
      setActiveTab('draft')
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          'AI analysis failed. Confirm GEMINI_API_KEY is configured in the backend .env.',
        ),
      )
    } finally {
      setAnalyzing(false)
    }
  }

  const handleApplyTriage = async (payload) => {
    setApplying(true)
    setError('')
    try {
      await supportAiApi.applyTriage(ticket.id, payload)
      await onTicketUpdated()
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not apply AI suggestions.'))
    } finally {
      setApplying(false)
    }
  }

  const handleApproveDraft = async (draftId, body) => {
    setDraftBusy(true)
    setError('')
    try {
      await supportAiApi.approveDraft(ticket.id, draftId, body)
      await onTicketUpdated()
      setActiveTab('triage')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not approve and send draft.'))
    } finally {
      setDraftBusy(false)
    }
  }

  const handleRejectDraft = async (draftId) => {
    setDraftBusy(true)
    setError('')
    try {
      await supportAiApi.rejectDraft(ticket.id, draftId)
      await onTicketUpdated()
      setActiveTab('triage')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not reject draft.'))
    } finally {
      setDraftBusy(false)
    }
  }

  const hasAnyAiData = Boolean(analysis || pendingDraft || hasFindings || executions.length > 0)
  const confidencePercent =
    typeof analysis?.confidence === 'number' ? Math.round(analysis.confidence * 100) : null

  const tabs = [
    {
      id: 'draft',
      label: 'Suggested Reply',
      icon: MessageSquareText,
      badge: pendingDraft ? 'Pending' : null,
      badgeTone: 'amber',
      visible: Boolean(pendingDraft),
    },
    {
      id: 'triage',
      label: 'Triage & Summary',
      icon: FileSearch,
      badge: null,
      visible: Boolean(analysis),
    },
    {
      id: 'investigation',
      label: 'Backend Investigation',
      icon: Wrench,
      badge: toolCallsCount > 0 ? `${toolCallsCount} tools` : null,
      badgeTone: 'violet',
      visible: hasFindings,
    },
    {
      id: 'runs',
      label: 'Agent Runs',
      icon: Cpu,
      badge: executions.length > 0 ? String(executions.length) : null,
      badgeTone: 'slate',
      visible: executions.length > 0,
    },
  ].filter((t) => t.visible)

  const effectiveTab = tabs.some((t) => t.id === activeTab) ? activeTab : tabs[0]?.id

  return (
    <Card className="overflow-hidden border-ai-200 bg-ai-50/60">
      {/* Compact horizontal header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 text-ai-600">
            <Sparkles className="h-4 w-4" />
            <h2 className="text-sm font-semibold">AI Investigation Panel</h2>
          </div>

          {analysis && <Badge tone="violet">{analysis.intent}</Badge>}
          {confidencePercent !== null && (
            <span className="text-xs font-medium text-slate-500">
              {confidencePercent}% confidence
            </span>
          )}
          {hasFindings && (
            <Badge tone={workflowRun.discrepancy_detected ? 'rose' : 'emerald'}>
              {workflowRun.discrepancy_detected ? 'Discrepancy Detected' : 'Records Consistent'}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={handleAnalyze} disabled={analyzing}>
            <RefreshCw className={`h-3.5 w-3.5 ${analyzing ? 'animate-spin' : ''}`} />
            {analyzing ? 'Analyzing...' : analysis ? 'Re-analyze' : 'Run AI Analysis'}
          </Button>
          {hasAnyAiData && (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="rounded-lg border border-ai-200 bg-white p-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-700 cursor-pointer"
              title={collapsed ? 'Expand panel' : 'Collapse panel'}
            >
              {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="px-5 pb-3">
          <ErrorBanner message={error} />
        </div>
      )}

      {!hasAnyAiData && (
        <p className="border-t border-ai-200/70 px-5 py-3.5 text-xs text-slate-600">
          Run Gemini analysis to classify intent, inspect verified billing records with authorized
          tools, retrieve Knowledge Base citations, and draft a customer reply.
        </p>
      )}

      {hasAnyAiData && !collapsed && (
        <>
          {/* Horizontal tab bar */}
          <div className="flex flex-wrap items-center gap-1 border-y border-ai-200/70 bg-white/70 px-5 pt-2">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = effectiveTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition cursor-pointer ${
                    isActive
                      ? 'border-ai-600 text-ai-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                  {tab.badge && <Badge tone={tab.badgeTone}>{tab.badge}</Badge>}
                </button>
              )
            })}
          </div>

          {/* Active tab content */}
          <div className="p-5">
            {effectiveTab === 'draft' && pendingDraft && (
              <AiDraftReviewCard
                key={pendingDraft.id}
                draft={pendingDraft}
                onApprove={handleApproveDraft}
                onReject={handleRejectDraft}
                busy={draftBusy}
              />
            )}

            {effectiveTab === 'triage' && analysis && (
              <AiTriageSummaryCard
                analysis={analysis}
                onApplyTriage={handleApplyTriage}
                applying={applying}
              />
            )}

            {effectiveTab === 'investigation' && hasFindings && (
              <AiInvestigationFindingsCard workflowRun={workflowRun} />
            )}

            {effectiveTab === 'runs' && <AiExecutionHistoryList executions={executions} />}
          </div>
        </>
      )}
    </Card>
  )
}
