import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  BookOpen,
  ClipboardList,
  FolderKanban,
  Inbox,
  LogOut,
  PlusCircle,
  Settings,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Webhook,
} from 'lucide-react'
import Badge from '../ui/Badge'
import { formatRoleLabel } from '../../lib/formatters'
import {
  canManageCategories,
  canManageUsers,
  isSupportStaff,
} from '../../lib/permissions'
import { useAuth } from '../../features/auth/context/useAuth'

export default function AppShell() {
  const { user, activeCompany, activeRole, logout, switchCompany } = useAuth()
  const navigate = useNavigate()

  const staff = isSupportStaff(activeRole, user?.is_platform_admin)
  const manageCategories = canManageCategories(activeRole, user?.is_platform_admin)
  const manageUsers = canManageUsers(activeRole, user?.is_platform_admin)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-brand-50 text-brand-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">ClearTicket</p>
            <p className="truncate text-xs text-slate-500">
              {activeCompany?.name || 'Support Platform'}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {staff && (
            <div className="space-y-1">
              <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Support Desk
              </p>
              <NavLink to="/support/tickets" className={navLinkClass}>
                <Inbox className="h-4 w-4" />
                Ticket Queue
              </NavLink>
              <NavLink to="/support/knowledge" className={navLinkClass}>
                <BookOpen className="h-4 w-4" />
                Knowledge Base
              </NavLink>
              <NavLink to="/support/monitoring" className={navLinkClass}>
                <Activity className="h-4 w-4" />
                Agent Monitoring
              </NavLink>
            </div>
          )}

          <div className="space-y-1">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Customer Portal
            </p>
            <NavLink to="/portal/tickets" end className={navLinkClass}>
              <Ticket className="h-4 w-4" />
              My Tickets
            </NavLink>
            <NavLink to="/portal/tickets/new" className={navLinkClass}>
              <PlusCircle className="h-4 w-4" />
              New Ticket
            </NavLink>
          </div>

          {(manageCategories || manageUsers) && (
            <div className="space-y-1">
              <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Administration
              </p>
              {manageCategories && (
                <>
                  <NavLink to="/admin/analytics" className={navLinkClass}>
                    <BarChart3 className="h-4 w-4" />
                    Analytics
                  </NavLink>
                  <NavLink to="/admin/categories" className={navLinkClass}>
                    <FolderKanban className="h-4 w-4" />
                    Categories
                  </NavLink>
                </>
              )}
              {manageUsers && (
                <>
                  <NavLink to="/admin/users" className={navLinkClass}>
                    <Users className="h-4 w-4" />
                    Users &amp; Roles
                  </NavLink>
                  <NavLink to="/admin/webhooks" className={navLinkClass}>
                    <Webhook className="h-4 w-4" />
                    Webhooks
                  </NavLink>
                  <NavLink to="/admin/settings" className={navLinkClass}>
                    <Settings className="h-4 w-4" />
                    Settings
                  </NavLink>
                  <NavLink to="/admin/audit-logs" className={navLinkClass}>
                    <ClipboardList className="h-4 w-4" />
                    Audit Logs
                  </NavLink>
                </>
              )}
            </div>
          )}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            <Badge tone="indigo">
              <ShieldCheck className="h-3 w-3" />
              {formatRoleLabel(activeRole)}
            </Badge>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-slate-900 lg:hidden">ClearTicket</span>
            {user?.companies?.length > 1 && (
              <select
                value={activeCompany?.id || ''}
                onChange={(e) => switchCompany(Number(e.target.value))}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
              >
                {user.companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-3">
            {activeCompany?.slug && (
              <span className="hidden rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 sm:inline">
                Portal: {activeCompany.slug}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 lg:hidden cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
