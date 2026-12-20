import { Paperclip, X } from 'lucide-react'
import { formatFileSize } from '../../../lib/formatters'

export default function AttachmentUploader({ file, onChange, id = 'attachment' }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label
        htmlFor={id}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
      >
        <Paperclip className="h-3.5 w-3.5" />
        Attach file
      </label>
      <input
        id={id}
        type="file"
        className="hidden"
        accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,.txt,.csv,.doc,.docx"
        onChange={(e) => onChange(e.target.files?.[0] || null)}
      />

      {file && (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
          <span className="max-w-[200px] truncate">{file.name}</span>
          <span className="text-slate-400">({formatFileSize(file.size)})</span>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      )}
    </div>
  )
}
