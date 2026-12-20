import { useState } from 'react'
import { RefreshCw, Sparkles } from 'lucide-react'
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
  const [analyzing, setAnalyzing] = useState(false)
  const [applying, setApplying] = useState(false)
  const [draftBusy, setDraftBusy] = useState(false)
  const [error, setError] = useState('')

  const analysis = ticket.latest_ai_analysis || null
  const pendingDraft = ticket.latest_pending_ai_draft || null
  const executions = ticket.agent_executions || []

  const handleAnalyze = async () => {
    setAnalyzing(true)
    setError('')
    try {
      await supportAiApi.triggerAnalysis(ticket.id)
      await onTicketUpdated()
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
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not reject draft.'))
    } finally {
      setDraftBusy(false)
    }
  }

  return (
    <Card className="space-y-4 border-ai-200 bg-ai-50/70 p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-ai-600">
          <Sparkles className="h-4 w-4" />
          <h2 className="text-sm font-semibold">AI Investigation Panel</h2>
        </div>

        <Button
          size="sm"
          variant="secondary"
          onClick={handleAnalyze}
          disabled={analyzing}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${analyzing ? 'animate-spin' : ''}`} />
          {analyzing ? 'Analyzing...' : analysis ? 'Re-analyze' : 'Run AI Analysis'}
        </Button>
      </div>

      <ErrorBanner message={error} />

      {!analysis && !pendingDraft && (
        <p className="text-xs leading-relaxed text-slate-600">
          Run Gemini analysis to classify intent, summarize this ticket, extract key references,
          and generate a suggested customer reply for review.
        </p>
      )}

      <AiTriageSummaryCard
        analysis={analysis}
        onApplyTriage={handleApplyTriage}
        applying={applying}
      />

      <AiInvestigationFindingsCard workflowRun={ticket.latest_workflow_run} />

      {pendingDraft && (
        <AiDraftReviewCard
          key={pendingDraft.id}
          draft={pendingDraft}
          onApprove={handleApproveDraft}
          onReject={handleRejectDraft}
          busy={draftBusy}
        />
      )}

      <AiExecutionHistoryList executions={executions} />
    </Card>
  )
}
