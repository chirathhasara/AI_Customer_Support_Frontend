import apiClient from '../../../api/client'
import { ENDPOINTS } from '../../../api/endpoints'

export const supportAiApi = {
  async triggerAnalysis(ticketId) {
    const { data } = await apiClient.post(ENDPOINTS.SUPPORT.AI_ANALYZE(ticketId))
    return data
  },

  async applyTriage(ticketId, payload) {
    const { data } = await apiClient.post(ENDPOINTS.SUPPORT.AI_APPLY_TRIAGE(ticketId), payload)
    return data.data
  },

  async approveDraft(ticketId, draftId, body) {
    const { data } = await apiClient.post(ENDPOINTS.SUPPORT.AI_DRAFT_APPROVE(ticketId, draftId), {
      body,
    })
    return data
  },

  async rejectDraft(ticketId, draftId) {
    const { data } = await apiClient.post(ENDPOINTS.SUPPORT.AI_DRAFT_REJECT(ticketId, draftId))
    return data.data
  },
}
