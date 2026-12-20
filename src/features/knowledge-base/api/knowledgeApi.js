import apiClient from '../../../api/client'
import { ENDPOINTS } from '../../../api/endpoints'

export const knowledgeApi = {
  async listDocuments() {
    const { data } = await apiClient.get(ENDPOINTS.KNOWLEDGE.DOCUMENTS)
    return data.data
  },

  async uploadDocument({ title, file }) {
    const formData = new FormData()
    if (title) formData.append('title', title)
    formData.append('file', file)

    const { data } = await apiClient.post(ENDPOINTS.KNOWLEDGE.DOCUMENTS, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.data
  },

  async updateDocument(id, payload) {
    const { data } = await apiClient.patch(ENDPOINTS.KNOWLEDGE.DOCUMENT_DETAIL(id), payload)
    return data.data
  },

  async reindexDocument(id) {
    const { data } = await apiClient.post(ENDPOINTS.KNOWLEDGE.REINDEX(id))
    return data.data
  },

  async deleteDocument(id) {
    await apiClient.delete(ENDPOINTS.KNOWLEDGE.DOCUMENT_DETAIL(id))
  },

  async search(query, topK = 4) {
    const { data } = await apiClient.post(ENDPOINTS.KNOWLEDGE.SEARCH, {
      query,
      top_k: topK,
    })
    return data
  },
}
