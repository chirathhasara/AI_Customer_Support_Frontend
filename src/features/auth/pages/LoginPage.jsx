import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import Input from '../../../components/ui/Input'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import { getApiErrorMessage } from '../../../lib/formatters'
import { defaultHomeRoute } from '../../../lib/permissions'
import { useAuth } from '../context/useAuth'

const DEMO_ACCOUNTS = [
  { label: 'Customer', email: 'customer@acme.test' },
  { label: 'Support Agent', email: 'agent@acme.test' },
  { label: 'Company Admin', email: 'admin@acme.test' },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const data = await login({ email, password })
      navigate(defaultHomeRoute(data.active_role, data.user?.is_platform_admin), { replace: true })
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid email or password.'))
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail)
    setPassword('password')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Sign in to ClearTicket
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            AI-Assisted Customer Support &amp; Ticket Resolution Platform
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <ErrorBanner message={error} />

            <Input
              id="email"
              label="Email address"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
            />

            <Input
              id="password"
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Quick Demo Accounts (password: password)
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => fillDemo(account.email)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-brand-600 hover:text-brand-600 cursor-pointer"
                >
                  {account.label}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <p className="text-center text-sm text-slate-600">
          Need an account?{' '}
          <Link to="/register" className="font-medium text-brand-600 hover:text-brand-700">
            Register a company or customer account
          </Link>
        </p>
      </div>
    </div>
  )
}
