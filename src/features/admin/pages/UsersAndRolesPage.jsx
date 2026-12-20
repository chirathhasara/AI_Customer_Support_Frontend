import { useEffect, useState } from 'react'
import { UserPlus } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import Input from '../../../components/ui/Input'
import Modal from '../../../components/ui/Modal'
import Select from '../../../components/ui/Select'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import LoadingSpinner from '../../../components/feedback/LoadingSpinner'
import { ROLE_OPTIONS } from '../../../lib/constants'
import { getApiErrorMessage } from '../../../lib/formatters'
import { adminApi } from '../api/adminApi'

export default function UsersAndRolesPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'support_agent',
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    adminApi
      .listUsers()
      .then((data) => setUsers(data || []))
      .catch((err) => setError(getApiErrorMessage(err, 'Failed to load company users.')))
      .finally(() => setLoading(false))
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const created = await adminApi.createUser(form)
      setUsers((prev) => [...prev, created])
      setForm({ name: '', email: '', password: '', role: 'support_agent' })
      setModalOpen(false)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to add user.'))
    } finally {
      setSaving(false)
    }
  }

  const handleRoleChange = async (userId, newRole) => {
    setError('')
    try {
      const updated = await adminApi.updateUserRole(userId, newRole)
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update role.'))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Users &amp; Roles</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Manage support agents, managers, administrators, and customer accounts.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <UserPlus className="h-4 w-4" />
          Add User
        </Button>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading team members..." />
      ) : (
        <Card className="overflow-hidden">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {users.map((member) => (
                <tr key={member.id}>
                  <td className="px-4 py-3.5 font-medium text-slate-900">{member.name}</td>
                  <td className="px-4 py-3.5 text-slate-600">{member.email}</td>
                  <td className="px-4 py-3.5">
                    <select
                      value={member.role || 'customer'}
                      onChange={(e) => handleRoleChange(member.id, e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-brand-600 focus:outline-none"
                    >
                      {ROLE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Company User">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            id="user-name"
            label="Full name"
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <Input
            id="user-email"
            label="Email address"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          />
          <Input
            id="user-password"
            label="Temporary password"
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          />
          <Select
            id="user-role"
            label="Role"
            value={form.role}
            onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Adding...' : 'Add User'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
