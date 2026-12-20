import { useEffect, useState } from 'react'
import { CheckCircle2, Save } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import LoadingSpinner from '../../../components/feedback/LoadingSpinner'
import { getApiErrorMessage } from '../../../lib/formatters'
import { adminApi } from '../api/adminApi'

export default function CompanySettingsPage() {
  const [form, setForm] = useState({
    auto_analyze_tickets: true,
    auto_send_safe_replies: false,
    auto_send_min_confidence: 0.85,
    auto_send_require_citation: true,
    default_ai_model: 'gemini-3.5-flash',
    escalation_confidence_threshold: 0.7,
    email_notifications_enabled: true,
    monthly_ai_token_limit: '',
  })
  const [usage, setUsage] = useState({ monthly_tokens_used: 0, monthly_ai_token_limit: null })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    adminApi
      .getSettings()
      .then((res) => {
        if (!cancelled) {
          const s = res.data
          setForm({
            auto_analyze_tickets: Boolean(s.auto_analyze_tickets),
            auto_send_safe_replies: Boolean(s.auto_send_safe_replies),
            auto_send_min_confidence: s.auto_send_min_confidence ?? 0.85,
            auto_send_require_citation: s.auto_send_require_citation ?? true,
            default_ai_model: s.default_ai_model || 'gemini-3.5-flash',
            escalation_confidence_threshold: s.escalation_confidence_threshold ?? 0.7,
            email_notifications_enabled: Boolean(s.email_notifications_enabled),
            monthly_ai_token_limit:
              s.monthly_ai_token_limit !== null ? String(s.monthly_ai_token_limit) : '',
          })
          if (res.usage) setUsage(res.usage)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, 'Failed to load company settings.'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    setError('')

    try {
      const res = await adminApi.updateSettings({
        auto_analyze_tickets: form.auto_analyze_tickets,
        auto_send_safe_replies: form.auto_send_safe_replies,
        auto_send_min_confidence: Number(form.auto_send_min_confidence),
        auto_send_require_citation: form.auto_send_require_citation,
        default_ai_model: form.default_ai_model,
        escalation_confidence_threshold: Number(form.escalation_confidence_threshold),
        email_notifications_enabled: form.email_notifications_enabled,
        monthly_ai_token_limit:
          form.monthly_ai_token_limit.trim() === '' ? null : Number(form.monthly_ai_token_limit),
      })
      if (res.usage) setUsage(res.usage)
      setSaved(true)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save settings.'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner label="Loading company settings..." />

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Company Settings</h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Configure Gemini AI behavior, escalation thresholds, token budgets, and email notifications.
        </p>
      </div>

      <ErrorBanner message={error} />

      {saved && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          Settings saved successfully.
        </div>
      )}

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-sm font-medium text-slate-900">Auto-analyze new tickets</p>
              <p className="text-xs text-slate-500">
                Automatically queue multi-agent Gemini triage when customers submit a ticket.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.auto_analyze_tickets}
              onChange={(e) =>
                setForm((p) => ({ ...p, auto_analyze_tickets: e.target.checked }))
              }
              className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600"
            />
          </div>

          <div className="space-y-4 rounded-xl border border-ai-200 bg-ai-50/50 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-ai-600">Smart Auto-Reply (Autonomous Mode)</p>
                <p className="text-xs text-slate-600">
                  Automatically send AI replies to customers on safe, routine tickets. Sensitive,
                  escalated, or low-confidence tickets still require human approval.
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.auto_send_safe_replies}
                onChange={(e) =>
                  setForm((p) => ({ ...p, auto_send_safe_replies: e.target.checked }))
                }
                className="mt-1 h-4 w-4 rounded border-slate-300 text-ai-600"
              />
            </div>

            {form.auto_send_safe_replies && (
              <div className="space-y-3 border-t border-ai-200/70 pt-3">
                <div className="space-y-1">
                  <label
                    htmlFor="auto_send_min_confidence"
                    className="flex items-center justify-between text-xs font-medium text-slate-700"
                  >
                    <span>Minimum confidence for auto-send</span>
                    <span className="font-mono text-ai-600">
                      {Math.round(Number(form.auto_send_min_confidence) * 100)}%
                    </span>
                  </label>
                  <input
                    id="auto_send_min_confidence"
                    type="range"
                    min="0.60"
                    max="0.95"
                    step="0.05"
                    value={form.auto_send_min_confidence}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        auto_send_min_confidence: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-ai-600"
                  />
                </div>

                <label className="flex items-center justify-between gap-3 text-xs text-slate-700 cursor-pointer">
                  <span>Require at least one Knowledge Base citation before auto-sending</span>
                  <input
                    type="checkbox"
                    checked={form.auto_send_require_citation}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, auto_send_require_citation: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-ai-600"
                  />
                </label>
              </div>
            )}
          </div>

          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-sm font-medium text-slate-900">Email notifications</p>
              <p className="text-xs text-slate-500">
                Send queued emails on ticket creation, support replies, resolutions, and escalations.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.email_notifications_enabled}
              onChange={(e) =>
                setForm((p) => ({ ...p, email_notifications_enabled: e.target.checked }))
              }
              className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600"
            />
          </div>

          <Select
            id="default_ai_model"
            label="Default Gemini model"
            value={form.default_ai_model}
            onChange={(e) => setForm((p) => ({ ...p, default_ai_model: e.target.value }))}
          >
            <option value="gemini-3.5-flash">gemini-3.5-flash (Fast &amp; Balanced — Recommended)</option>
            <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Fastest &amp; Lowest Cost)</option>
            <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Deeper Reasoning)</option>
          </Select>

          <div className="space-y-1.5">
            <label
              htmlFor="escalation_threshold"
              className="flex items-center justify-between text-sm font-medium text-slate-700"
            >
              <span>Escalation confidence threshold</span>
              <span className="font-mono text-xs text-brand-600">
                {Math.round(Number(form.escalation_confidence_threshold) * 100)}%
              </span>
            </label>
            <input
              id="escalation_threshold"
              type="range"
              min="0.10"
              max="0.95"
              step="0.05"
              value={form.escalation_confidence_threshold}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  escalation_confidence_threshold: Number(e.target.value),
                }))
              }
              className="w-full accent-brand-600"
            />
            <p className="text-xs text-slate-500">
              Tickets with AI confidence below this threshold are automatically escalated.
            </p>
          </div>

          <div className="space-y-1.5">
            <Input
              id="monthly_ai_token_limit"
              label="Monthly AI token limit (optional)"
              type="number"
              min="1000"
              step="1000"
              value={form.monthly_ai_token_limit}
              onChange={(e) =>
                setForm((p) => ({ ...p, monthly_ai_token_limit: e.target.value }))
              }
              placeholder="Leave blank for unlimited"
            />
            <p className="text-xs text-slate-500">
              Current month usage:{' '}
              <span className="font-mono font-semibold text-slate-700">
                {usage.monthly_tokens_used.toLocaleString()} tokens
              </span>
            </p>
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
