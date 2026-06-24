import { PrismaClient } from '../generated/prisma/index.js';
import { PrismaPg } from '@prisma/adapter-pg'; // [ADDED]
import pg from 'pg'; // [ADDED]

// [ADDED] Create a pg connection pool
const pool = new pg.Pool({
  // [ADDED]
  connectionString: process.env.DATABASE_URL, // [ADDED]
}); // [ADDED]

// [ADDED] Create the adapter
const adapter = new PrismaPg(pool); // [ADDED]

// Instantiate the Prisma Client singleton instance
const prisma = new PrismaClient({
  adapter, // [ADDED]
  log:
    process.env.NODE_ENV === 'development'
      ? ['query', 'info', 'warn', 'error']
      : ['error'],
});

export default prisma;
