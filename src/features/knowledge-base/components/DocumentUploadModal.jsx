import { useState } from 'react'
import { FileUp } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Modal from '../../../components/ui/Modal'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import { formatFileSize, getApiErrorMessage } from '../../../lib/formatters'

export default function DocumentUploadModal({ open, onClose, onUpload }) {
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) {
      setError('Please select a PDF, DOCX, TXT, or MD file.')
      return
    }

    setUploading(true)
    setError('')
    try {
      await onUpload({ title: title.trim() || undefined, file })
      setTitle('')
      setFile(null)
      onClose()
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to upload knowledge document.'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Upload Knowledge Base Document">
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorBanner message={error} />

        <Input
          id="doc-title"
          label="Document title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Payment Reconciliation Guide"
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-slate-700">Document file</label>
          <label
            htmlFor="kb-file"
            className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center hover:border-brand-600 cursor-pointer"
          >
            <FileUp className="h-6 w-6 text-slate-400" />
            <span className="mt-2 text-sm font-medium text-slate-700">
              {file ? file.name : 'Click to select a PDF, DOCX, TXT, or MD file'}
            </span>
            <span className="mt-1 text-xs text-slate-500">
              {file ? formatFileSize(file.size) : 'Max 20 MB — text will be chunked and embedded via Gemini'}
            </span>
          </label>
          <input
            id="kb-file"
            type="file"
            accept=".pdf,.txt,.md,.docx,.csv"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={uploading}>
            Cancel
          </Button>
          <Button type="submit" disabled={uploading || !file}>
            {uploading ? 'Uploading & Indexing...' : 'Upload & Index'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
