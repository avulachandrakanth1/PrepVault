import { z } from 'zod';

/** Settings every service needs. Each service extends this with its own. */
export const baseEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive(),
  DATABASE_URL: z.string().startsWith('postgres'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error', 'silent']).default('info'),
  /** Render sets this to the deployed commit. */
  RENDER_GIT_COMMIT: z.string().default('local'),
});

/** Keys are PEM text stored as base64, because PEM has line breaks and env values should not. */
export const base64Pem = z.string().transform((value, ctx) => {
  const pem = Buffer.from(value, 'base64').toString('utf8');
  if (!pem.startsWith('-----BEGIN ')) {
    ctx.addIssue({ code: 'custom', message: 'must be a base64-encoded PEM key' });
    return z.NEVER;
  }
  return pem;
});

/** Stops the service at startup, naming the wrong variables but never printing their values. */
export function loadEnv<Schema extends z.ZodType>(
  schema: Schema,
  source: NodeJS.ProcessEnv = process.env,
): z.output<Schema> {
  const result = schema.safeParse(source);
  if (result.success) return result.data;

  const problems = result.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`);
  throw new Error(`Invalid environment variables:\n${problems.join('\n')}`);
}
