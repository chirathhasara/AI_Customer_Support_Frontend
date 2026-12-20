export const ROLES = {
  CUSTOMER: 'customer',
  SUPPORT_AGENT: 'support_agent',
  SUPPORT_MANAGER: 'support_manager',
  COMPANY_ADMIN: 'company_admin',
}

export const SUPPORT_STAFF_ROLES = [
  ROLES.SUPPORT_AGENT,
  ROLES.SUPPORT_MANAGER,
  ROLES.COMPANY_ADMIN,
]

export const TICKET_STATUSES = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'waiting_customer', label: 'Waiting on Customer' },
  { value: 'escalated', label: 'Escalated' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
]

export const TICKET_PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

export const ROLE_OPTIONS = [
  { value: 'customer', label: 'Customer' },
  { value: 'support_agent', label: 'Support Agent' },
  { value: 'support_manager', label: 'Support Manager' },
  { value: 'company_admin', label: 'Company Admin' },
]
