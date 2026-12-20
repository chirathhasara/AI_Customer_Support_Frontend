import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from '../components/layout/AppShell'
import ProtectedRoute from '../features/auth/components/ProtectedRoute'
import RoleGuard from '../features/auth/components/RoleGuard'
import { useAuth } from '../features/auth/context/useAuth'
import LoginPage from '../features/auth/pages/LoginPage'
import RegisterPage from '../features/auth/pages/RegisterPage'
import CustomerTicketDetailPage from '../features/customer-portal/pages/CustomerTicketDetailPage'
import MyTicketsPage from '../features/customer-portal/pages/MyTicketsPage'
import NewTicketPage from '../features/customer-portal/pages/NewTicketPage'
import SupportTicketDetailPage from '../features/support-dashboard/pages/SupportTicketDetailPage'
import TicketQueuePage from '../features/support-dashboard/pages/TicketQueuePage'
import KnowledgeBasePage from '../features/knowledge-base/pages/KnowledgeBasePage'
import AgentMonitoringPage from '../features/agent-monitoring/pages/AgentMonitoringPage'
import AuditLogsPage from '../features/admin/pages/AuditLogsPage'
import CategoriesPage from '../features/admin/pages/CategoriesPage'
import UsersAndRolesPage from '../features/admin/pages/UsersAndRolesPage'
import { ROLES, SUPPORT_STAFF_ROLES } from '../lib/constants'
import { defaultHomeRoute } from '../lib/permissions'

function HomeRedirect() {
  const { user, activeRole, isAuthenticated } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Navigate to={defaultHomeRoute(activeRole, user?.is_platform_admin)} replace />
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomeRedirect />} />

          {/* Customer Portal */}
          <Route path="/portal/tickets" element={<MyTicketsPage />} />
          <Route path="/portal/tickets/new" element={<NewTicketPage />} />
          <Route path="/portal/tickets/:id" element={<CustomerTicketDetailPage />} />

          {/* Support Dashboard */}
          <Route element={<RoleGuard allowedRoles={SUPPORT_STAFF_ROLES} />}>
            <Route path="/support/tickets" element={<TicketQueuePage />} />
            <Route path="/support/tickets/:id" element={<SupportTicketDetailPage />} />
            <Route path="/support/knowledge" element={<KnowledgeBasePage />} />
            <Route path="/support/monitoring" element={<AgentMonitoringPage />} />
          </Route>

          {/* Admin Console */}
          <Route
            element={
              <RoleGuard allowedRoles={[ROLES.SUPPORT_MANAGER, ROLES.COMPANY_ADMIN]} />
            }
          >
            <Route path="/admin/categories" element={<CategoriesPage />} />
          </Route>

          <Route element={<RoleGuard allowedRoles={[ROLES.COMPANY_ADMIN]} />}>
            <Route path="/admin/users" element={<UsersAndRolesPage />} />
            <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  )
}
