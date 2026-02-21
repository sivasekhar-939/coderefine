import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 90000, // 90s — LLM can be slow
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
apiClient.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
)

// Response interceptor — normalize errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.detail ||
      error?.response?.data?.error ||
      error?.message ||
      'An unexpected error occurred'
    return Promise.reject(new Error(message))
  }
)

export const analyzeCode = async ({ code, language, github_url, filename }) => {
  const response = await apiClient.post('/analyze', { code, language, github_url, filename })
  return response.data
}

export const analyzeFile = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  const response = await apiClient.post('/analyze/file', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}

export const getLanguages = async () => {
  const response = await apiClient.get('/analyze/languages')
  return response.data.languages
}

export const ingestGithub = async (github_url) => {
  const response = await apiClient.post('/github/ingest', { github_url })
  return response.data
}

export const healthCheck = async () => {
  const response = await apiClient.get('/health')
  return response.data
}

export default apiClient
