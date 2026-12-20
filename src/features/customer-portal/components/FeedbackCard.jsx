import { useState } from 'react'
import { Star } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import { getApiErrorMessage } from '../../../lib/formatters'
import { customerTicketsApi } from '../api/customerTicketsApi'

export default function FeedbackCard({ ticketId, existingFeedback, onSubmitted }) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (existingFeedback) {
    return (
      <Card className="border-emerald-200 bg-emerald-50/40 p-5">
        <h3 className="text-sm font-semibold text-slate-900">Thank you for your feedback</h3>
        <div className="mt-2 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-4 w-4 ${
                star <= existingFeedback.rating
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-slate-300'
              }`}
            />
          ))}
        </div>
        {existingFeedback.comment && (
          <p className="mt-2 text-sm text-slate-700">{existingFeedback.comment}</p>
        )}
      </Card>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const feedback = await customerTicketsApi.submitFeedback(ticketId, {
        rating,
        comment: comment.trim() || null,
      })
      onSubmitted(feedback)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not submit feedback.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className="p-5">
      <h3 className="text-sm font-semibold text-slate-900">How was our support?</h3>
      <p className="mt-0.5 text-xs text-slate-500">
        Rate your resolution experience on this ticket.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <ErrorBanner message={error} />

        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className="rounded p-1 hover:bg-slate-100 cursor-pointer"
            >
              <Star
                className={`h-5 w-5 ${
                  star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                }`}
              />
            </button>
          ))}
        </div>

        <textarea
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Optional comment..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
        />

        <Button type="submit" size="sm" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit Feedback'}
        </Button>
      </form>
    </Card>
  )
}
