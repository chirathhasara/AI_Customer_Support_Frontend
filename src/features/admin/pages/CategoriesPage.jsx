import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import Input from '../../../components/ui/Input'
import Modal from '../../../components/ui/Modal'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import LoadingSpinner from '../../../components/feedback/LoadingSpinner'
import { getApiErrorMessage } from '../../../lib/formatters'
import { adminApi } from '../api/adminApi'

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    adminApi
      .listCategories()
      .then((data) => {
        if (!cancelled) setCategories(data || [])
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, 'Failed to load categories.'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const created = await adminApi.createCategory({ name, description })
      setCategories((prev) => [...prev, created])
      setName('')
      setDescription('')
      setModalOpen(false)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to create category.'))
    } finally {
      setSaving(false)
    }
  }

  const handleToggle = async (category) => {
    try {
      const updated = await adminApi.updateCategory(category.id, {
        is_active: !category.is_active,
      })
      setCategories((prev) => prev.map((c) => (c.id === category.id ? updated : c)))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update category.'))
    }
  }

  const handleDelete = async (category) => {
    try {
      await adminApi.deleteCategory(category.id)
      setCategories((prev) => prev.filter((c) => c.id !== category.id))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete category.'))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Ticket Categories</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Configure categories customers and AI agents use to classify requests.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : (
        <Card className="overflow-hidden">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="px-4 py-3.5 font-medium text-slate-900">{cat.name}</td>
                  <td className="px-4 py-3.5 text-slate-600">{cat.description || '—'}</td>
                  <td className="px-4 py-3.5">
                    <Badge tone={cat.is_active ? 'emerald' : 'slate'}>
                      {cat.is_active ? 'Active' : 'Disabled'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button variant="secondary" size="sm" onClick={() => handleToggle(cat)}>
                        {cat.is_active ? 'Disable' : 'Enable'}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(cat)}>
                        <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Ticket Category">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            id="cat-name"
            label="Category name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Refund Requests"
          />
          <Input
            id="cat-desc"
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short explanation for customers and agents"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
