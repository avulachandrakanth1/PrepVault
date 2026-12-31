/**
 * Creates one PostgreSQL schema and one restricted login per service. Safe to run again.
 * Used for Docker, for CI and once for Neon.
 *
 * Needs: ADMIN_DATABASE_URL, AUTH_DB_PASSWORD, NOTES_DB_PASSWORD, PRACTICE_DB_PASSWORD
 */
import pg from 'pg';

const required = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
};

const schemas = ['auth', 'notes', 'practice'].map((schema) => ({
  schema,
  role: `${schema}_app`,
  password: required(`${schema.toUpperCase()}_DB_PASSWORD`),
}));

const client = new pg.Client({ connectionString: required('ADMIN_DATABASE_URL') });
await client.connect();
try {
  await client.query('BEGIN');
  await client.query('REVOKE ALL ON SCHEMA public FROM PUBLIC');
  for (const { schema, role, password } of schemas) {
    const { rowCount } = await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [role]);
    const verb = rowCount ? 'ALTER' : 'CREATE';
    await client.query(`${verb} ROLE ${role} LOGIN PASSWORD ${client.escapeLiteral(password)}`);
    // On Neon the admin is not a superuser and must join a role before giving it a schema.
    await client.query(`GRANT ${role} TO CURRENT_USER`);
    await client.query(`CREATE SCHEMA IF NOT EXISTS ${schema} AUTHORIZATION ${role}`);
    await client.query(`ALTER ROLE ${role} SET search_path = ${schema}`);
    console.log(`Schema "${schema}" is ready and belongs to "${role}".`);
  }
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  await client.end();
}
