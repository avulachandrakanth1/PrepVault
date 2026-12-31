import { defineConfig } from 'prisma/config';

// Migrations need a direct connection. The running app uses DATABASE_URL, which is pooled on Neon.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env['DIRECT_DATABASE_URL'] ?? '' },
});
