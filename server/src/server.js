import 'dotenv/config'
import express from 'express'
import { getDatabaseStatus } from './db.js'
import { isSupabaseAuthConfigured } from './middleware/requireAuth.js'
import propertyRoutes from './routes/properties.js'
import locationRoutes from './routes/locations.js'
import inquiryRoutes from './routes/inquiries.js'

const app = express()
const port = Number.parseInt(process.env.PORT ?? '3001', 10)
const defaultDevOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173']

function normalizeOrigin(origin) {
  return String(origin ?? '').trim().replace(/\/+$/, '')
}

function buildAllowedOrigins() {
  const configured = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean)
  return new Set([...defaultDevOrigins, ...configured])
}

const allowedOrigins = buildAllowedOrigins()

const databaseUnavailableCodes = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EAI_AGAIN',
  '28P01',
  '3D000',
  '42P01',
  '57P01',
  '57P03',
])

app.disable('x-powered-by')

app.use((request, response, next) => {
  const origin = request.get('origin')
  if (!origin) return next()

  response.append('Vary', 'Origin')
  const normalized = normalizeOrigin(origin)
  if (!allowedOrigins.has(normalized)) {
    return response.status(403).json({
      success: false,
      error: {
        code: 'CORS_ORIGIN_NOT_ALLOWED',
        message: 'Origin is not allowed by CORS policy.',
      },
    })
  }

  response.setHeader('Access-Control-Allow-Origin', origin)
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  response.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type')

  if (request.method === 'OPTIONS') {
    return response.status(204).end()
  }

  return next()
})

app.use(express.json({ limit: '64kb' }))

app.get('/api/health', async (_request, response) => {
  const database = await getDatabaseStatus()
  response.json({
    success: true,
    status: 'ok',
    service: 'asterhomes-api',
    timestamp: new Date().toISOString(),
    database: { status: database },
    auth: { configured: isSupabaseAuthConfigured() },
  })
})

app.use('/api/properties', propertyRoutes)
app.use('/api/locations', locationRoutes)
app.use('/api/inquiries', inquiryRoutes)

app.use((_request, response) => {
  response.status(404).json({
    success: false,
    error: { code: 'ROUTE_NOT_FOUND', message: 'Route not found.' },
  })
})

app.use((error, request, response, next) => {
  if (response.headersSent) return next(error)

  if (error?.type === 'entity.parse.failed') {
    return response.status(400).json({
      success: false,
      error: { code: 'INVALID_JSON', message: 'Request body contains malformed JSON.' },
    })
  }

  const errorCode = error?.code
  // Log only the route and error code/name; never log environment values or credentials.
  console.error('API request failed:', request.method, request.path, errorCode ?? error?.name ?? 'UnknownError')

  if (errorCode === 'DATABASE_NOT_CONFIGURED') {
    return response.status(503).json({
      success: false,
      error: {
        code: 'DATABASE_NOT_CONFIGURED',
        message: 'PostgreSQL is not configured. Set DATABASE_URL in server/.env.',
      },
    })
  }

  if (databaseUnavailableCodes.has(errorCode)) {
    return response.status(503).json({
      success: false,
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'PostgreSQL is unavailable or schema is not initialized. Check DATABASE_URL and run db:setup.',
      },
    })
  }

  return response.status(500).json({
    success: false,
    error: { code: 'INTERNAL_SERVER_ERROR', message: 'The request could not be completed.' },
  })
})

app.listen(port, '0.0.0.0', () => {
  console.log(`Aster Homes API listening on http://localhost:${port}`)
})
