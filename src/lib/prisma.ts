import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const url = new URL(process.env.DATABASE_URL as string);

// Idle connections are dropped quickly and re-created on demand, so a connection
// killed by the server or network never leaves the pool stuck at 0 usable connections.
const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port) || 3306,
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.slice(1),
  connectionLimit: 5,
  idleTimeout: 30,
  connectTimeout: 5000,
  // MySQL 8 (caching_sha2_password) needs the server's RSA key once its auth cache is cleared.
  // Without this every connection fails after a database restart. Loopback only.
  allowPublicKeyRetrieval: ['127.0.0.1', 'localhost'].includes(url.hostname),
  acquireTimeout: 15000,
  keepAliveDelay: 10000,
});

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
    log: ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
