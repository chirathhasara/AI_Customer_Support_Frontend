import axios from 'axios'

const TOKEN_KEY = 'support_auth_token'
const COMPANY_KEY = 'support_active_company_id'

export const tokenStorage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY),
  getCompanyId: () => localStorage.getItem(COMPANY_KEY),
  setCompanyId: (companyId) => {
    if (companyId) {
      localStorage.setItem(COMPANY_KEY, String(companyId))
    } else {
      localStorage.removeItem(COMPANY_KEY)
    }
  },
  clearAll: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(COMPANY_KEY)
  },
}

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1',
  headers: {
    Accept: 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.getToken()
  const companyId = tokenStorage.getCompanyId()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  if (companyId) {
    config.headers['X-Company-Id'] = companyId
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      tokenStorage.clearAll()
      window.dispatchEvent(new Event('auth:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export default apiClient
