import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './lib/db/schema.ts',
  out: './lib/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.PRODUCTS_DB_CONNSTRING!,
  },
  verbose: true,
  strict: true,
})
