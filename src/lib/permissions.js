import { ROLES, SUPPORT_STAFF_ROLES } from './constants'

export function isSupportStaff(role, isPlatformAdmin = false) {
  return Boolean(isPlatformAdmin || SUPPORT_STAFF_ROLES.includes(role))
}

export function canManageCategories(role, isPlatformAdmin = false) {
  return Boolean(
    isPlatformAdmin || role === ROLES.SUPPORT_MANAGER || role === ROLES.COMPANY_ADMIN,
  )
}

export function canManageUsers(role, isPlatformAdmin = false) {
  return Boolean(isPlatformAdmin || role === ROLES.COMPANY_ADMIN)
}

export function defaultHomeRoute(role, isPlatformAdmin = false) {
  return isSupportStaff(role, isPlatformAdmin) ? '/support/tickets' : '/portal/tickets'
}
