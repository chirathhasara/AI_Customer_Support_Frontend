import { Download, Lock, Paperclip, Sparkles } from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import { formatDateTime, formatFileSize } from '../../../lib/formatters'
import { customerTicketsApi } from '../api/customerTicketsApi'

export default function TicketConversation({ ticketId, messages = [] }) {
  if (!messages.length) {
    return (
      <p className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
        No messages yet.
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {messages.map((message) => {
        const isInternal = Boolean(message.is_internal)
        const isAi = message.sender_type === 'ai_agent'
        const isAgent = message.sender_type === 'support_agent'

        let containerClasses = 'border-slate-200 bg-white'
        if (isInternal) {
          containerClasses = 'border-note-200 bg-note-50'
        } else if (isAi) {
          containerClasses = 'border-ai-200 bg-ai-50'
        } else if (isAgent) {
          containerClasses = 'border-brand-100 bg-brand-50/50'
        }

        return (
          <div key={message.id} className={`rounded-xl border p-4 ${containerClasses}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {message.sender?.name || (isAi ? 'AI Assistant' : 'System')}
                </span>
                {isInternal && (
                  <Badge tone="yellow">
                    <Lock className="h-3 w-3" />
                    Internal Note
                  </Badge>
                )}
                {isAi && (
                  <Badge tone="violet">
                    <Sparkles className="h-3 w-3" />
                    AI Assistant
                  </Badge>
                )}
                {!isInternal && isAgent && <Badge tone="indigo">Support Team</Badge>}
              </div>
              <span className="text-xs text-slate-500">{formatDateTime(message.created_at)}</span>
            </div>

            <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
              {message.body}
            </p>

            {message.attachments?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-200/70 pt-3">
                {message.attachments.map((att) => (
                  <button
                    key={att.id}
                    type="button"
                    onClick={() =>
                      customerTicketsApi.downloadAttachment(ticketId, att.id, att.original_name)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-600 hover:text-brand-600 cursor-pointer"
                  >
                    <Paperclip className="h-3.5 w-3.5 text-slate-400" />
                    <span>{att.original_name}</span>
                    <span className="text-slate-400">({formatFileSize(att.file_size)})</span>
                    <Download className="h-3 w-3" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
