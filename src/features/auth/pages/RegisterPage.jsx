import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Building2, Sparkles, User } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import Input from '../../../components/ui/Input'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import { getApiErrorMessage } from '../../../lib/formatters'
import { defaultHomeRoute } from '../../../lib/permissions'
import { useAuth } from '../context/useAuth'

export default function RegisterPage() {
  const { registerCompany, registerCustomer } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState('company')
  const [form, setForm] = useState({
    company_name: '',
    company_slug: '',
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const data =
        mode === 'company'
          ? await registerCompany({
              company_name: form.company_name,
              company_slug: form.company_slug || undefined,
              name: form.name,
              email: form.email,
              password: form.password,
              password_confirmation: form.password_confirmation,
            })
          : await registerCustomer({
              company_slug: form.company_slug,
              name: form.name,
              email: form.email,
              password: form.password,
              password_confirmation: form.password_confirmation,
            })

      navigate(defaultHomeRoute(data.active_role, data.user?.is_platform_admin), { replace: true })
    } catch (err) {
      setError(getApiErrorMessage(err, 'Registration failed.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Set up a new SaaS support workspace or join an existing portal
          </p>
        </div>

        <Card className="p-6">
          <div className="mb-5 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('company')}
              className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition cursor-pointer ${
                mode === 'company'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              New Company
            </button>
            <button
              type="button"
              onClick={() => setMode('customer')}
              className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition cursor-pointer ${
                mode === 'customer'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Customer Portal
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <ErrorBanner message={error} />

            {mode === 'company' ? (
              <>
                <Input
                  id="company_name"
                  label="Company name"
                  required
                  value={form.company_name}
                  onChange={handleChange('company_name')}
                  placeholder="Acme Cloud ERP"
                />
                <Input
                  id="company_slug"
                  label="Portal slug (optional)"
                  value={form.company_slug}
                  onChange={handleChange('company_slug')}
                  placeholder="acme-erp"
                />
              </>
            ) : (
              <Input
                id="company_slug"
                label="Company portal slug"
                required
                value={form.company_slug}
                onChange={handleChange('company_slug')}
                placeholder="acme-erp"
              />
            )}

            <Input
              id="name"
              label="Full name"
              required
              value={form.name}
              onChange={handleChange('name')}
              placeholder="Alex Rivera"
            />

            <Input
              id="email"
              label="Email address"
              type="email"
              required
              value={form.email}
              onChange={handleChange('email')}
              placeholder="alex@example.com"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="password"
                label="Password"
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={handleChange('password')}
              />
              <Input
                id="password_confirmation"
                label="Confirm password"
                type="password"
                required
                minLength={8}
                value={form.password_confirmation}
                onChange={handleChange('password_confirmation')}
              />
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting
                ? 'Creating account...'
                : mode === 'company'
                  ? 'Create Company Workspace'
                  : 'Create Customer Account'}
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
