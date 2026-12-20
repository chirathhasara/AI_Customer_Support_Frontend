import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import { TICKET_PRIORITIES } from '../../../lib/constants'
import { getApiErrorMessage } from '../../../lib/formatters'
import { customerTicketsApi } from '../api/customerTicketsApi'
import AttachmentUploader from '../components/AttachmentUploader'

export default function NewTicketPage() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [priority, setPriority] = useState('medium')
  const [attachment, setAttachment] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    customerTicketsApi
      .listCategories()
      .then((cats) => setCategories(cats || []))
      .catch(() => {})
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const ticket = await customerTicketsApi.createTicket({
        subject,
        description,
        category_id: categoryId || null,
        priority,
        attachment,
      })
      navigate(`/portal/tickets/${ticket.id}`)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to create ticket.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/portal/tickets"
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Submit a Support Ticket</h1>
          <p className="text-sm text-slate-600">
            Describe your issue clearly and attach screenshots or receipts if helpful.
          </p>
        </div>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <ErrorBanner message={error} />

          <Input
            id="subject"
            label="Subject"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g., Paid for subscription but invoice still shows unpaid"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              id="category_id"
              label="Category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>

            <Select
              id="priority"
              label="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              {TICKET_PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="description" className="block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="description"
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include invoice numbers, error messages, or steps to reproduce..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            />
          </div>

          <AttachmentUploader file={attachment} onChange={setAttachment} />

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <Link to="/portal/tickets">
              <Button variant="secondary">Cancel</Button>
            </Link>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Ticket'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
