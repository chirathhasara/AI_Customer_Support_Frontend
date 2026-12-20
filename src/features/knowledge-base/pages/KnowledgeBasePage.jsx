import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/feedback/EmptyState'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import LoadingSpinner from '../../../components/feedback/LoadingSpinner'
import { getApiErrorMessage } from '../../../lib/formatters'
import { canManageCategories } from '../../../lib/permissions'
import { useAuth } from '../../auth/context/useAuth'
import { knowledgeApi } from '../api/knowledgeApi'
import DocumentListTable from '../components/DocumentListTable'
import DocumentUploadModal from '../components/DocumentUploadModal'
import KnowledgeSearchTester from '../components/KnowledgeSearchTester'

export default function KnowledgeBasePage() {
  const { user, activeRole } = useAuth()
  const canManage = canManageCategories(activeRole, user?.is_platform_admin)

  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [uploadOpen, setUploadOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    knowledgeApi
      .listDocuments()
      .then((data) => {
        if (!cancelled) setDocuments(data || [])
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, 'Failed to load knowledge documents.'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handleUpload = async (payload) => {
    const created = await knowledgeApi.uploadDocument(payload)
    setDocuments((prev) => [created, ...prev])
  }

  const handleToggleActive = async (doc) => {
    setBusyId(doc.id)
    setError('')
    try {
      const updated = await knowledgeApi.updateDocument(doc.id, { is_active: !doc.is_active })
      setDocuments((prev) => prev.map((d) => (d.id === doc.id ? updated : d)))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update document status.'))
    } finally {
      setBusyId(null)
    }
  }

  const handleReindex = async (doc) => {
    setBusyId(doc.id)
    setError('')
    try {
      const updated = await knowledgeApi.reindexDocument(doc.id)
      setDocuments((prev) => prev.map((d) => (d.id === doc.id ? updated : d)))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to re-index document.'))
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (doc) => {
    setBusyId(doc.id)
    setError('')
    try {
      await knowledgeApi.deleteDocument(doc.id)
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete document.'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Knowledge Base (RAG)</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Upload company documentation so Gemini grounds support draft replies with citations.
          </p>
        </div>
        {canManage && (
          <Button onClick={() => setUploadOpen(true)}>
            <Plus className="h-4 w-4" />
            Upload Document
          </Button>
        )}
      </div>

      <ErrorBanner message={error} />

      <KnowledgeSearchTester />

      {loading ? (
        <LoadingSpinner label="Loading knowledge base..." />
      ) : documents.length === 0 ? (
        <EmptyState
          title="No knowledge documents yet"
          description="Upload PDF, DOCX, TXT, or Markdown guides to ground AI responses in your company docs."
          action={
            canManage ? (
              <Button onClick={() => setUploadOpen(true)}>Upload your first document</Button>
            ) : null
          }
        />
      ) : (
        <DocumentListTable
          documents={documents}
          canManage={canManage}
          busyId={busyId}
          onToggleActive={handleToggleActive}
          onReindex={handleReindex}
          onDelete={handleDelete}
        />
      )}

      <DocumentUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUpload={handleUpload}
      />
    </div>
  )
}
