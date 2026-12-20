import { FileText, RefreshCw, Trash2 } from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import { formatDateTime, formatFileSize } from '../../../lib/formatters'

const STATUS_TONE = {
  indexed: 'emerald',
  processing: 'indigo',
  pending: 'amber',
  failed: 'rose',
  disabled: 'slate',
}

export default function DocumentListTable({
  documents = [],
  canManage = false,
  busyId = null,
  onToggleActive,
  onReindex,
  onDelete,
}) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Document</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Chunks</th>
              <th className="px-4 py-3">Version</th>
              <th className="px-4 py-3">Indexed</th>
              {canManage && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {documents.map((doc) => {
              const isBusy = busyId === doc.id
              return (
                <tr key={doc.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <div className="flex items-start gap-2.5">
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                      <div>
                        <p className="font-medium text-slate-900">{doc.title}</p>
                        <p className="text-xs text-slate-500">
                          {doc.original_name} • {formatFileSize(doc.file_size)}
                        </p>
                        {doc.error_message && (
                          <p className="mt-1 text-xs text-rose-600">{doc.error_message}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={STATUS_TONE[doc.status] || 'slate'}>{doc.status}</Badge>
                      {!doc.is_active && <Badge tone="slate">disabled</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-700">
                    {doc.chunk_count}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-600">v{doc.version}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                    {formatDateTime(doc.indexed_at || doc.created_at)}
                  </td>
                  {canManage && (
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => onToggleActive(doc)}
                        >
                          {doc.is_active ? 'Disable' : 'Enable'}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => onReindex(doc)}
                          title="Re-index document"
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => onDelete(doc)}
                          title="Delete document"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                        </Button>
                      </div>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
