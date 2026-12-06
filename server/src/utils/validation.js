export function sendError(response, status, code, message, extra = {}) {
  return response.status(status).json({
    success: false,
    error: { code, message, ...extra },
  })
}

export function isValidPhoneNumber(value) {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (trimmed.length < 7 || trimmed.length > 25) return false
  if (!/^\+?[0-9\s\-().]{7,25}$/.test(trimmed)) return false
  const digits = trimmed.replace(/\D/g, '')
  return digits.length >= 7 && digits.length <= 15
}

export function isValidPositiveBigIntId(value) {
  const str = String(value ?? '').trim()
  if (!str || str.length > 19 || !/^\d+$/.test(str)) return false
  const parsed = BigInt(str)
  return parsed >= 1n && parsed <= 9223372036854775807n
}
