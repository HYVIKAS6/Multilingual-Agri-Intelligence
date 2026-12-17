const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data.detail) detail = data.detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }
  return res.json();
}

export const api = {
  dashboard: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v && v !== 'all')
    ).toString();
    return request(`/api/dashboard${qs ? `?${qs}` : ''}`);
  },
  dataset: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'all')
    ).toString();
    return request(`/api/dataset${qs ? `?${qs}` : ''}`);
  },
  languages: () => request('/api/languages'),
  domains: () => request('/api/domains'),
  statistics: () => request('/api/statistics'),
  models: () => request('/api/models'),
  evaluation: () => request('/api/evaluation'),
  predict: (question, model) =>
    request('/api/predict', {
      method: 'POST',
      body: JSON.stringify({ question, model }),
    }),
  exportUrl: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'all')
    ).toString();
    return `${API_BASE}/api/export${qs ? `?${qs}` : ''}`;
  },
};
