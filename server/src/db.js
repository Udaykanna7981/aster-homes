import 'dotenv/config'
import pg from 'pg'

const { Pool } = pg
const connectionString = process.env.DATABASE_URL?.trim()

export function getSslConfig(urlString) {
  const override = process.env.DATABASE_SSL?.trim().toLowerCase()
  if (override === 'false') return false
  if (override === 'true') return { rejectUnauthorized: false }
  if (!urlString) return false

  try {
    const parsed = new URL(urlString)
    const host = parsed.hostname.toLowerCase()
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '::1'
    const sslMode = parsed.searchParams.get('sslmode')?.toLowerCase()
    if (sslMode === 'disable') return false
    if (!isLocal || sslMode === 'require' || sslMode === 'verify-full' || sslMode === 'verify-ca') {
      return { rejectUnauthorized: false }
    }
  } catch {
    return false
  }

  return false
}

const ssl = getSslConfig(connectionString)

export const pool = connectionString
  ? new Pool({
      connectionString,
      ssl,
      connectionTimeoutMillis: 8000,
      idleTimeoutMillis: 10000,
      max: 10,
    })
  : null

export async function query(text, values = []) {
  if (!pool) {
    const error = new Error('DATABASE_URL is not configured.')
    error.code = 'DATABASE_NOT_CONFIGURED'
    throw error
  }

  return pool.query(text, values)
}

export async function getDatabaseStatus() {
  if (!pool) return 'not_configured'

  try {
    await pool.query('SELECT 1')
    return 'connected'
  } catch {
    return 'disconnected'
  }
}
