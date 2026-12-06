import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { Client, Pool } from 'pg'
import { getSslConfig } from '../src/db.js'

const databaseUrlValue = process.env.DATABASE_URL?.trim()

async function ensureDatabaseExists(databaseUrl, ssl) {
  const targetDb = decodeURIComponent(databaseUrl.pathname.replace(/^\//, '')) || 'postgres'
  const testClient = new Client({
    connectionString: databaseUrl.toString(),
    ssl,
    connectionTimeoutMillis: 8000,
  })

  try {
    await testClient.connect()
    await testClient.query('SELECT 1')
    console.log(`Connected to PostgreSQL database "${targetDb}".`)
    return
  } catch (error) {
    // 3D000 = invalid_catalog_name (database does not exist yet)
    if (error?.code !== '3D000' || targetDb === 'postgres') {
      throw error
    }
  } finally {
    await testClient.end().catch(() => {})
  }

  const adminUrl = new URL(databaseUrl)
  adminUrl.pathname = '/postgres'
  const adminClient = new Client({
    connectionString: adminUrl.toString(),
    ssl,
    connectionTimeoutMillis: 8000,
  })

  try {
    await adminClient.connect()
    const existing = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [targetDb])
    if (existing.rowCount === 0) {
      if (!/^[a-zA-Z0-9_]+$/.test(targetDb)) {
        throw new Error('Target database name must contain only letters, digits, or underscores.')
      }
      await adminClient.query(`CREATE DATABASE "${targetDb}"`)
      console.log(`Created database "${targetDb}".`)
    }
  } finally {
    await adminClient.end().catch(() => {})
  }
}

async function setupDatabase() {
  if (!databaseUrlValue) {
    throw new Error('Set DATABASE_URL in server/.env to your Supabase PostgreSQL connection URI first.')
  }

  let databaseUrl
  try {
    databaseUrl = new URL(databaseUrlValue)
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URI.')
  }

  if (!['postgres:', 'postgresql:'].includes(databaseUrl.protocol)) {
    throw new Error('DATABASE_URL must use the postgres:// or postgresql:// scheme.')
  }

  const ssl = getSslConfig(databaseUrlValue)
  await ensureDatabaseExists(databaseUrl, ssl)

  const pool = new Pool({
    connectionString: databaseUrl.toString(),
    ssl,
    connectionTimeoutMillis: 8000,
  })

  try {
    const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8')
    const seed = await readFile(new URL('../db/seed.sql', import.meta.url), 'utf8')

    await pool.query(schema)
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      await client.query(seed)
      await client.query('COMMIT')
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {})
      throw error
    } finally {
      client.release()
    }

    const count = await pool.query('SELECT COUNT(*)::integer AS total FROM properties')
    const sampleCount = await pool.query('SELECT COUNT(*)::integer AS total FROM properties WHERE is_sample = TRUE')
    console.log(
      `Schema and seed applied. Total properties: ${count.rows[0].total} (${sampleCount.rows[0].total} sample listings).`,
    )
  } finally {
    await pool.end()
  }
}

setupDatabase().catch((error) => {
  // Never print connection strings, environment variables, or passwords.
  console.error('Database setup failed:', error.code ?? error.name ?? 'UnknownError')
  console.error(error.message)
  process.exitCode = 1
})
