export const dataSource = import.meta.env.VITE_DATA_SOURCE === 'api' ? 'api' : 'mock'
export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1'
export const mockDelay = Number(import.meta.env.VITE_MOCK_DELAY ?? 600)
