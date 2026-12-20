import apiClient from '../../../api/client'
import { ENDPOINTS } from '../../../api/endpoints'

export const adminApi = {
  async listCategories() {
    const { data } = await apiClient.get(ENDPOINTS.CATEGORIES)
    return data.data
  },

  async createCategory(payload) {
    const { data } = await apiClient.post(ENDPOINTS.ADMIN.CATEGORIES, payload)
    return data.data
  },

  async updateCategory(id, payload) {
    const { data } = await apiClient.patch(ENDPOINTS.ADMIN.CATEGORY_DETAIL(id), payload)
    return data.data
  },

  async deleteCategory(id) {
    await apiClient.delete(ENDPOINTS.ADMIN.CATEGORY_DETAIL(id))
  },

  async listUsers() {
    const { data } = await apiClient.get(ENDPOINTS.ADMIN.USERS)
    return data.data
  },

  async createUser(payload) {
    const { data } = await apiClient.post(ENDPOINTS.ADMIN.USERS, payload)
    return data.data
  },

  async updateUserRole(userId, role) {
    const { data } = await apiClient.patch(ENDPOINTS.ADMIN.USER_ROLE(userId), { role })
    return data.data
  },

  async listAuditLogs(params = {}) {
    const { data } = await apiClient.get(ENDPOINTS.ADMIN.AUDIT_LOGS, { params })
    return data
  },
}
