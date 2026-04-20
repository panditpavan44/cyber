const API_BASE = '/api'

async function fetchApi(endpoint) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
    })
    if (!response.ok) throw new Error(`API error: ${response.status}`)
    return await response.json()
  } catch (error) {
    console.error(`API call failed: ${endpoint}`, error)
    throw error
  }
}

const api = {
  getHealth: () => fetchApi('/health'),
  getStats: () => fetchApi('/stats'),
  getThreats: (limit = 50, severity = null) => {
    let url = `/threats?limit=${limit}`
    if (severity && severity !== 'all') url += `&severity=${severity}`
    return fetchApi(url)
  },
  getFlows: (limit = 100) => fetchApi(`/flows?limit=${limit}`),
  getAlerts: (limit = 50) => fetchApi(`/alerts?limit=${limit}`),
  getModelPerformance: () => fetchApi('/model/performance'),
  getShapExplanation: (flowId) => {
    let url = '/shap/explain'
    if (flowId) url += `?flow_id=${flowId}`
    return fetchApi(url)
  },
  getTimeline: (minutes = 30) => fetchApi(`/flow/timeline?minutes=${minutes}`),
  postWebsiteScan: async (url) => {
      const response = await fetch(`${API_BASE}/scan/website`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ url })
      });
      if (!response.ok) throw new Error(`API error: ${response.status}`)
      return await response.json()
  },
  getWebsiteScanResults: async (hostname) => {
    const res = await fetch(`${API_BASE}/scan/website/results/${hostname}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    if (!res.ok) throw new Error('Failed to fetch website scan results')
    return res.json()
  },

  postSystemScan: async () => {
    const res = await fetch(`${API_BASE}/scan/system`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    if (!res.ok) throw new Error('Failed to execute system scan')
    return res.json()
  },

  uploadPcap: async (formData) => {
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_BASE}/pcap/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
        // Do not set Content-Type, browser will set it with boundary for FormData
      },
      body: formData
    })
    
    if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Upload failed')
    }
    
    return res.json()
  },

  // New endpoints
  getThreatTrends: () => fetchApi('/threats/trends'),

  postAppScan: async () => {
    const res = await fetch(`${API_BASE}/scan/apps`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    if (!res.ok) throw new Error('Failed to execute app scan')
    return res.json()
  }
}

export default api