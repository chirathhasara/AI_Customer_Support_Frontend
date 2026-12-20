import apiClient from '../../../api/client'
import { ENDPOINTS } from '../../../api/endpoints'

export const authApi = {
  async login(payload) {
    const { data } = await apiClient.post(ENDPOINTS.AUTH.LOGIN, payload)
    return data
  },

  async registerCompany(payload) {
    const { data } = await apiClient.post(ENDPOINTS.AUTH.REGISTER_COMPANY, payload)
    return data
  },

  async registerCustomer(payload) {
    const { data } = await apiClient.post(ENDPOINTS.AUTH.REGISTER_CUSTOMER, payload)
    return data
  },

  async me() {
    const { data } = await apiClient.get(ENDPOINTS.AUTH.ME)
    return data
  },

  async logout() {
    await apiClient.post(ENDPOINTS.AUTH.LOGOUT)
  },
}
