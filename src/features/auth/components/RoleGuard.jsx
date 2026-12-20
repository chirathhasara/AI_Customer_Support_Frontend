import { Navigate, Outlet } from 'react-router-dom'
import { defaultHomeRoute } from '../../../lib/permissions'
import { useAuth } from '../context/useAuth'

export default function RoleGuard({ allowedRoles }) {
  const { user, activeRole } = useAuth()

  if (user?.is_platform_admin) {
    return <Outlet />
  }

  if (!activeRole || !allowedRoles.includes(activeRole)) {
    return <Navigate to={defaultHomeRoute(activeRole, user?.is_platform_admin)} replace />
  }

  return <Outlet />
}
