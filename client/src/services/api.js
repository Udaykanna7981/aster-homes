import { supabase } from './supabase.js'

const rawApiBaseUrl = import.meta.env.VITE_API_URL?.trim() || ''
export const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, '')

export function buildApiUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE_URL}${normalizedPath}`
}

class ApiError extends Error {
  constructor(message, status, code, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

async function getAuthHeaders(includeJson = false) {
  const headers = includeJson ? { 'Content-Type': 'application/json' } : {}
  if (supabase) {
    const { data } = await supabase.auth.getSession()
    const accessToken = data?.session?.access_token
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`
    }
  }
  return headers
}

async function requestJson(path, options = {}) {
  let response
  try {
    response = await fetch(buildApiUrl(path), options)
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(
      'Unable to reach the Aster Homes API server. Please check your connection and try again.',
      0,
      'NETWORK_ERROR',
    )
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const err = payload?.error
    throw new ApiError(
      err?.message || `Request failed with status ${response.status}.`,
      response.status,
      err?.code || 'HTTP_ERROR',
      err?.details,
    )
  }

  return payload
}

export function fetchHealth(signal) {
  return requestJson('/api/health', { signal })
}

export function fetchProperties(params = {}, signal) {
  const searchParams = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      searchParams.set(key, String(value).trim())
    }
  }
  const queryString = searchParams.toString()
  return requestJson(`/api/properties${queryString ? `?${queryString}` : ''}`, { signal })
}

export function fetchPropertyById(id, signal) {
  return requestJson(`/api/properties/${encodeURIComponent(id)}`, { signal })
}

export async function fetchMyProperties(signal) {
  const headers = await getAuthHeaders(false)
  return requestJson('/api/properties/mine', { headers, signal })
}

export function fetchLocations(signal) {
  return requestJson('/api/locations', { signal })
}

export async function createProperty(body) {
  const headers = await getAuthHeaders(true)
  return requestJson('/api/properties', {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
}

export async function updateProperty(id, body) {
  const headers = await getAuthHeaders(true)
  return requestJson(`/api/properties/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(body),
  })
}

export async function deleteProperty(id) {
  const headers = await getAuthHeaders(false)
  return requestJson(`/api/properties/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers,
  })
}

export async function fetchMyInquiries(signal) {
  const headers = await getAuthHeaders(false)
  return requestJson('/api/inquiries', { headers, signal })
}

export function createInquiry(body) {
  return requestJson('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export { ApiError }
