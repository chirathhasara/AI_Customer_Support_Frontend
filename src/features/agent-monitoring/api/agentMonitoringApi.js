import apiClient from '../../../api/client'
import { ENDPOINTS } from '../../../api/endpoints'

export const agentMonitoringApi = {
  async listWorkflowRuns(params = {}) {
    const { data } = await apiClient.get(ENDPOINTS.MONITORING.WORKFLOW_RUNS, { params })
    return data
  },

  async retryWorkflowRun(runId) {
    const { data } = await apiClient.post(ENDPOINTS.MONITORING.RETRY_RUN(runId))
    return data.workflow_run
  },

  async resolveEscalation(escalationId) {
    const { data } = await apiClient.patch(ENDPOINTS.SUPPORT.ESCALATION_RESOLVE(escalationId))
    return data.data
  },
}
