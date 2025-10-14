import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

// Prevent multiple instances in development
declare global {
  var drizzleClient: ReturnType<typeof drizzle> | undefined
  var postgresClient: postgres.Sql | undefined
}

const createConnection = () => {
  const connectionString = process.env.PRODUCTS_DB_CONNSTRING

  if (!connectionString) {
    throw new Error('PRODUCTS_DB_CONNSTRING environment variable is not set')
  }

  // Create postgres client
  const client = postgres(connectionString, {
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  })

  // Create drizzle instance
  const db = drizzle(client, { schema })

  return { client, db }
}

export const { client: postgresClient, db: drizzleDb } = global.drizzleClient 
  ? { client: global.postgresClient!, db: global.drizzleClient }
  : createConnection()

if (process.env.NODE_ENV !== 'production') {
  global.postgresClient = postgresClient
  global.drizzleClient = drizzleDb
}

// Export the database instance
export { drizzleDb as db }
export * from './schema'
