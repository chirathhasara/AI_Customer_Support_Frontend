import { useEffect, useState } from 'react'
import { Plus, Send, Trash2, Webhook } from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import Input from '../../../components/ui/Input'
import Modal from '../../../components/ui/Modal'
import EmptyState from '../../../components/feedback/EmptyState'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import LoadingSpinner from '../../../components/feedback/LoadingSpinner'
import { formatDateTime, getApiErrorMessage } from '../../../lib/formatters'
import { adminApi } from '../api/adminApi'

const WEBHOOK_EVENTS = [
  'ticket.created',
  'ticket.replied',
  'ticket.escalated',
  'ticket.resolved',
]

export default function WebhooksPage() {
  const [webhooks, setWebhooks] = useState([])
  const [deliveries, setDeliveries] = useState([])
  const [selectedWebhook, setSelectedWebhook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    url: '',
    secret: '',
    events: ['ticket.created', 'ticket.escalated', 'ticket.resolved'],
  })

  useEffect(() => {
    let cancelled = false
    adminApi
      .listWebhooks()
      .then((data) => {
        if (!cancelled) setWebhooks(data || [])
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, 'Failed to load webhooks.'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const toggleEvent = (eventName) => {
    setForm((prev) => ({
      ...prev,
      events: prev.events.includes(eventName)
        ? prev.events.filter((e) => e !== eventName)
        : [...prev.events, eventName],
    }))
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const created = await adminApi.createWebhook({
        ...form,
        secret: form.secret.trim() || undefined,
      })
      setWebhooks((prev) => [created, ...prev])
      setForm({
        name: '',
        url: '',
        secret: '',
        events: ['ticket.created', 'ticket.escalated', 'ticket.resolved'],
      })
      setModalOpen(false)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to create webhook.'))
    }
  }

  const handleToggle = async (webhook) => {
    setBusyId(webhook.id)
    try {
      const updated = await adminApi.updateWebhook(webhook.id, {
        is_active: !webhook.is_active,
      })
      setWebhooks((prev) => prev.map((w) => (w.id === webhook.id ? updated : w)))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update webhook.'))
    } finally {
      setBusyId(null)
    }
  }

  const handleTest = async (webhook) => {
    setBusyId(webhook.id)
    setError('')
    try {
      const delivery = await adminApi.testWebhook(webhook.id)
      setSelectedWebhook(webhook)
      setDeliveries((prev) => [delivery, ...prev])
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to send test webhook.'))
    } finally {
      setBusyId(null)
    }
  }

  const handleViewDeliveries = async (webhook) => {
    setSelectedWebhook(webhook)
    try {
      const data = await adminApi.listWebhookDeliveries(webhook.id)
      setDeliveries(data || [])
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load webhook deliveries.'))
    }
  }

  const handleDelete = async (webhook) => {
    setBusyId(webhook.id)
    try {
      await adminApi.deleteWebhook(webhook.id)
      setWebhooks((prev) => prev.filter((w) => w.id !== webhook.id))
      if (selectedWebhook?.id === webhook.id) {
        setSelectedWebhook(null)
        setDeliveries([])
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete webhook.'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">CRM / ERP Webhooks</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Receive HMAC-SHA256 signed HTTP events when tickets are created, replied to, escalated,
            or resolved.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Webhook
        </Button>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading webhooks..." />
      ) : webhooks.length === 0 ? (
        <EmptyState
          title="No webhooks configured"
          description="Connect your CRM, ERP, or Slack endpoint to receive real-time ticket lifecycle events."
          action={<Button onClick={() => setModalOpen(true)}>Create your first webhook</Button>}
        />
      ) : (
        <div className="space-y-4">
          {webhooks.map((wh) => (
            <Card key={wh.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Webhook className="h-4 w-4 text-brand-600" />
                    <span className="font-semibold text-slate-900">{wh.name}</span>
                    <Badge tone={wh.is_active ? 'emerald' : 'slate'}>
                      {wh.is_active ? 'Active' : 'Disabled'}
                    </Badge>
                  </div>
                  <p className="font-mono text-xs text-slate-500">{wh.url}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {wh.events.map((ev) => (
                      <Badge key={ev} tone="indigo">
                        {ev}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={busyId === wh.id}
                    onClick={() => handleTest(wh)}
                  >
                    <Send className="h-3.5 w-3.5" />
                    Test
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleViewDeliveries(wh)}
                  >
                    Deliveries ({wh.deliveries_count ?? 0})
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={busyId === wh.id}
                    onClick={() => handleToggle(wh)}
                  >
                    {wh.is_active ? 'Disable' : 'Enable'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busyId === wh.id}
                    onClick={() => handleDelete(wh)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {selectedWebhook && (
        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Recent Deliveries — {selectedWebhook.name}
            </h2>
          </div>
          {deliveries.length === 0 ? (
            <p className="p-5 text-xs text-slate-500">No deliveries recorded yet.</p>
          ) : (
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Timestamp</th>
                  <th className="px-4 py-2.5">Event</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">HTTP</th>
                  <th className="px-4 py-2.5">Duration</th>
                  <th className="px-4 py-2.5">Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {deliveries.map((d) => (
                  <tr key={d.id}>
                    <td className="whitespace-nowrap px-4 py-2.5 text-slate-500">
                      {formatDateTime(d.created_at)}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-slate-800">{d.event}</td>
                    <td className="px-4 py-2.5">
                      <Badge tone={d.status === 'success' ? 'emerald' : 'rose'}>
                        {d.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-slate-600">
                      {d.response_status ?? '—'}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-slate-600">
                      {d.duration_ms !== null ? `${d.duration_ms}ms` : '—'}
                    </td>
                    <td className="px-4 py-2.5 text-rose-600">{d.error_message || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Outbound Webhook">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            id="wh-name"
            label="Integration name"
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="e.g., HubSpot CRM Sync"
          />
          <Input
            id="wh-url"
            label="Endpoint URL"
            type="url"
            required
            value={form.url}
            onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
            placeholder="https://example.com/webhooks/clearticket"
          />
          <Input
            id="wh-secret"
            label="Signing secret (optional — auto-generated if blank)"
            value={form.secret}
            onChange={(e) => setForm((p) => ({ ...p, secret: e.target.value }))}
            placeholder="whsec_..."
          />

          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">Subscribed events</p>
            <div className="grid grid-cols-2 gap-2">
              {WEBHOOK_EVENTS.map((ev) => (
                <label
                  key={ev}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={form.events.includes(ev)}
                    onChange={() => toggleEvent(ev)}
                  />
                  <span className="font-mono">{ev}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.events.length === 0}>
              Create Webhook
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
