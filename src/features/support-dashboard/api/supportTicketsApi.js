import apiClient from '../../../api/client'
import { ENDPOINTS } from '../../../api/endpoints'

export const supportTicketsApi = {
  async listTickets(params = {}) {
    const { data } = await apiClient.get(ENDPOINTS.SUPPORT.TICKETS, { params })
    return data
  },

  async getTicket(id) {
    const { data } = await apiClient.get(ENDPOINTS.SUPPORT.TICKET_DETAIL(id))
    return data.data
  },

  async listAgents() {
    const { data } = await apiClient.get(ENDPOINTS.SUPPORT.AGENTS)
    return data.data
  },

  async listCategories() {
    const { data } = await apiClient.get(ENDPOINTS.CATEGORIES)
    return data.data
  },

  async assignTicket(id, assignedTo) {
    const { data } = await apiClient.post(ENDPOINTS.SUPPORT.ASSIGN(id), {
      assigned_to: assignedTo || null,
    })
    return data.data
  },

  async updatePriority(id, priority) {
    const { data } = await apiClient.patch(ENDPOINTS.SUPPORT.PRIORITY(id), { priority })
    return data.data
  },

  async updateStatus(id, status) {
    const { data } = await apiClient.patch(ENDPOINTS.SUPPORT.STATUS(id), { status })
    return data.data
  },

  async resolveTicket(id) {
    const { data } = await apiClient.post(ENDPOINTS.SUPPORT.RESOLVE(id))
    return data.data
  },

  async reply(id, { body, isInternal, attachment }) {
    const formData = new FormData()
    formData.append('body', body)
    formData.append('is_internal', isInternal ? '1' : '0')
    if (attachment) formData.append('attachment', attachment)

    const { data } = await apiClient.post(ENDPOINTS.SUPPORT.REPLY(id), formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.data
  },
}
