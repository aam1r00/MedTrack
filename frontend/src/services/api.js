const API_BASE_URL = '/api';

async function fetchAPI(endpoint, options = {}) {
  try {
    const token = localStorage.getItem('medtrack_token');
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers
    };

    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'API request failed' }));
      throw new Error(err.detail || 'Server error');
    }

    return await res.json();
  } catch (error) {
    console.error(`[MedTrack API Error] ${endpoint}: ${error.message}`);
    throw error;
  }
}

export const api = {
  login: (credentials) => fetchAPI('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  getPresetUsers: () => fetchAPI('/auth/preset-users'),
  getMedicines: () => fetchAPI('/inventory/medicines'),
  getBatches: (params = '') => fetchAPI(`/inventory/batches${params ? '?' + params : ''}`),
  addBatch: (batchData) => fetchAPI('/inventory/batches', { method: 'POST', body: JSON.stringify(batchData) }),
  decreaseBatch: (batchId, quantity) => fetchAPI(`/inventory/batches/${batchId}/decrease`, { method: 'POST', body: JSON.stringify({ quantity }) }),
  getExpiryAlerts: (facilityId = '') => fetchAPI(`/inventory/alerts${facilityId ? '?facility_id=' + facilityId : ''}`),
  getRedistributionRequests: (params = '') => fetchAPI(`/redistribution/requests${params ? '?' + params : ''}`),
  triggerMatching: () => fetchAPI('/redistribution/trigger', { method: 'POST' }),
  manualTransfer: (data) => fetchAPI('/redistribution/manual-transfer', { method: 'POST', body: JSON.stringify(data) }),
  createRequest: (data) => fetchAPI('/redistribution/create-request', { method: 'POST', body: JSON.stringify(data) }),
  updateRequestStatus: (id, action) => fetchAPI(`/redistribution/requests/${id}/action?action=${action}`, { method: 'POST' }),
  getDistrictSummary: (district = 'New Delhi') => fetchAPI(`/dashboard/district-summary?district=${district}`),
  getForecasting: (facilityId = '') => fetchAPI(`/forecasting/recommendations${facilityId ? '?facility_id=' + facilityId : ''}`),
  getAuditLogs: (district = 'New Delhi') => fetchAPI(`/communication/audit-logs?district=${district}`),
  getMessages: (district = 'New Delhi') => fetchAPI(`/communication/messages?district=${district}`),
  postMessage: (messageData) => fetchAPI('/communication/messages', { method: 'POST', body: JSON.stringify(messageData) }),
  getDistrictNetwork: (district = 'New Delhi') => fetchAPI(`/inventory/district-network?district=${district}`)
};
