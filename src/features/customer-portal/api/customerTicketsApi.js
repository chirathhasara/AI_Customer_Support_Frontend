import apiClient from '../../../api/client'
import { ENDPOINTS } from '../../../api/endpoints'

export const customerTicketsApi = {
  async listCategories() {
    const { data } = await apiClient.get(ENDPOINTS.CATEGORIES, {
      params: { active_only: 1 },
    })
    return data.data
  },

  async listTickets(params = {}) {
    const { data } = await apiClient.get(ENDPOINTS.TICKETS.LIST, { params })
    return data
  },

  async createTicket({ subject, description, category_id, priority, attachment }) {
    const formData = new FormData()
    formData.append('subject', subject)
    formData.append('description', description)
    if (category_id) formData.append('category_id', String(category_id))
    if (priority) formData.append('priority', priority)
    if (attachment) formData.append('attachment', attachment)

    const { data } = await apiClient.post(ENDPOINTS.TICKETS.CREATE, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.data
  },

  async getTicket(id) {
    const { data } = await apiClient.get(ENDPOINTS.TICKETS.DETAIL(id))
    return data.data
  },

  async postMessage(ticketId, { body, attachment }) {
    const formData = new FormData()
    formData.append('body', body)
    if (attachment) formData.append('attachment', attachment)

    const { data } = await apiClient.post(ENDPOINTS.TICKETS.MESSAGES(ticketId), formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.data
  },

  async downloadAttachment(ticketId, attachmentId, originalName) {
    const response = await apiClient.get(
      ENDPOINTS.TICKETS.ATTACHMENT_DOWNLOAD(ticketId, attachmentId),
      { responseType: 'blob' },
    )
    const url = window.URL.createObjectURL(response.data)
    const link = document.createElement('a')
    link.href = url
    link.download = originalName || 'attachment'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  },

  async submitFeedback(ticketId, payload) {
    const { data } = await apiClient.post(ENDPOINTS.TICKETS.FEEDBACK(ticketId), payload)
    return data.data
  },
}
