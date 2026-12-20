export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
    REGISTER_COMPANY: '/auth/register-company',
    REGISTER_CUSTOMER: '/auth/register-customer',
  },
  CATEGORIES: '/categories',
  TICKETS: {
    LIST: '/tickets',
    CREATE: '/tickets',
    DETAIL: (id) => `/tickets/${id}`,
    MESSAGES: (id) => `/tickets/${id}/messages`,
    ATTACHMENTS: (id) => `/tickets/${id}/attachments`,
    ATTACHMENT_DOWNLOAD: (ticketId, attachmentId) =>
      `/tickets/${ticketId}/attachments/${attachmentId}`,
    FEEDBACK: (id) => `/tickets/${id}/feedback`,
  },
  SUPPORT: {
    TICKETS: '/support/tickets',
    TICKET_DETAIL: (id) => `/support/tickets/${id}`,
    ASSIGN: (id) => `/support/tickets/${id}/assign`,
    PRIORITY: (id) => `/support/tickets/${id}/priority`,
    STATUS: (id) => `/support/tickets/${id}/status`,
    REPLY: (id) => `/support/tickets/${id}/reply`,
    RESOLVE: (id) => `/support/tickets/${id}/resolve`,
    AGENTS: '/support/agents',
  },
  ADMIN: {
    CATEGORIES: '/admin/categories',
    CATEGORY_DETAIL: (id) => `/admin/categories/${id}`,
    USERS: '/admin/users',
    USER_ROLE: (id) => `/admin/users/${id}/role`,
    AUDIT_LOGS: '/admin/audit-logs',
  },
}
