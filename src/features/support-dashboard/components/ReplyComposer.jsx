import { useState } from 'react'
import { Lock, MessageSquare, Send } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import AttachmentUploader from '../../customer-portal/components/AttachmentUploader'

export default function ReplyComposer({ onSubmit, submitting }) {
  const [isInternal, setIsInternal] = useState(false)
  const [body, setBody] = useState('')
  const [attachment, setAttachment] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!body.trim()) return

    const ok = await onSubmit({
      body: body.trim(),
      isInternal,
      attachment,
    })

    if (ok) {
      setBody('')
      setAttachment(null)
    }
  }

  return (
    <Card className={`p-5 ${isInternal ? 'border-note-200 bg-note-50/70' : ''}`}>
      <div className="mb-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsInternal(false)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
            !isInternal
              ? 'bg-brand-600 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Public Reply
        </button>
        <button
          type="button"
          onClick={() => setIsInternal(true)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
            isInternal
              ? 'bg-amber-600 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Lock className="h-3.5 w-3.5" />
          Internal Staff Note
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          rows={4}
          required
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={
            isInternal
              ? 'Add a private note visible only to your support team...'
              : 'Write a response visible to the customer...'
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <AttachmentUploader file={attachment} onChange={setAttachment} id="support-attachment" />
          <Button type="submit" disabled={submitting}>
            <Send className="h-4 w-4" />
            {submitting
              ? 'Sending...'
              : isInternal
                ? 'Save Internal Note'
                : 'Send Public Reply'}
          </Button>
        </div>
      </form>
    </Card>
  )
}
